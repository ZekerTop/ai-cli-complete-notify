const test = require('node:test');
const assert = require('node:assert/strict');
const { createTracker, readSessions } = require('../src/orca-watch');
const { normalizeConfig } = require('../src/config');
const fs = require('node:fs');
const path = require('node:path');

test('Orca skips automatic suggestions and memory maintenance without hiding real waits or user turns', async () => {
  const events = [];
  const tick = createTracker(async event => {
    events.push(event.notifyKind);
    return { results: [{ ok: true }] };
  }, 100);
  const suggestions = 'Look around: find what is waiting on your owner and suggest up to 3 next steps for their Suggestions list. Orca started this background run. This run only reads.';
  const memory = 'Tidy-up: tidy your memory using your chats since your last tidy-up. Orca started this background run.';
  const done = (prompt, at) => ({ id: 'a', provider: 'codex', state: 'done',
    turn: { state: 'settled', outcome: 'success', prompt, at, reply: 'done' } });
  await tick([done(suggestions, 100)]);
  await tick([done(memory, 110)]);
  await tick([{ ...done(suggestions, 120), state: 'waiting', updated: 120 }]);
  await tick([done('Explain this text: Orca started this background run.', 130)]);
  assert.deepEqual(events, ['confirm', 'complete']);
});

test('Orca recovers closed local turns once, with live state, provider and worker routing intact',
  { skip: !process.getBuiltinModule?.('node:sqlite') }, async t => {
    const { DatabaseSync } = require('node:sqlite');
    const target = path.join(__dirname, '../src-tauri/target');
    fs.mkdirSync(target, { recursive: true });
    const root = fs.mkdtempSync(path.join(target, 'orca-db-'));
    const db = new DatabaseSync(path.join(root, 'agent-session-domain.db'));
    const jobs = new DatabaseSync(path.join(root, 'orchestration.db'));
    t.after(() => { db.close(); jobs.close(); fs.rmSync(root, { recursive: true, force: true }); });
    db.exec('CREATE TABLE agent_session_records(session_id TEXT PRIMARY KEY, adopted_native_id TEXT, record_json TEXT)');
    jobs.exec("CREATE TABLE dispatch_contexts(assignee_orca_session_id TEXT); INSERT INTO dispatch_contexts VALUES ('worker')");
    const now = Date.now();
    const since = now - 5000;
    const recent = new Map();
    const read = agents => readSessions(root, agents, { since, recent });
    function save(id, { host = 'local', at = now, outcome = 'success', state = 'settled', native = id } = {}) {
      const record = { location: { executionHostId: host }, launchDirectory: '/private/test/sample',
        provider: 'codex', lastTurn: { state, at, outcome, reply: 'done' } };
      db.prepare('INSERT OR REPLACE INTO agent_session_records VALUES (?,?,?)').run(id, native, JSON.stringify(record));
    }
    const active = id => ({ orcaSessionId: id, agent: 'codex', state: 'working', workspace: 'project', updatedAt: now - 1500 });
    const events = [];
    const tick = createTracker(async event => {
      events.push(event);
      return { results: [{ ok: true }] };
    }, since);
    for (const id of ['closed', 'worker', 'changed']) save(id, { state: 'open' });
    await tick(read(['closed', 'worker', 'changed'].map(active)));
    await tick(read([]));
    assert.equal(events.length, 0);
    save('closed');
    save('worker', { outcome: 'failure' });
    save('changed', { native: 'new-session' });
    await tick(read([]));
    assert.equal(events.length, 2);
    assert.equal(events[0].projectNameOverride, 'project');
    assert.equal(events[0].durationMs, 1500);
    assert.equal(events[1].orcaInternal, true);
    assert.equal(events[1].notifyKind, 'error');

    db.exec(`CREATE TABLE journal_events(session_id TEXT,saved_at INTEGER);
      CREATE TABLE journal_items(session_id TEXT,ordinal INTEGER,hidden INTEGER,prompt INTEGER,payload_json TEXT,
        kind TEXT,turn_completed_at INTEGER,provider_turn_id TEXT, root INTEGER)`);
    for (const id of ['short', 'old', 'remote', 'auto', 'working', 'canceled', 'pending', 'mail']) {
      save(id, { host: id === 'remote' ? 'remote' : 'local', at: id === 'old' ? since - 1 : now,
        outcome: id === 'canceled' ? 'cancellation' : 'success', state: id === 'pending' ? 'open' : 'settled' });
      db.prepare('INSERT INTO journal_events VALUES (?,?)').run(id, now);
      const body = id === 'auto' ? {} : { typedBy: { by: 'fixture' } };
      if (id === 'mail') body.from = { worker: true };
      db.prepare('INSERT INTO journal_items VALUES (?,1,0,1,?,NULL,NULL,NULL,1)').run(id, JSON.stringify({body}));
    }
    db.prepare("INSERT INTO journal_items VALUES ('short',2,0,0,'{}','turn',?,'turn-id',1)").run(now);
    await tick(read([active('working')]));
    await tick(read([active('working'), { ...active('short'), state: 'done' }]));
    assert.equal(events.length, 3);
    assert.equal(events[2].projectNameOverride, 'sample');
    assert.equal(events[2].orcaRecovered, true);
    assert.equal(events[2].dedupeKey, require('../src/codex-hook').buildCodexCompletionDedupeKey('short', 'turn-id'));
  });

test('Orca matches the sender of the exact completed turn even when the mail footer is truncated',
  { skip: !process.getBuiltinModule?.('node:sqlite') }, async t => {
    const { DatabaseSync } = require('node:sqlite');
    const target = path.join(__dirname, '../src-tauri/target');
    fs.mkdirSync(target, { recursive: true });
    const root = fs.mkdtempSync(path.join(target, 'orca-mail-'));
    const db = new DatabaseSync(path.join(root, 'agent-session-domain.db'));
    const jobs = new DatabaseSync(path.join(root, 'orchestration.db'));
    t.after(() => { db.close(); jobs.close(); fs.rmSync(root, { recursive: true, force: true }); });
    jobs.exec('CREATE TABLE dispatch_contexts(assignee_orca_session_id TEXT)');
    db.exec(`CREATE TABLE agent_session_records(session_id TEXT PRIMARY KEY, adopted_native_id TEXT, record_json TEXT);
      CREATE TABLE journal_items(session_id TEXT,epoch TEXT,item_id TEXT,opener_item_id TEXT,hidden INTEGER,
        root INTEGER,kind TEXT,prompt INTEGER,turn_completed_at INTEGER,payload_json TEXT,ordinal INTEGER,provider_turn_id TEXT);
      CREATE TABLE journal_events(session_id TEXT,saved_at INTEGER)`);
    const since = Date.now() - 5000;
    const recent = new Map();
    const read = agents => readSessions(root, agents, { since, recent });
    const mail = { from: { kind: 'agent', orchestration: { message: 'mail-notice' } } };
    const direct = { typedBy: {} };
    const prompt = db.prepare("INSERT INTO journal_items VALUES ('main',?,?,NULL,0,1,'message',1,NULL,?,?,NULL)");
    const turn = db.prepare("INSERT INTO journal_items VALUES ('main','current',?,?,0,1,'turn',0,?,'{}',?,NULL)");
    const agent = { orcaSessionId: 'main', agent: 'codex', updatedAt: since, state: 'done' };
    const events = [];
    const tick = createTracker(async e => {
      events.push([e.notifyKind, e.orcaInternal]);
      return { results: [{ ok: true }] };
    }, since);
    function save(index, body, text, outcome = 'success') {
      const at = since + index;
      const lastTurn = { at, state: 'settled', outcome, prompt: text, reply: 'result ' + index };
      const record = { provider: 'codex', location: { executionHostId: 'local' }, lastTurn };
      db.prepare("INSERT OR REPLACE INTO agent_session_records VALUES ('main','native',?)").run(JSON.stringify(record));
      prompt.run('current', 'user' + index, JSON.stringify({ body }), index);
      turn.run('turn' + index, 'user' + index, at, index);
    }
    const truncated = '──── From: worker (status) ──── ' + 'x'.repeat(170);
    prompt.run('other', 'user1', JSON.stringify({ body: direct }), 1);
    save(1, mail, truncated);
    prompt.run('current', 'queued', JSON.stringify({ body: direct }), 1000);
    await tick(read([agent]));
    await tick(read([agent]));
    save(2, direct, 'Explain the [Agent mail.] marker');
    await tick(read([agent]));
    save(3, mail, truncated, 'failure');
    await tick(read([agent]));
    await tick(read([{ ...agent, state: 'waiting', updatedAt: since + 4 }]));
    save(5, mail, truncated);
    const closed = read([]);
    assert.equal(closed[0].recovered, true);
    await tick(closed);
    assert.deepEqual(events, [
      ['complete', true], ['complete', false], ['error', false], ['confirm', false], ['complete', true],
    ]);
  });

test('Orca tracks parallel agents, skips history, cancellation and repeated waits', async () => {
  const events = [];
  const tick = createTracker(async event => {
    events.push(event);
    return { results: [{ ok: true }] };
  }, 100);
  const main = { id: 'A', provider: 'claude', state: 'working', updated: 100 };
  const worker = { id: 'B', provider: 'antigravity', worker: true, state: 'waiting', updated: 110 };
  const finished = (a, at, outcome) => ({ ...a, state: 'done', turn: { state: 'settled', at, outcome, reply: 'done' } });
  await tick([finished(main, 99, 'success')]);
  await tick([main, worker]);
  await tick([main, { ...worker, state: 'blocked', updated: 120 }]);
  await tick([finished(main, 130, 'success'), finished(worker, 131, 'cancellation')]);
  await tick([finished(main, 130, 'success'), finished(worker, 132, 'failure')]);
  assert.deepEqual(events.map(e => [e.orcaProvider, e.notifyKind, e.orcaInternal]), [
    ['antigravity', 'confirm', true], ['claude', 'complete', false], ['antigravity', 'error', true],
  ]);
  assert.equal(events[1].durationMs, 30);
});

test('Orca inherits legacy preferences once and keeps channel settings independent', () => {
  const c = normalizeConfig({ version: 2, sources: { codex: { orcaInput: false, channels: { telegram: true } } } });
  assert.equal(c.sources.orca.orcaInput, false);
  assert.equal(c.sources.orca.channels.telegram, true);
  c.sources.orca.channels.telegram = false;
  assert.equal(c.sources.codex.channels.telegram, true);
  assert.equal(normalizeConfig(c).sources.orca.channels.telegram, false);
});

test('Orca coalesces only matching delivered completions in a short window', async () => {
  const events = [];
  const tick = createTracker(async event => {
    events.push(event.dedupeKey);
    const notifyKind = event.outputContent === '请选择' ? 'confirm' : event.notifyKind;
    return { notifyKind, results: [{ ok: true }] };
  }, 100);
  const done = (at, reply = 'done', prompt = 'first', outcome = 'success') => ({
    id: 'main', provider: 'claude', state: 'done', workspace: 'test',
    turn: { state: 'settled', at, outcome, reply, prompt },
  });
  await tick([done(100)]);
  await tick([done(3000), { ...done(3000), id: 'other' }]);
  await tick([done(3000)]);
  await tick([done(10101)]);
  await tick([done(11000, 'done', 'second')]);
  await tick([done(12000, 'changed', 'second')]);
  await tick([done(13000, '请选择')]);
  await tick([done(14000, '请选择')]);
  await tick([done(15000, 'done', 'first', 'failure')]);
  await tick([done(16000, 'done', 'first', 'failure')]);
  assert.deepEqual(events, ['orca:main:end:100', 'orca:other:end:3000', 'orca:main:end:10101',
    'orca:main:end:11000', 'orca:main:end:12000', 'orca:main:end:13000', 'orca:main:end:14000',
    'orca:main:end:15000', 'orca:main:end:16000']);
});

test('Orca differentiates dispatched failures from a coordinator failure after mail', async () => {
  const events = [];
  const tick = createTracker(async event => {
    events.push(event);
    return { results: [{ ok: true }] };
  }, 100);
  const failed = { provider: 'antigravity', state: 'done',
    turn: { state: 'settled', at: 115, outcome: 'failure', prompt: '[Agent mail.]' } };
  const worker = { ...failed, id: 'worker', worker: true };
  await tick([{ ...worker, state: 'blocked', updated: 110 }]);
  await tick([worker, { ...failed, id: 'main' }]);
  assert.deepEqual(events.map(e => [e.notifyKind, e.orcaInternal, Boolean(e.orcaAnswered)]), [
    ['confirm', true, false], ['error', true, true], ['error', false, false],
  ]);
});

test('Orca polls other sessions during delivery and retries only the failed event', async () => {
  const delivered = [];
  let finishFirst;
  const pendingDelivery = new Promise(resolve => { finishFirst = resolve; });
  const tick = createTracker(async event => {
    delivered.push([event.dedupeKey, event.durationMs]);
    if (delivered.length === 1) return pendingDelivery;
    return { results: [{ ok: true }] };
  }, 100);

  const main = { id: 'main', provider: 'claude', state: 'done',
    turn: { state: 'settled', at: 110, outcome: 'success', reply: 'done' } };
  const worker = { id: 'worker', provider: 'codex', state: 'blocked', updated: 120 };
  await tick([{ ...main, state: 'working', updated: 100 }]);
  const first = tick([main]);
  await tick([main, worker]);
  assert.deepEqual(delivered, [['orca:main:end:110', 10], ['orca:worker:wait:120', null]]);
  finishFirst({ results: [{ ok: false }] });
  await first;
  await tick([main, { ...worker, updated: 130 }]);
  assert.deepEqual(delivered, [['orca:main:end:110', 10], ['orca:worker:wait:120', null], ['orca:main:end:110', 10]]);
});
