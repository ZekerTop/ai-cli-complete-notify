const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const cli = path.join(root, 'ai-reminder.js');

test('Antigravity forwards normal idle completions and optional replies with deduplicated delivery', async (t) => {
  const target = path.join(root, 'src-tauri', 'target');
  fs.mkdirSync(target, { recursive: true });
  const dir = fs.mkdtempSync(path.join(target, 'antigravity-cli-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const envPath = path.join(dir, '.env');
  const settings = path.join(dir, 'settings.json');
  const timingDir = path.join(dir, 'antigravity-timing');
  const state = path.join(dir, 'state.json');
  const oldState = '{"tasks":{"claude::/fixture":{"startedAt":123}},"recentNotifications":[]}';
  fs.writeFileSync(state, oldState);
  const notifications = [];
  const summaryInputs = [];
  let failNext = false;
  const server = http.createServer((req, res) => {
    let body = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      if (req.url === '/v1/chat/completions') {
        summaryInputs.push(JSON.parse(body));
        res.writeHead(200).end(JSON.stringify({ choices: [{ message: { content: 'Fixture summary' } }] }));
        return;
      }
      notifications.push({ url: req.url, body: JSON.parse(body) });
      res.writeHead(failNext ? 400 : 200).end();
      failNext = false;
    });
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  fs.writeFileSync(envPath, `ANTIGRAVITY_WEBHOOK_URLS=${base}/antigravity\nWEBHOOK_URLS=${base}/global\n`);
  const env = {
    PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, HOME: dir, USERPROFILE: dir,
    AI_CLI_COMPLETE_NOTIFY_DATA_DIR: dir, AI_CLI_COMPLETE_NOTIFY_ENV_PATH: envPath,
    AI_CLI_COMPLETE_NOTIFY_DESKTOP_STDOUT: '1',
  };
  const setConfig = (enabled, minDurationMinutes) => {
    fs.writeFileSync(settings, JSON.stringify({
      version: 2, ui: { notificationMode: 'watch' },
      channels: { webhook: { enabled: true, includeOutputWhenSummary: true }, desktop: { enabled: false }, sound: { enabled: false } },
      summary: { enabled: true, provider: 'openai', apiUrl: base, apiKey: 'synthetic-local-only', model: 'fixture' },
      sources: enabled === undefined ? {} : { antigravity: { enabled, minDurationMinutes } },
    }));
  };
  const common = { conversationId: 'conversation-a', lastUserInput: 'private fixture prompt', workspacePaths: [dir] };
  const start = { ...common, invocationNum: 0, initialNumSteps: 1 };
  const stop = { ...common, executionNum: 1, terminationReason: 'model_stop', error: '', fullyIdle: true };
  const run = (event, payload) => new Promise((resolve, reject) => {
    const args = ['notify', '--source', 'antigravity', '--from-hook', '--force', '--antigravity-event', event];
    const child = execFile(process.execPath, [cli, ...args], { cwd: dir, env, timeout: 10000 }, (error, stdout, stderr) => {
      if (error) return reject(new Error(stderr || error.message));
      try {
        assert.deepEqual(JSON.parse(stdout), event === 'start' ? {} : { decision: 'allow' });
        resolve(stderr);
      } catch (failure) {
        reject(failure);
      }
    });
    child.stdin.on('error', reject);
    child.stdin.end(JSON.stringify(payload));
  });

  setConfig(false, 0);
  assert.match(await run('start', start), /source antigravity disabled/);
  assert.equal(fs.existsSync(timingDir), false);
  setConfig(undefined, 0);
  assert.match(await run('stop', stop), /No matching Antigravity invocation recorded/);
  setConfig(true, 1);
  await run('start', start);
  const timingPath = path.join(timingDir, fs.readdirSync(timingDir)[0]);
  const timing = JSON.parse(fs.readFileSync(timingPath, 'utf8'));
  assert.ok(!JSON.stringify(timing).includes(common.lastUserInput));
  await run('start', { ...start, invocationNum: 1 });
  assert.deepEqual(JSON.parse(fs.readFileSync(timingPath, 'utf8')), timing);
  assert.match(await run('stop', stop), /below threshold/);

  // Simulate a completed turn that ran long enough without slowing down the test.
  fs.writeFileSync(timingPath, JSON.stringify({ ...timing, startedAt: Date.now() - 61000 }));
  for (const payload of [
    null, { ...stop, fullyIdle: false }, { ...stop, fullyIdle: undefined },
    { ...stop, terminationReason: 'max_steps_exceeded' }, { ...stop, error: 'fixture error' },
    { ...stop, terminationReason: 'USER_CANCELED' }, { ...stop, lastUserInput: 'a different prompt' },
  ]) {
    await run('stop', payload);
  }
  assert.equal(notifications.length, 0);
  const concurrent = await Promise.all([run('stop', stop), run('stop', stop), run('stop', stop)]);
  assert.equal(concurrent.filter((stderr) => /duplicate notification suppressed/.test(stderr)).length, 2);
  assert.equal(notifications.length, 1);
  assert.equal(notifications[0].url, '/antigravity');
  assert.match(JSON.stringify(notifications[0].body), /Antigravity/);
  assert.doesNotMatch(JSON.stringify(notifications[0].body), /private fixture prompt/);
  assert.doesNotMatch(JSON.stringify(notifications[0].body), /原文|输出内容/);
  assert.deepEqual(summaryInputs, []);

  setConfig(true, 0);
  await run('start', { ...start, invocationNum: undefined });
  failNext = true;
  const appStop = {
    ...stop, terminationReason: 'NO_TOOL_CALL', executionNum: undefined,
    finalModelOutput: '  Fixture final reply\r\nSecond line  ',
    thinking: 'private fixture reasoning',
  };
  assert.match(await run('stop', appStop), /FAIL webhook/);
  assert.match(await run('stop', appStop), /OK webhook/);
  assert.equal(notifications.length, 3);
  assert.equal(summaryInputs.length, 2);
  for (const body of [...summaryInputs, notifications[2].body]) {
    assert.match(JSON.stringify(body), /Fixture final reply\\nSecond line/);
    assert.doesNotMatch(JSON.stringify(body), /private fixture (?:prompt|reasoning)/);
  }
  assert.match(JSON.stringify(notifications[2].body), /Fixture summary/);

  await t.test('reads only the final public reply of the matching Antigravity transcript turn', async () => {
    const conversationId = 'ac491934-b56a-423b-abb9-62bd132f8153';
    const transcriptPath = path.join(dir, '.gemini', 'antigravity', 'brain', conversationId,
      '.system_generated', 'logs', 'transcript.jsonl');
    fs.mkdirSync(path.dirname(transcriptPath), { recursive: true });
    const transcriptContext = { conversationId, transcriptPath };
    const transcriptStop = { ...stop, ...transcriptContext, terminationReason: 'NO_TOOL_CALL' };
    const appendRows = (...rows) => {
      fs.appendFileSync(transcriptPath, rows.map((row) => JSON.stringify({
        created_at: new Date().toISOString(), status: 'DONE', ...row,
      })).join('\n') + '\n');
    };
    const planner = (step_index, content, fields = {}) => ({
      step_index, source: 'MODEL', type: 'PLANNER_RESPONSE', content, ...fields,
    });
    const beginTurn = async (userStep) => {
      appendRows({
        step_index: userStep, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: common.lastUserInput,
      });
      await run('start', { ...start, ...transcriptContext, initialNumSteps: userStep + 1 });
    };

    appendRows(planner(0, 'private historical reply'));
    await beginTurn(1);
    appendRows(
      planner(2, 'private intermediate reply', { tool_calls: [{ name: 'fixture_tool', args: {} }] }),
      { step_index: 3, source: 'MODEL', type: 'GENERIC', content: 'private tool output' },
      planner(4, 'First transcript reply', { thinking: 'private fixture reasoning' }),
    );
    assert.match(await run('stop', transcriptStop), /OK webhook/);
    assert.equal(notifications.length, 4);
    assert.equal(summaryInputs.length, 3);
    for (const body of [notifications.at(-1).body, summaryInputs.at(-1)]) {
      assert.match(JSON.stringify(body), /First transcript reply/);
      assert.doesNotMatch(JSON.stringify(body), /private |fixture_tool/);
    }

    await beginTurn(5);
    appendRows(planner(6, 'Second transcript reply'));
    assert.match(await run('stop', transcriptStop), /OK webhook/);
    assert.equal(notifications.length, 5);
    assert.equal(summaryInputs.length, 4);
    for (const body of [notifications.at(-1).body, summaryInputs.at(-1)]) {
      assert.match(JSON.stringify(body), /Second transcript reply/);
      assert.doesNotMatch(JSON.stringify(body), /First transcript reply|private /);
    }

    for (const [index, invalidPlanner] of [
      { content: 'private tool-bearing reply', tool_calls: [{ name: 'fixture_tool', args: {} }] },
      { content: '' },
      { content: 'private failed reply', status: 'ERROR', error: 'fixture failure' },
    ].entries()) {
      const userStep = 7 + index * 3;
      await beginTurn(userStep);
      appendRows(
        planner(userStep + 1, 'private earlier reply in the same turn'),
        planner(userStep + 2, '', invalidPlanner),
      );
      assert.match(await run('stop', transcriptStop), /OK webhook/);
      assert.equal(notifications.length, 6 + index);
      assert.equal(summaryInputs.length, 4);
      assert.doesNotMatch(JSON.stringify(notifications.at(-1).body), /private |transcript reply|fixture_tool/);
    }

    await beginTurn(16);
    const otherTranscriptPath = transcriptPath.replace(conversationId, 'bb23a493-cdaf-48e3-91a5-14fa9fae8c4c');
    fs.mkdirSync(path.dirname(otherTranscriptPath), { recursive: true });
    fs.copyFileSync(transcriptPath, otherTranscriptPath);
    fs.appendFileSync(otherTranscriptPath, JSON.stringify(planner(17, 'private different conversation reply', {
      created_at: new Date().toISOString(), status: 'DONE',
    })) + '\n');
    assert.match(await run('stop', { ...transcriptStop, transcriptPath: otherTranscriptPath }), /OK webhook/);
    assert.equal(notifications.length, 9);
    assert.equal(summaryInputs.length, 4);
    assert.doesNotMatch(JSON.stringify(notifications.at(-1).body), /private |transcript reply/);

    appendRows({
      step_index: 17, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: common.lastUserInput,
    });
    await run('start', { ...start, conversationId, initialNumSteps: undefined });
    appendRows(planner(18, 'Timestamp-scoped desktop reply'));
    assert.match(await run('stop', { ...stop, conversationId }), /OK webhook/);
    assert.equal(notifications.length, 10);
    assert.equal(summaryInputs.length, 5);
    for (const body of [notifications.at(-1).body, summaryInputs.at(-1)]) {
      assert.match(JSON.stringify(body), /Timestamp-scoped desktop reply/);
      assert.doesNotMatch(JSON.stringify(body), /private |transcript reply/);
    }
  });

  await t.test('Orca nested Antigravity Stop respects child ownership, decisions and independent sessions',
    { skip: !['darwin', 'win32'].includes(process.platform) || !process.getBuiltinModule?.('node:sqlite') }, async () => {
      const root = path.join(dir, process.platform === 'win32' ? 'Roaming/Orca' : 'Library/Application Support/Orca');
      if (process.platform === 'win32') {
        env.APPDATA = path.dirname(root);
        env.LOCALAPPDATA = path.join(dir, 'Local');
        for (const name of ['Orca.exe', 'resources/bin/orca.exe', 'resources/app.asar.unpacked/out/cli/index.js']) {
          const file = path.join(env.LOCALAPPDATA, 'Programs/Orca', name);
          fs.mkdirSync(path.dirname(file), { recursive: true });
          fs.writeFileSync(file, '');
        }
      }
      fs.mkdirSync(root, { recursive: true });
      const { DatabaseSync } = require('node:sqlite');
      const db = new DatabaseSync(path.join(root, 'agent-session-domain.db'));
      db.exec(`CREATE TABLE agent_session_records(session_id TEXT, adopted_native_id TEXT, record_json TEXT);
        CREATE TABLE journal_item_subagent_names(session_id TEXT, epoch TEXT, item_id TEXT, subagent_id TEXT, hidden INTEGER);
        CREATE TABLE journal_items(session_id TEXT, epoch TEXT, item_id TEXT, subagent_row INTEGER, hidden INTEGER, payload_json TEXT)`);
      const current = Date.now();
      for (const id of ['child', 'decision', 'standalone-old', 'foreign', 'remote', 'hidden', 'parent']) {
        const parent = { provider: id === 'foreign' ? 'codex' : 'antigravity',
          location: { executionHostId: id === 'remote' ? 'remote' : 'local' } };
        db.prepare('INSERT INTO agent_session_records VALUES (?,?,?)').run(id, id === 'parent' ? id : 'native-' + id, JSON.stringify(parent));
        db.prepare("INSERT INTO journal_item_subagent_names VALUES (?,'epoch','item',?,0)").run(id, id);
        db.prepare("INSERT INTO journal_items VALUES (?,'epoch','item',1,?,?)").run(id, Number(id === 'hidden'),
          JSON.stringify({ observedAt: id === 'standalone-old' ? current - 86400000 : current }));
      }
      db.close();
      const cfg = JSON.parse(fs.readFileSync(settings));
      cfg.sources.orca = { enabled: true, orcaMainOnly: true, orcaInput: true,
        webhookUrls: [base + '/orca'], channels: { webhook: true } };
      cfg.summary.enabled = false;
      fs.writeFileSync(settings, JSON.stringify(cfg));
      const count = notifications.length;
      const begin = conversationId => run('start', { conversationId, invocationNum: 0 });
      const finish = (conversationId, finalModelOutput) => run('stop', { ...stop, conversationId, lastUserInput: '', finalModelOutput });
      await begin('child');
      assert.match(await finish('child'), /Orca internal turn/);
      assert.match(await finish('child', 'worker finished'), /Orca internal turn/);
      assert.equal(notifications.length, count);
      await begin('decision');
      await Promise.all([finish('decision', '请授权后继续'), finish('decision', '请授权后继续')]);
      assert.equal(notifications.length, count + 1);
      assert.equal(notifications.at(-1).url, '/orca');
      assert.match(JSON.stringify(notifications.at(-1).body), /请授权后继续/);
      for (const id of ['standalone', 'standalone-old', 'foreign', 'remote', 'hidden', 'parent']) {
        await begin(id);
        assert.match(await finish(id, id === 'standalone' ? undefined : '正常正文'), /OK webhook/);
        assert.equal(notifications.at(-1).url, '/antigravity');
      }
      assert.equal(notifications.length, count + 7);
      cfg.sources.orca.orcaMainOnly = false;
      fs.writeFileSync(settings, JSON.stringify(cfg));
      assert.match(await finish('child', 'worker finished'), /OK webhook/);
      assert.equal(notifications.at(-1).url, '/orca');
    });

  assert.equal(fs.readFileSync(state, 'utf8'), oldState);
});
