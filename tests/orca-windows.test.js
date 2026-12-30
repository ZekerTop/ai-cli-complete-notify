const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { resolveOrca, startOrcaWatch, isOrcaAntigravityChild, managedSession, findOrcaCodexTurn, findOrcaProviderTurn } = require('../src/orca-watch');

test('Windows resolves the native Orca launcher separately from the GUI, including custom paths', () => {
  const home = 'C:\\Users\\测试 User';
  const local = home + '\\AppData\\Local';
  const install = local + '\\Programs\\Orca';
  const custom = 'D:\\应用 & Tools\\Orca';
  const env = { LOCALAPPDATA: local, APPDATA: 'D:\\用户数据' };
  const files = new Set();
  const find = () => resolveOrca('win32', env, home, file => files.has(file));
  const add = dir => {
    files.add(dir + '\\Orca.exe');
    files.add(dir + '\\resources\\bin\\orca.exe');
    files.add(dir + '\\resources\\app.asar.unpacked\\out\\cli\\index.js');
  };
  files.add('D:\\bin\\orca.exe');
  files.add(install + '\\Orca.exe');
  env.PATH = 'D:\\bin;relative\\resources\\bin';
  assert.equal(find(), null);
  add(install);
  assert.deepEqual(find(), {
    root: 'D:\\用户数据\\Orca', cli: install + '\\resources\\bin\\orca.exe', runtime: install + '\\Orca.exe'
  });
  delete env.APPDATA;
  delete env.LOCALAPPDATA;
  assert.equal(find().root, home + '\\AppData\\Roaming\\Orca');
  files.clear();
  env.ProgramFiles = 'C:\\Program Files';
  add(env.ProgramFiles + '\\Orca');
  assert.equal(find().runtime, 'C:\\Program Files\\Orca\\Orca.exe');
  files.clear();
  add(custom);
  env.PATH += ';"' + custom + '\\resources\\bin\\"';
  env.ORCA_USER_DATA_PATH = 'E:\\Orca Profile';
  assert.equal(find().cli, custom + '\\resources\\bin\\orca.exe');
  assert.equal(find().root, env.ORCA_USER_DATA_PATH);
  assert.equal(resolveOrca('linux', env, home), null);
  assert.equal(resolveOrca('darwin', {}, '/Users/test').cli, '/Applications/Orca.app/Contents/Resources/bin/orca');
});

test('Windows sidecar uses the Orca runtime without local SQLite and isolates standalone sessions',
  { skip: !process.getBuiltinModule?.('node:sqlite') }, async t => {
    const { DatabaseSync } = require('node:sqlite');
    const target = path.join(__dirname, '../src-tauri/target');
    fs.mkdirSync(target, { recursive: true });
    const root = fs.mkdtempSync(path.join(target, 'Orca 目录 & '));
    const install = { root, runtime: process.execPath, cli: process.execPath };
    const original = { ...process.env };
    let stop;
    t.after(() => {
      stop?.();
      for (const key of ['AI_CLI_COMPLETE_NOTIFY_DATA_DIR', 'NODE_OPTIONS']) {
        if (original[key] === undefined) delete process.env[key];
        else process.env[key] = original[key];
      }
      fs.rmSync(root, { recursive: true, force: true });
    });
    process.env.AI_CLI_COMPLETE_NOTIFY_DATA_DIR = root;
    const db = new DatabaseSync(path.join(root, 'agent-session-domain.db'));
    const jobs = new DatabaseSync(path.join(root, 'orchestration.db'));
    const agents = [];
    try {
      jobs.exec("CREATE TABLE dispatch_contexts(assignee_orca_session_id TEXT); INSERT INTO dispatch_contexts VALUES ('worker')");
      db.exec(`CREATE TABLE agent_session_records(session_id TEXT, adopted_native_id TEXT, record_json TEXT);
        CREATE TABLE journal_item_subagent_names(session_id TEXT,epoch TEXT,item_id TEXT,subagent_id TEXT,hidden INTEGER);
        CREATE TABLE journal_items(session_id TEXT,epoch TEXT,item_id TEXT,subagent_row INTEGER,hidden INTEGER,payload_json TEXT,
          opener_item_id TEXT,kind TEXT,root INTEGER,prompt INTEGER,provider_turn_id TEXT,turn_completed_at INTEGER);
        INSERT INTO journal_item_subagent_names VALUES ('worker','epoch','item','nested',0)`);
      const at = Date.now() + 10000;
      db.prepare("INSERT INTO journal_items(session_id,epoch,item_id,subagent_row,hidden,payload_json) VALUES ('worker','epoch','item',1,0,?)").run(JSON.stringify({ observedAt: Date.now() }));
      for (const [id, provider, state, outcome] of [
        ['main', 'codex', 'done', 'success'], ['worker', 'antigravity', 'done', 'failure'],
        ['question', 'claude', 'waiting'], ['error', 'grok', 'done', 'failure'],
      ]) {
        const lastTurn = { state: 'settled', at, outcome, reply: '测试正文' };
        const row = { provider, location: { executionHostId: 'local' }, lastTurn };
        db.prepare("INSERT INTO agent_session_records VALUES (?,?,?)").run(id, id + '-native', JSON.stringify(row));
        agents.push({ orcaSessionId: id, agent: provider, state, workspace: '测试项目', updatedAt: at });
      }
      db.exec(`INSERT INTO journal_items(session_id,epoch,item_id,hidden,prompt,payload_json)
          VALUES ('main','epoch','p',0,1,'{"body":{"typedBy":{}}}');
        INSERT INTO journal_items(session_id,epoch,item_id,hidden,opener_item_id,kind,root,provider_turn_id,turn_completed_at,payload_json)
          VALUES ('main','epoch','t',0,'p','turn',1,'turn',123,'{"body":{"outcome":"success"}}');
        INSERT INTO journal_items(session_id,epoch,item_id,hidden,prompt,payload_json)
          VALUES ('worker','epoch','p',0,1,'{"body":{"typedBy":{}}}');
        INSERT INTO journal_items(session_id,epoch,item_id,hidden,opener_item_id,kind,root,provider_turn_id,turn_completed_at,payload_json)
          VALUES ('worker','epoch','t',0,'p','turn',1,'p:worker-native:prompt%3A1',123,'{"body":{"startedAt":100,"outcome":"success"}}')`);
    } finally { db.close(); jobs.close(); }
    const cli = path.join(root, 'mock.cjs');
    fs.writeFileSync(cli, `
      const args = [require('node:path').basename(process.argv[1]), ...process.argv.slice(2)];
      require('node:assert/strict').deepEqual(args, ['agent','list','--environment','local','--json']);
      require('node:fs').writeFileSync(1, JSON.stringify({ result: { agents: ${JSON.stringify(agents)} } }));
      process.exit(0);
    `);
    process.env.NODE_OPTIONS = '--require ' + JSON.stringify(cli);
    const builtin = process.getBuiltinModule;
    t.mock.method(process, 'getBuiltinModule', key => key === 'node:sqlite' ? undefined : builtin(key));
    assert.equal(isOrcaAntigravityChild('nested', Date.now() - 5000, install), true);
    assert.equal(isOrcaAntigravityChild('standalone', Date.now() - 5000, install), false);
    assert.equal((await findOrcaCodexTurn('main-native', 'turn', install)).origin, 'user');
    assert.equal(await findOrcaCodexTurn('main-native', 'different', install), null);
    const matched = await findOrcaProviderTurn('antigravity', 'worker-native', undefined, 110, install);
    assert.equal(matched.providerTurn, 'p:worker-native:prompt%3A1');
    assert.equal(matched.origin, 'worker');
    assert.equal(await findOrcaProviderTurn('antigravity', 'worker-native', undefined, 124, install), null);
    const events = [], logs = [];
    stop = startOrcaWatch(async event => {
      events.push([event.orcaProvider, event.notifyKind, event.orcaInternal]);
      return { results: [{ ok: true }] };
    }, line => logs.push(line), install);
    for (let i = 0; i < 160 && !logs.length; i++) await new Promise(r => setTimeout(r, 25));
    assert.equal(logs[0], '[watch][orca] connected');
    assert.deepEqual(events, [
      ['codex', 'complete', false], ['antigravity', 'error', true],
      ['claude', 'confirm', false], ['grok', 'error', false],
    ]);
    assert.ok(managedSession('codex', 'main-native'));
    assert.ok(!managedSession('codex', 'standalone'));
    assert.ok(!managedSession('gemini', 'main-native'));
    fs.writeFileSync(cli, "require('node:fs').writeFileSync(1, '{}'); process.exit(0);");
    for (let i = 0; i < 240 && managedSession('codex', 'main-native'); i++) await new Promise(r => setTimeout(r, 25));
    assert.match(logs.at(-1), /unavailable, using native notifications/);
    assert.ok(!managedSession('codex', 'main-native'));
    assert.equal(events.length, 4);
  });
