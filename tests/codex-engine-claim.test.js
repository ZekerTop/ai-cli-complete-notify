const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { acquireCodexNotificationClaim } = require('../src/codex-notification-claim');

const projectRoot = path.resolve(__dirname, '..');

function createHarness(t, notify = () => Promise.resolve({ ok: true })) {
  const target = path.join(projectRoot, 'src-tauri', 'target');
  fs.mkdirSync(target, { recursive: true });
  const sandbox = fs.mkdtempSync(path.join(target, 'codex-engine-claim-'));
  const previousDataDir = process.env.AI_CLI_COMPLETE_NOTIFY_DATA_DIR;
  process.env.AI_CLI_COMPLETE_NOTIFY_DATA_DIR = sandbox;
  const calls = [];
  const legacyCalls = [];
  const released = [];
  const claimCalls = [];
  const originals = new Map();
  const config = {
    format: { includeSourcePrefixInTitle: true },
    summary: { enabled: false },
    ui: { notificationMode: 'hooks', language: 'zh-CN' },
    channels: Object.fromEntries(['webhook', 'telegram', 'desktop', 'sound', 'email', 'gotify']
      .map((channel) => [channel, { enabled: channel === 'webhook' }])),
    sources: Object.fromEntries(['codex', 'claude', 'gemini']
      .map((source) => [source, { enabled: true, minDurationMinutes: 0, channels: { webhook: true } }])),
  };
  const unexpected = () => { throw new Error('Unexpected notifier or external helper call'); };

  function stub(moduleName, exports) {
    const filename = require.resolve(moduleName);
    originals.set(filename, require.cache[filename]);
    require.cache[filename] = { id: filename, filename, loaded: true, exports };
  }

  const enginePath = require.resolve('../src/engine');
  originals.set(enginePath, require.cache[enginePath]);
  delete require.cache[enginePath];
  stub('../src/config', { loadConfig: () => config });
  stub('../src/state', {
    makeNotificationFingerprint: require('../src/state').makeNotificationFingerprint,
    forgetNotification: args => released.push(args),
    checkAndRememberNotification: (args) => {
      legacyCalls.push(args);
      return false;
    },
  });
  stub('../src/codex-notification-claim', {
    ...require('../src/codex-notification-claim'),
    acquireCodexNotificationClaim: (...args) => {
      claimCalls.push(args);
      return acquireCodexNotificationClaim(...args);
    },
  });
  stub('../src/notifiers/webhook', {
    notifyWebhook: (args) => {
      calls.push(args);
      return notify(args, calls.length);
    },
  });
  stub('../src/notifiers/telegram', { notifyTelegram: unexpected });
  stub('../src/notifiers/sound', { notifySound: unexpected });
  stub('../src/notifiers/desktop', {
    notifyDesktopBalloon: unexpected,
    prewarmWpf: () => {},
    supportsDesktopNotifications: () => true,
  });
  stub('../src/notifiers/email', { notifyEmail: unexpected });
  stub('../src/notifiers/gotify', { notifyGotify: unexpected });
  stub('../src/project-name', { getProjectName: () => 'sandbox-project' });
  stub('../src/summary', { summarizeTaskDetailed: unexpected });
  stub('../src/focus', { focusTarget: unexpected });

  t.after(() => {
    for (const [filename, original] of originals) {
      if (original) require.cache[filename] = original;
      else delete require.cache[filename];
    }
    if (previousDataDir === undefined) delete process.env.AI_CLI_COMPLETE_NOTIFY_DATA_DIR;
    else process.env.AI_CLI_COMPLETE_NOTIFY_DATA_DIR = previousDataDir;
    fs.rmSync(sandbox, { recursive: true, force: true });
  });

  const { sendNotifications } = require('../src/engine');
  return {
    config,
    calls,
    legacyCalls,
    released,
    claimCalls,
    sandbox,
    send: (options = {}) => sendNotifications({
      source: 'codex',
      taskInfo: 'Isolated completion test',
      durationMs: 1000,
      cwd: sandbox,
      outputContent: 'Completed test task.',
      skipSummary: true,
      ...options,
    }),
  };
}

function pause(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

test('silent Codex replies skip Hook and Watch before summary, delivery and dedupe', async (t) => {
  const harness = createHarness(t);
  const dedupeKey = 'codex-complete:silent';
  for (const candidate of [
    { fromHook: true, dedupeKey, outputContent: 'NO_REPLY' },
    { fromHook: false, dedupeKey, outputContent: ' \nNO_REPLY\t' },
    { outputContent: '', summaryContext: { assistantMessage: 'NO_REPLY' } },
  ]) {
    const result = await harness.send({ ...candidate, skipSummary: false });
    assert.equal(result.skipped, true);
    assert.match(result.reason, /NO_REPLY/);
  }
  assert.equal(harness.claimCalls.length, 0);
  assert.equal(harness.legacyCalls.length, 0);
  assert.equal(harness.calls.length, 0);
  await harness.send({ dedupeKey, outputContent: '已处理 NO_REPLY 标记' });
  assert.equal(harness.calls.length, 1);
});

test('NO_REPLY filtering leaves other sources, errors, confirmations and normal text alone', async (t) => {
  const harness = createHarness(t);
  for (const options of [
    { source: 'claude' }, { notifyKind: 'error' }, { notifyKind: 'confirm' },
    { outputContent: 'no_reply' }, { outputContent: 'NO_REPLY\n正文' },
    { outputContent: '', taskInfo: 'NO_REPLY' },
  ]) {
    const result = await harness.send({ outputContent: 'NO_REPLY', ...options });
    assert.equal(result.results[0].ok, true);
  }
});

test('engine uses claims only for explicit Codex completion keys and preserves legacy dedupe routing', async (t) => {
  const harness = createHarness(t);
  await harness.send({ dedupeKey: 'codex-complete:claim-only' });
  assert.equal(harness.claimCalls.length, 1);
  assert.equal(harness.legacyCalls.length, 0);
  assert.equal(harness.claimCalls[0][0], 'codex-complete:claim-only');

  const legacyInputs = [
    { source: 'claude', dedupeKey: 'codex-complete:claude' },
    { source: 'gemini', dedupeKey: 'codex-complete:gemini' },
    { source: 'codex', dedupeKey: 'gemini-complete:codex' },
    { source: 'codex', dedupeKey: 'ordinary-key' },
    { source: 'codex', outputContent: 'codex-complete:output-without-explicit-key' },
  ];
  for (const input of legacyInputs) await harness.send(input);

  assert.equal(harness.claimCalls.length, 1);
  assert.equal(harness.legacyCalls.length, legacyInputs.length);
  for (let index = 0; index < legacyInputs.length; index += 1) {
    const input = legacyInputs[index];
    const call = harness.legacyCalls[index];
    assert.equal(call.source, input.source);
    assert.equal(call.text, input.dedupeKey || input.outputContent);
    assert.equal(call.cwd, input.dedupeKey ? '' : harness.sandbox);
  }
  assert.equal(harness.calls.length, 1 + legacyInputs.length);
});

test('engine sends only once when Codex hook and watch concurrently report a successful turn', { timeout: 10000 }, async (t) => {
  const harness = createHarness(t, async () => {
    await pause(80);
    return { ok: true };
  });
  const key = 'codex-complete:concurrent-success';
  const results = await Promise.all([
    harness.send({ dedupeKey: key, fromHook: true }),
    harness.send({ dedupeKey: key, fromHook: false, cwd: path.join(harness.sandbox, 'watch-cwd') }),
  ]);

  assert.equal(harness.claimCalls.length, 2);
  assert.equal(harness.legacyCalls.length, 0);
  assert.equal(harness.calls.length, 1);
  assert.equal(results.filter((result) => result.skipped === false).length, 1);
  const duplicate = results.find((result) => result.skipped === true);
  assert.match(duplicate.reason, /duplicate notification suppressed for codex/);
  assert.equal(results.find((result) => !result.skipped).results[0].ok, true);
});

test('engine lets the waiting Codex candidate send when every channel in the first attempt fails', { timeout: 10000 }, async (t) => {
  const harness = createHarness(t, async (_args, attempt) => {
    if (attempt === 1) {
      await pause(80);
      return { ok: false, error: 'simulated delivery failure' };
    }
    return { ok: true };
  });
  const key = 'codex-complete:concurrent-failure';
  const results = await Promise.all([
    harness.send({ dedupeKey: key, fromHook: true }),
    harness.send({ dedupeKey: key, fromHook: false }),
  ]);

  assert.equal(harness.calls.length, 2);
  assert.equal(harness.legacyCalls.length, 0);
  assert.deepEqual(results.map((result) => result.skipped), [false, false]);
  assert.deepEqual(results.map((result) => result.results[0].ok), [false, true]);
  const duplicate = await harness.send({ dedupeKey: key });
  assert.equal(duplicate.skipped, true);
  assert.match(duplicate.reason, /duplicate/);
  assert.equal(harness.calls.length, 2);
});

test('engine releases a Codex claim after a synchronous notifier throw so the waiting candidate can send', { timeout: 10000 }, async (t) => {
  const harness = createHarness(t, (_args, attempt) => {
    if (attempt === 1) throw new Error('simulated synchronous notifier failure');
    return Promise.resolve({ ok: true });
  });
  const key = 'codex-complete:concurrent-throw';
  const results = await Promise.allSettled([
    harness.send({ dedupeKey: key, fromHook: true }),
    harness.send({ dedupeKey: key, fromHook: false }),
  ]);

  assert.equal(results[0].status, 'rejected');
  assert.match(results[0].reason.message, /simulated synchronous notifier failure/);
  assert.equal(results[1].status, 'fulfilled');
  assert.equal(results[1].value.skipped, false);
  assert.equal(results[1].value.results[0].ok, true);
  assert.equal(harness.calls.length, 2);
  assert.equal(harness.legacyCalls.length, 0);
  const duplicate = await harness.send({ dedupeKey: key });
  assert.equal(duplicate.skipped, true);
  assert.equal(harness.calls.length, 2);
});

test('Orca suppresses only internal Codex completions before claiming a turn', async (t) => {
  const h = createHarness(t);
  const dedupeKey = 'codex-complete:orca';
  assert.equal((await h.send({ orcaInternal: true, dedupeKey })).skipped, true);
  assert.equal(h.claimCalls.length, 0);
  for (const opts of [{ dedupeKey }, { notifyKind: 'confirm' }, { notifyKind: 'error' }, { source: 'claude' }]) {
    await h.send({ orcaInternal: !opts.dedupeKey, ...opts });
  }
  assert.equal(h.calls.length, 4);
});

test('Orca decisions bypass worker filtering once and leave regular Codex unchanged', async t => {
  const h = createHarness(t);
  const opts = { isOrca: true, orcaInternal: true, outputContent: '请选择 A 或 B', dedupeKey: 'codex-complete:decision', skipSummary: false };
  await h.send({ ...opts, fromHook: true });
  await h.send(opts);
  assert.equal(h.calls.length, 1);
  assert.equal(h.calls[0].kind, 'confirm');
  for (const outputContent of ['已完成', '是否成功？已通过测试。', '无需你确认', 'NO_REPLY']) {
    assert.equal((await h.send({ isOrca: true, orcaInternal: true, outputContent })).skipped, true);
  }
  await h.send({ outputContent: opts.outputContent });
  assert.equal(h.calls[1].kind, 'complete');
});

test('Orca controls apply to all managed providers without changing independent sources', async t => {
  const h = createHarness(t);
  const orca = h.config.sources.orca = { ...h.config.sources.codex };
  for (const orcaProvider of ['codex', 'claude', 'gemini', 'antigravity', 'grok']) {
    const options = { source: 'orca', orcaProvider, orcaInternal: true };
    assert.equal((await h.send(options)).skipped, true);
    await h.send({ ...options, outputContent: '请选择方案' });
    assert.equal(h.calls.at(-1).kind, 'confirm');
    assert.match(h.calls.at(-1).sourceLabel, /^Orca · /);
    await h.send({ ...options, orcaInternal: false });
    assert.equal(h.calls.at(-1).kind, 'complete');
  }
  orca.orcaInput = orca.orcaFailure = false;
  for (const notifyKind of ['confirm', 'error']) {
    assert.equal((await h.send({ source: 'orca', notifyKind })).skipped, true);
  }
  orca.enabled = false;
  for (const source of ['codex', 'claude', 'gemini']) {
    await h.send({ source, outputContent: '请选择方案' });
    assert.equal(h.calls.at(-1).sourceName, source);
    assert.equal(h.calls.at(-1).kind, 'complete');
  }
});

test('Orca worker failures stay quiet unless the user must intervene', async t => {
  const h = createHarness(t);
  const orca = h.config.sources.orca = { ...h.config.sources.codex, minDurationMinutes: 10 };
  const failed = { source: 'orca', orcaInternal: true, notifyKind: 'error', force: true };
  for (const orcaProvider of ['antigravity', 'codex', 'claude', 'gemini', 'grok']) {
    const worker = { ...failed, orcaProvider };
    for (const outputContent of ['', '连接超时，正在重试', '无需你确认', 'Worker failed. Retrying.']) {
      assert.equal((await h.send({ ...worker, outputContent })).skipped, true);
    }
    const request = { ...worker, outputContent: '操作失败。请授权后继续。' };
    const result = await h.send(request);
    assert.equal(result.notifyKind, 'confirm');
    assert.equal(h.calls.at(-1).kind, 'confirm');
    assert.equal(h.calls.at(-1).outputContent, request.outputContent);
    assert.equal((await h.send({ ...request, orcaAnswered: true })).skipped, true);
    assert.equal((await h.send({ ...worker, orcaInternal: false })).notifyKind, 'error');
  }
  assert.equal(h.calls.length, 10);
  assert.equal(h.legacyCalls.length, 10);
  orca.orcaFailure = orca.orcaMainOnly = false;
  const help = { ...failed, outputContent: 'Failed. Please approve the change.' };
  for (const outputContent of [help.outputContent, '需要用户介入', '等待你的授权', 'User input required']) {
    assert.equal((await h.send({ ...help, outputContent })).notifyKind, 'confirm');
  }
  assert.equal((await h.send({ ...failed, orcaInternal: false })).skipped, true);
  orca.orcaFailure = true;
  orca.orcaInput = false;
  assert.equal((await h.send(help)).skipped, true);
  assert.equal((await h.send(failed)).skipped, true);
  assert.equal((await h.send({ ...failed, notifyKind: 'complete' })).skipped, false);
});

test('Codex fallback filters only explicitly identified Orca worker failures', async t => {
  const h = createHarness(t);
  const failure = { notifyKind: 'error', isOrca: true, orcaInternal: true };
  assert.equal((await h.send(failure)).skipped, true);
  await h.send({ ...failure, outputContent: '请你选择下一步' });
  await h.send({ ...failure, orcaInternal: false });
  await h.send({ ...failure, isOrca: false });
  assert.deepEqual(h.calls.map(call => call.kind), ['confirm', 'error', 'error']);
});

test('Standalone failures keep their own routing even with an Orca-like reply', async t => {
  const h = createHarness(t);
  h.config.sources.orca = { ...h.config.sources.codex, orcaFailure: false };
  for (const source of ['codex', 'claude', 'gemini', 'opencode', 'antigravity', 'grok', 'deepseek', 'zcode', 'herdr']) {
    h.config.sources[source] = { ...h.config.sources.codex };
    const result = await h.send({ source, nativeSessionId: 'standalone', notifyKind: 'error',
      outputContent: '请选择处理方式', skipDedupe: true });
    assert.equal(result.skipped, false);
    assert.equal(h.calls.at(-1).sourceName, source);
    assert.equal(h.calls.at(-1).kind, 'error');
  }
});

test('Orca ownership requires a fresh provider and native session match', async t => {
  const h = createHarness(t);
  const registry = path.join(h.sandbox, 'orca-active.json');
  fs.writeFileSync(registry, JSON.stringify({ pid: process.pid, sessions: [['codex', 'managed-session']] }));
  const matched = await h.send({ nativeSessionId: 'managed-session', fromHook: true });
  assert.equal(matched.reason, 'Managed by Orca Watch');
  await h.send({ nativeSessionId: 'standalone-session', fromHook: true });
  await h.send({ source: 'claude', nativeSessionId: 'managed-session' });
  const past = new Date(Date.now() - 60_000);
  fs.utimesSync(registry, past, past);
  await h.send({ nativeSessionId: 'managed-session', fromHook: true });
  assert.deepEqual(h.calls.map(call => call.sourceName), ['codex', 'claude', 'codex']);
});

test('Orca releases its dedupe reservation after delivery fails', async t => {
  const h = createHarness(t, () => Promise.resolve({ ok: false }));
  h.config.sources.orca = { ...h.config.sources.codex };
  await h.send({ source: 'orca', dedupeKey: 'orca:main:end:123' });
  assert.equal(h.released.length, 1);
  assert.equal(h.released[0].attemptToken, h.legacyCalls[0].attemptToken);
  assert.ok(h.released[0].attemptToken);
});

test('A recovered Orca Codex turn and its native hook share only that exact claim', async t => {
  const h = createHarness(t);
  h.config.sources.orca = { ...h.config.sources.codex };
  const recovered = { source: 'orca', orcaProvider: 'codex' };
  const native = { source: 'codex', fromHook: true };
  for (const [first, second] of [[native, recovered], [recovered, native]]) {
    const dedupeKey = 'codex-complete:first-' + first.source;
    assert.equal((await h.send({ ...first, dedupeKey })).skipped, false);
    assert.equal((await h.send({ ...second, dedupeKey })).skipped, true);
  }
  await h.send({ ...native, dedupeKey: 'codex-complete:standalone' });
  assert.deepEqual(h.calls.map(c => c.sourceName), ['codex', 'orca', 'codex']);
});

test('Orca Codex journal resolves a missed main turn and a delayed worker without taking over standalone Codex',
  { skip: !process.getBuiltinModule?.('node:sqlite') }, async t => {
    const h = createHarness(t);
    h.config.sources.orca = { ...h.config.sources.codex };
    const { DatabaseSync } = require('node:sqlite');
    const { buildCodexCompletionDedupeKey } = require('../src/codex-hook');
    const watcher = require('../src/orca-watch');
    const root = h.sandbox;
    const db = new DatabaseSync(path.join(root, 'agent-session-domain.db'));
    const jobs = new DatabaseSync(path.join(root, 'orchestration.db'));
    t.after(() => { db.close(); jobs.close(); });
    jobs.exec("CREATE TABLE dispatch_contexts(assignee_orca_session_id TEXT); INSERT INTO dispatch_contexts VALUES ('worker')");
    db.exec(`CREATE TABLE agent_session_records(session_id TEXT PRIMARY KEY, adopted_native_id TEXT, record_json TEXT);
      CREATE TABLE journal_items(session_id TEXT,epoch TEXT,item_id TEXT,opener_item_id TEXT,hidden INTEGER,
        root INTEGER,kind TEXT,prompt INTEGER,turn_completed_at INTEGER,payload_json TEXT,ordinal INTEGER,provider_turn_id TEXT);
      CREATE TABLE journal_events(session_id TEXT,saved_at INTEGER)`);
    const now = Date.now();
    const sender = message => ({ from: { kind: 'agent', orchestration: { message } } });
    const insert = db.prepare("INSERT INTO journal_items VALUES (?,'epoch',?,?,0,1,?,?,?,?,?,?)");
    for (const [id, opener] of [['main', { typedBy: {} }], ['worker', sender('task')],
      ['report', sender('mail-notice')], ['remote', sender('task')], ['other', sender('task')]]) {
      const row = { provider: id === 'other' ? 'claude' : 'codex',
        location: { executionHostId: id === 'remote' ? 'remote' : 'local' },
        lastTurn: { state: 'settled', at: now, outcome: 'success', reply: 'done' } };
      db.prepare('INSERT INTO agent_session_records VALUES (?,?,?)').run(id, id, JSON.stringify(row));
      insert.run(id, 'p', null, 'message', 1, null, JSON.stringify({ body: opener }), 1, null);
      insert.run(id, 't', 'p', 'turn', 0, now, JSON.stringify({ body: { outcome: 'success', durationMs: 1416345 } }), 2, 'turn');
      insert.run(id, 'mail', null, 'message', 1, null, JSON.stringify({ body: sender('mail-notice') }), 3, null);
    }
    const registry = path.join(root, 'orca-active.json');
    fs.writeFileSync(registry, JSON.stringify({ sessions: [['codex', 'main']] }));
    const lookup = watcher.findOrcaCodexTurn;
    t.mock.method(watcher, 'findOrcaCodexTurn', (id, turn) => lookup(id, turn, { root }));
    const native = (id, turn = 'turn', extra) => h.send({ nativeSessionId: id, nativeTurnId: turn,
      dedupeKey: buildCodexCompletionDedupeKey(id, turn), ...extra });
    const managed = 'Managed by Orca Watch';
    assert.equal((await native('main', 'pending')).reason, managed);
    assert.equal((await native('main', 'turn', { outputContent: '请选择需要的选项' })).reason, managed);
    h.config.ui.notificationMode = 'watch';
    assert.match((await native('main', 'turn', { fromHook: true })).reason, /notificationMode is watch/);
    h.config.ui.notificationMode = 'hooks';
    const missed = await native('main', 'turn', { isOrca: true, orcaInternal: true });
    assert.equal(missed.skipped, false);
    assert.equal(h.calls[0].sourceName, 'orca');
    assert.equal(h.calls[0].durationText, '23m 36s');
    const tick = watcher.createTracker(h.send, now - 1000);
    const agent = { orcaSessionId: 'main', agent: 'codex', state: 'done' };
    await tick(watcher.readSessions(root, [agent], { since: now - 1000 }));
    db.prepare("INSERT INTO journal_events VALUES ('main', ?)").run(now);
    const closed = watcher.readSessions(root, [], { since: now - 1000 });
    assert.equal(closed.length, 1);
    assert.equal(closed[0].promptOrigin, 'user');
    await watcher.createTracker(h.send, now - 1000)(closed);
    await native('main', 'turn', { fromHook: true });
    assert.equal(h.calls.length, 1);
    const old = new Date(now - 180000);
    fs.utimesSync(registry, old, old);
    for (const id of ['worker', 'report']) {
      for (const fromHook of [true, false]) {
        assert.equal((await native(id, 'turn', { isOrca: false, orcaInternal: false, fromHook })).reason, 'Orca internal turn');
      }
    }
    assert.equal(h.calls.length, 1);
    await native('worker', 'turn', { outputContent: '请选择 A 或 B' });
    assert.equal(h.calls.at(-1).kind, 'confirm');
    assert.equal(h.calls.at(-1).sourceName, 'orca');
    for (const [id, turn] of [['worker', 'other-turn'], ['standalone', 'turn'], ['remote', 'turn'], ['other', 'turn']]) {
      await native(id, turn);
    }
    assert.deepEqual(h.calls.map(c => c.sourceName), ['orca', 'orca', 'codex', 'codex', 'codex', 'codex']);
    h.config.sources.orca.orcaMainOnly = false;
    assert.equal((await native('report')).notifyKind, 'complete');
    assert.equal(h.calls.at(-1).sourceName, 'orca');
    h.config.sources.orca.enabled = false;
    assert.equal((await native('main')).reason, 'source orca disabled');
  });

for (const provider of ['grok', 'antigravity']) {
  test(`Orca and ${provider} share one delivery per turn before registration, including requests and retries`,
    { skip: !process.getBuiltinModule?.('node:sqlite') }, async t => {
      let fail = false;
      const h = createHarness(t, async () => ({ ok: !fail }));
      const { DatabaseSync } = require('node:sqlite');
      const watcher = require('../src/orca-watch');
      const root = h.sandbox;
      const db = new DatabaseSync(path.join(root, 'agent-session-domain.db'));
      const jobs = new DatabaseSync(path.join(root, 'orchestration.db'));
      t.after(() => { db.close(); jobs.close(); });
      jobs.exec('CREATE TABLE dispatch_contexts(assignee_orca_session_id TEXT)');
      db.exec(`CREATE TABLE agent_session_records(session_id TEXT PRIMARY KEY, adopted_native_id TEXT, record_json TEXT);
        CREATE TABLE journal_items(session_id TEXT,epoch TEXT,item_id TEXT,opener_item_id TEXT,hidden INTEGER,
          root INTEGER,kind TEXT,prompt INTEGER,turn_completed_at INTEGER,payload_json TEXT,ordinal INTEGER,provider_turn_id TEXT);
        CREATE TABLE journal_events(session_id TEXT,saved_at INTEGER)`);
      h.config.sources.orca = { ...h.config.sources.codex };
      h.config.sources[provider] = { ...h.config.sources.codex };
      const lookup = watcher.findOrcaProviderTurn;
      t.mock.method(watcher, 'findOrcaProviderTurn', (name, id, turn, startedAt) => lookup(name, id, turn, startedAt, { root }));
      t.mock.method(watcher, 'isOrcaNestedGrok', async () => false);
      const since = Date.now() - 30000;
      const tick = watcher.createTracker(event => h.send({ ...event, skipSummary: true }), since);
      const deliveries = () => h.calls.splice(0).map(c => [c.sourceName, c.kind]);
      const insert = db.prepare("INSERT INTO journal_items VALUES (?,'epoch',?,?,0,1,?,?,?,?,?,?)");
      function turn(n, { id = 'main', worker = false, reply = 'done', wrapped = false, outcome = 'success' } = {}) {
        const native = 'native-' + id;
        const at = since + n * 1000;
        const nativeTurnId = 'turn-' + n;
        const providerTurn = wrapped ? 'p:' + native + ':prompt%3A' + n : nativeTurnId;
        const lastTurn = { at, state: 'settled', outcome, reply, prompt: 'test' };
        const record = { provider, location: { executionHostId: 'local' }, lastTurn };
        db.prepare('INSERT OR REPLACE INTO agent_session_records VALUES (?,?,?)').run(id, native, JSON.stringify(record));
        const sender = worker ? { from: { kind: 'agent', orchestration: { message: 'task' } } } : { typedBy: {} };
        insert.run(id, 'p' + n, null, 'message', 1, null, JSON.stringify({ body: sender }), n * 2, null);
        const body = { outcome, startedAt: at - 800, completedAt: at };
        insert.run(id, 't' + n, 'p' + n, 'turn', 0, at, JSON.stringify({ body }), n * 2 + 1, providerTurn);
        const agent = { orcaSessionId: id, agent: provider, state: 'done', workspace: 'same-project' };
        const hook = (extra = {}) => h.send({ source: provider, fromHook: true, nativeSessionId: native,
          nativeTurnId, nativeStartedAt: at - 700, outputContent: reply, dedupeKey: provider + '-complete:' + id + n, ...extra });
        const watch = () => tick(watcher.readSessions(root, [agent], { since }));
        return { hook, watch, at };
      }
      const first = turn(1);
      await first.hook();
      await first.watch();
      assert.deepEqual(deliveries(), [['orca', 'complete']]);
      const next = turn(2);
      await next.watch();
      assert.equal((await next.hook()).skipped, true);
      await turn(2.5).watch();
      assert.deepEqual(deliveries(), [['orca', 'complete'], ['orca', 'complete']]);
      const question = turn(3, { reply: '请选择 A 或 B', worker: true });
      await Promise.all([question.hook(), question.watch(), question.hook()]);
      assert.deepEqual(deliveries(), [['orca', 'confirm']]);
      const quiet = turn(4, { worker: true });
      await quiet.hook();
      await quiet.watch();
      assert.deepEqual(deliveries(), []);
      const blocked = turn(4.5, { worker: true, outcome: 'failure', reply: '请确认操作' });
      await blocked.hook();
      await blocked.watch();
      assert.deepEqual(deliveries(), [['orca', 'confirm']]);
      const retry = turn(5);
      fail = true;
      await retry.hook();
      fail = false;
      await retry.watch();
      assert.equal((await retry.hook()).skipped, true);
      assert.deepEqual(deliveries(), [['orca', 'complete'], ['orca', 'complete']]);
      const wrapped = turn(6, { wrapped: true, reply: '请确认操作' });
      await wrapped.hook({ nativeTurnId: provider === 'grok' ? 'unrelated-format' : undefined });
      await wrapped.watch();
      assert.deepEqual(deliveries(), [['orca', 'confirm']]);
      const other = turn(6, { id: 'other' });
      await other.watch();
      await other.hook();
      assert.deepEqual(deliveries(), [['orca', 'complete']]);
      const final = turn(7);
      await tick([{ id: 'main', provider, state: 'waiting', updated: final.at - 500 }]);
      await final.hook();
      await final.watch();
      assert.deepEqual(deliveries(), [['orca', 'confirm'], ['orca', 'complete']]);
      await wrapped.hook({ nativeSessionId: 'standalone', dedupeKey: 'independent' });
      await wrapped.hook({ nativeTurnId: 'other', nativeStartedAt: since, dedupeKey: 'outside' });
      assert.deepEqual(deliveries(), [[provider, 'complete'], [provider, 'complete']]);

      const running = turn(8, { wrapped: true });
      const update = db.prepare("UPDATE journal_items SET turn_completed_at=?, payload_json=? WHERE item_id='t8'");
      const startedAt = running.at - 800;
      update.run(null, JSON.stringify({ body: { startedAt, state: 'running' } }));
      await running.hook({ nativeTurnId: undefined });
      update.run(running.at, JSON.stringify({ body: { startedAt, outcome: 'success' } }));
      await running.watch();
      assert.deepEqual(deliveries(), [['orca', 'complete']]);

      const legacy = turn(9, { wrapped: true });
      db.exec("UPDATE journal_items SET payload_json='{}' WHERE item_id='p9'");
      await legacy.hook();
      await legacy.watch();
      assert.deepEqual(deliveries(), [[provider, 'complete']]);
      db.prepare("UPDATE journal_items SET turn_completed_at=? WHERE item_id='t8'").run(legacy.at);
      assert.equal(await lookup(provider, 'native-main', 'other', legacy.at - 100, { root }), null);
    });
}

test('Grok Hook uses the Orca launch session to distinguish nested work from independent runs',
  { skip: !process.getBuiltinModule?.('node:sqlite') }, async t => {
    const h = createHarness(t);
    h.config.sources.orca = { ...h.config.sources.codex, orcaMainOnly: true, orcaInput: true };
    h.config.sources.grok = { ...h.config.sources.codex };
    const { DatabaseSync } = require('node:sqlite');
    const watcher = require('../src/orca-watch');
    const db = new DatabaseSync(path.join(h.sandbox, 'agent-session-domain.db'));
    const jobs = new DatabaseSync(path.join(h.sandbox, 'orchestration.db'));
    db.exec('CREATE TABLE agent_session_records(session_id TEXT, adopted_native_id TEXT, record_json TEXT)');
    const add = db.prepare('INSERT INTO agent_session_records VALUES (?, ?, ?)');
    for (const [id, provider, native, host] of [
      ['main', 'antigravity', 'agy', 'local'], ['worker', 'grok', 'grok-native', 'local'],
      ['grok-main', 'grok', 'grok-native', 'local'], ['remote', 'antigravity', 'agy2', 'remote'],
    ]) add.run(id, native, JSON.stringify({ provider, location: { executionHostId: host } }));
    jobs.exec(`CREATE TABLE tasks(id TEXT, run_id TEXT);
      CREATE TABLE dispatch_contexts(task_id TEXT, run_id TEXT, assignee_orca_session_id TEXT);
      INSERT INTO tasks VALUES ('task', 'run');
      INSERT INTO dispatch_contexts VALUES ('task', 'run', 'worker')`);
    db.close();
    jobs.close();
    const lookup = watcher.isOrcaNestedGrok;
    t.mock.method(watcher, 'isOrcaNestedGrok', id => lookup(id, { root: h.sandbox }));
    const old = process.env.ORCA_AGENT_SESSION_ID;
    t.after(() => {
      if (old === undefined) delete process.env.ORCA_AGENT_SESSION_ID;
      else process.env.ORCA_AGENT_SESSION_ID = old;
    });
    const stop = (outputContent = 'done') => h.send({ source: 'grok', fromHook: true,
      nativeSessionId: 'grok-native', nativeTurnId: 'prompt', outputContent, skipDedupe: true });
    for (const id of ['main', 'worker']) {
      process.env.ORCA_AGENT_SESSION_ID = id;
      assert.equal((await stop()).reason, 'Orca internal turn');
    }
    assert.equal((await stop('请选择方案 A 或 B')).notifyKind, 'confirm');
    for (const id of ['grok-main', 'remote', 'unknown', '']) {
      process.env.ORCA_AGENT_SESSION_ID = id;
      assert.equal((await stop()).skipped, false);
    }
    assert.equal((await h.send({ source: 'orca', orcaProvider: 'antigravity', skipDedupe: true })).notifyKind, 'complete');
    assert.deepEqual(h.calls.map(({ sourceName, kind }) => [sourceName, kind]),
      [['orca', 'confirm'], ...Array(4).fill(['grok', 'complete']), ['orca', 'complete']]);
  });
