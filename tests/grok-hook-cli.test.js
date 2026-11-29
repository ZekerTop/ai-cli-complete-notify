const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFile, spawnSync } = require('node:child_process');
const { DEFAULT_CONFIG } = require('../src/default-config');

const root = path.resolve(__dirname, '..');
const cli = path.join(root, 'ai-reminder.js');
const grokArgs = ['notify', '--source', 'grok', '--from-hook', '--force'];

function fixture(t, { enabled = true, threshold = 0, mode = 'hooks' } = {}) {
  const target = path.join(root, 'src-tauri', 'target');
  fs.mkdirSync(target, { recursive: true });
  const dir = fs.mkdtempSync(path.join(target, 'grok-cli-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const config = structuredClone(DEFAULT_CONFIG);
  config.ui.notificationMode = mode;
  config.summary.enabled = true;
  config.sources.grok.enabled = enabled;
  config.sources.grok.minDurationMinutes = threshold;
  for (const [name, channel] of Object.entries(config.channels)) channel.enabled = name === 'webhook';
  fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify(config));
  const envPath = path.join(dir, '.env');
  fs.writeFileSync(envPath, '');
  const capture = path.join(dir, 'notifications.jsonl');
  const preload = path.join(dir, 'preload.cjs');
  fs.writeFileSync(preload, `
const fs = require('node:fs');
const fail = () => { throw new Error('Unexpected network request during Grok CLI test'); };
require('node:http').request = fail;
require('node:https').request = fail;
global.fetch = fail;
const webhook = require.resolve(${JSON.stringify(path.join(root, 'src/notifiers/webhook'))});
require.cache[webhook] = { id: webhook, filename: webhook, loaded: true, exports: {
  notifyWebhook: async ({ sourceName, sourceLabel, outputContent, durationText, summaryUsed }) => {
    fs.appendFileSync(${JSON.stringify(capture)}, JSON.stringify({ sourceName, sourceLabel, outputContent, durationText, summaryUsed }) + '\\n');
    console.log('mocked webhook delivery');
    return { ok: process.env.GROK_TEST_FAIL !== '1' };
  },
} };
const summary = require.resolve(${JSON.stringify(path.join(root, 'src/summary'))});
require.cache[summary] = { id: summary, filename: summary, loaded: true, exports: {
  summarizeTaskDetailed: async ({ summaryContext }) => ({ ok: true, summary: summaryContext?.assistantMessage || '' }),
} };
`);
  const env = {
    PATH: process.env.PATH, HOME: dir, USERPROFILE: dir, GROK_HOME: path.join(dir, 'grok-home'),
    AI_CLI_COMPLETE_NOTIFY_DATA_DIR: dir, AI_CLI_COMPLETE_NOTIFY_ENV_PATH: envPath,
    AI_CLI_COMPLETE_NOTIFY_DESKTOP_STDOUT: '1', CLAUDE_HOOK_NOTIFY_DELAY_MS: '0',
  };
  const event = (overrides = {}) => ({
    hookEventName: 'stop', hook_event_name: 'Stop', reason: 'end_turn',
    sessionId: 'session-a', promptId: 'prompt-a', cwd: dir,
    timestamp: '2026-01-01T00:01:00Z', lastAssistantMessage: '测试通过', ...overrides,
  });
  const run = (input, args = grokArgs, extraEnv = {}) => {
    const result = spawnSync(process.execPath, ['--require', preload, cli, ...args], {
      cwd: dir, env: { ...env, ...extraEnv }, encoding: 'utf8',
      input: typeof input === 'string' ? input : JSON.stringify(input), timeout: 10000,
    });
    assert.equal(result.status, 0, result.stderr || String(result.error));
    if (args === grokArgs) assert.equal(result.stdout, '');
    return result;
  };
  const notifications = () => fs.existsSync(capture)
    ? fs.readFileSync(capture, 'utf8').trim().split('\n').map(JSON.parse) : [];
  return { dir, env, preload, event, run, notifications };
}

test('Grok routes normal main turns through its own channels with duration, reply text, and summary in Watch mode', (t) => {
  const { event, run, notifications } = fixture(t, { threshold: 1, mode: 'watch' });
  run(event({
    hookEventName: 'user_prompt_submit', hook_event_name: 'UserPromptSubmit',
    timestamp: '2026-01-01T00:00:00Z',
  }));
  assert.match(run(event({ timestamp: '2026-01-01T00:00:59Z' })).stderr, /below threshold/);
  assert.match(run(event({ promptId: 'unrelated' })).stderr, /No duration recorded/);
  run(event());
  assert.match(run(event()).stderr, /duplicate notification suppressed for grok/);
  assert.deepEqual(notifications(), [{
    sourceName: 'grok', sourceLabel: 'Grok CLI', outputContent: '测试通过', durationText: '1m 0s', summaryUsed: true,
  }]);
});

test('Grok is enabled by default, honors an explicit disable, and ignores ineligible events', (t) => {
  assert.equal(DEFAULT_CONFIG.sources.grok.enabled, true);
  const disabled = fixture(t, { enabled: false });
  assert.match(disabled.run(disabled.event()).stderr, /source grok disabled/);
  const { run, event, notifications } = fixture(t);
  for (const input of ['null', 'invalid', event({ reason: 'shutdown' }), event({ reason: 'channel_closed' }),
    event({ hookEventName: 'stop_failure' }), event({ hookEventName: 'stop_cancelled' }),
    event({ promptId: undefined }), event({ subagentType: 'explore' }), event({ cwd: {} })]) {
    run(input);
  }
  assert.deepEqual(disabled.notifications(), []);
  assert.deepEqual(notifications(), []);
});

test('concurrent Grok hooks dedupe by session and prompt while preserving shared state and allowing failed delivery retry', async (t) => {
  const { dir, env, preload, event, run, notifications } = fixture(t);
  const shared = path.join(dir, 'state.json');
  const initial = '{"tasks":{"claude::/fixture":{"startedAt":123}},"recentNotifications":[]}';
  fs.writeFileSync(shared, initial);
  const completions = await Promise.all(Array.from({ length: 3 }, () => new Promise((resolve, reject) => {
    const child = execFile(process.execPath, ['--require', preload, cli, ...grokArgs], {
      cwd: dir, env, timeout: 10000,
    }, (error, stdout, stderr) => error ? reject(error) : resolve({ stdout, stderr }));
    child.stdin.on('error', reject);
    child.stdin.end(JSON.stringify(event()));
  })));
  assert.ok(completions.every(({ stdout }) => stdout === ''));
  assert.equal(completions.filter(({ stderr }) => /duplicate notification suppressed/.test(stderr)).length, 2);
  assert.equal(notifications().length, 1);
  const nextTurn = event({ promptId: 'prompt-b' });
  run(nextTurn, grokArgs, { GROK_TEST_FAIL: '1' });
  run(nextTurn);
  run(event({ sessionId: 'session-b' }));
  assert.equal(notifications().length, 4);
  assert.equal(fs.readFileSync(shared, 'utf8'), initial);
});

test('Grok-installed compatibility hooks do not send a second Claude notification or suppress a real Claude stop', (t) => {
  const { event, run, notifications } = fixture(t);
  const claudeArgs = ['notify', '--source', 'claude', '--from-hook', '--force'];
  const compatEvent = event({ last_assistant_message: '兼容事件' });
  run(compatEvent, claudeArgs, { GROK_HOOK_EVENT: 'stop' });
  assert.deepEqual(notifications().map(item => item.sourceName), ['claude']);
  assert.match(run('', ['hooks', 'install', '--target', 'grok']).stdout, /hooks-trust/);
  const suppressed = run(compatEvent, claudeArgs, { GROK_HOOK_EVENT: 'stop' });
  assert.equal(suppressed.stdout, '');
  run({ hook_event_name: 'Stop', last_assistant_message: 'Claude 原生事件' }, claudeArgs);
  assert.deepEqual(notifications().map(item => item.sourceName), ['claude', 'claude']);
});
