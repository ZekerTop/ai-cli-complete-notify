const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const projectRoot = path.resolve(__dirname, '..');
const exePath = path.join(projectRoot, 'ai-reminder.js');
const hookName = 'ai-cli-complete-notify';

function createSandbox(t) {
  const target = path.join(projectRoot, 'src-tauri', 'target');
  fs.mkdirSync(target, { recursive: true });
  const home = fs.mkdtempSync(path.join(target, 'antigravity-hooks-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  return { home, settingsPath: path.join(home, '.gemini', 'config', 'hooks.json') };
}

function invoke(sb, method, ...args) {
  const result = spawnSync(process.execPath, ['-e', `
    const hooks = require('./src/antigravity-hook-config');
    const [method, ...args] = JSON.parse(process.argv[1]);
    process.stdout.write(JSON.stringify(hooks[method](...args)));
  `, JSON.stringify([method, ...args])], {
    cwd: projectRoot,
    env: { ...process.env, HOME: sb.home, USERPROFILE: sb.home },
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test('Antigravity installs native PreInvocation and Stop handlers under one named entry', (t) => {
  const sb = createSandbox(t);
  const preview = JSON.parse(invoke(sb, 'getAntigravityConfigPreview', exePath));
  assert.equal(fs.existsSync(path.dirname(sb.settingsPath)), false);
  assert.deepEqual(Object.keys(preview), [hookName]);
  assert.deepEqual(Object.keys(preview[hookName]), ['PreInvocation', 'Stop']);
  for (const [name, event, timeout] of [['PreInvocation', 'start', 5], ['Stop', 'stop', 60]]) {
    const handlers = preview[hookName][name];
    assert.equal(handlers.length, 1);
    assert.deepEqual(handlers[0], { type: 'command', command: handlers[0].command, timeout });
    assert.ok(handlers[0].command.endsWith(` notify --source antigravity --from-hook --antigravity-event ${event}`));
  }
  assert.deepEqual(invoke(sb, 'getAntigravityHookStatus'), { installed: false, settingsPath: sb.settingsPath });
  assert.deepEqual(invoke(sb, 'installAntigravityHook', exePath), { ok: true, settingsPath: sb.settingsPath });
  assert.deepEqual(JSON.parse(fs.readFileSync(sb.settingsPath, 'utf8')), preview);
  assert.deepEqual(invoke(sb, 'getAntigravityHookStatus'), { installed: true, settingsPath: sb.settingsPath });
});

test('Antigravity updates the managed path and removes only its own hook', (t) => {
  const sb = createSandbox(t);
  assert.equal(invoke(sb, 'uninstallAntigravityHook').ok, true);
  assert.equal(fs.existsSync(path.dirname(sb.settingsPath)), false);
  const foreign = { 'team-hook': { Stop: [{ type: 'command', command: 'echo team', timeout: 10 }] } };
  fs.mkdirSync(path.dirname(sb.settingsPath), { recursive: true });
  const original = JSON.stringify(foreign);
  fs.writeFileSync(sb.settingsPath, original, { mode: 0o640 });
  assert.equal(invoke(sb, 'uninstallAntigravityHook').ok, true);
  assert.equal(fs.readFileSync(sb.settingsPath, 'utf8'), original);

  const previous = path.join(sb.home, "old install's directory", 'ai-reminder.js');
  assert.equal(invoke(sb, 'installAntigravityHook', previous).ok, true);
  assert.equal(invoke(sb, 'getAntigravityHookStatus').installed, false);
  assert.equal(invoke(sb, 'installAntigravityHook', exePath).ok, true);
  assert.equal(invoke(sb, 'getAntigravityHookStatus').installed, true);

  const config = JSON.parse(fs.readFileSync(sb.settingsPath, 'utf8'));
  assert.deepEqual(config['team-hook'], foreign['team-hook']);
  config[hookName].enabled = true;
  const compact = JSON.stringify(config);
  fs.writeFileSync(sb.settingsPath, compact);
  assert.equal(invoke(sb, 'installAntigravityHook', exePath).ok, true);
  assert.equal(fs.readFileSync(sb.settingsPath, 'utf8'), compact);

  config[hookName].enabled = false;
  fs.writeFileSync(sb.settingsPath, JSON.stringify(config));
  assert.equal(invoke(sb, 'getAntigravityHookStatus').installed, false);
  assert.equal(invoke(sb, 'installAntigravityHook', exePath).ok, true);
  assert.equal(invoke(sb, 'getAntigravityHookStatus').installed, true);
  assert.equal(invoke(sb, 'uninstallAntigravityHook').ok, true);
  assert.deepEqual(JSON.parse(fs.readFileSync(sb.settingsPath, 'utf8')), foreign);
  if (process.platform !== 'win32') assert.equal(fs.statSync(sb.settingsPath).mode & 0o777, 0o640);
  assert.deepEqual(fs.readdirSync(path.dirname(sb.settingsPath)), ['hooks.json']);
});

test('Antigravity preserves invalid and unmanaged hook configurations', (t) => {
  const sb = createSandbox(t);
  fs.mkdirSync(path.dirname(sb.settingsPath), { recursive: true });
  const modified = JSON.parse(invoke(sb, 'getAntigravityConfigPreview', exePath));
  modified[hookName].Stop.push({ command: 'echo another reminder' });
  const foreign = { [hookName]: { Stop: [{ command: 'echo user hook' }] } };
  for (const raw of ['{', '[]', 'null', JSON.stringify(foreign), JSON.stringify(modified)]) {
    fs.writeFileSync(sb.settingsPath, raw);
    assert.equal(invoke(sb, 'installAntigravityHook', exePath).ok, false);
    assert.equal(invoke(sb, 'uninstallAntigravityHook').ok, false);
    assert.equal(invoke(sb, 'getAntigravityHookStatus').installed, false);
    assert.equal(fs.readFileSync(sb.settingsPath, 'utf8'), raw);
  }
});

test('Antigravity passes paths with spaces and apostrophes to the POSIX hook shell', { skip: process.platform === 'win32' }, (t) => {
  const sb = createSandbox(t);
  const dir = path.join(sb.home, "test's reminder");
  const script = path.join(dir, 'entry.js');
  fs.mkdirSync(dir);
  fs.writeFileSync(script, 'process.stdout.write(JSON.stringify(process.argv.slice(2)));\n');
  assert.equal(invoke(sb, 'installAntigravityHook', script).ok, true);
  assert.equal(invoke(sb, 'getAntigravityHookStatus').installed, true);
  const { Stop } = JSON.parse(fs.readFileSync(sb.settingsPath, 'utf8'))[hookName];
  const result = spawnSync('/bin/sh', ['-c', Stop[0].command], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), ['notify', '--source', 'antigravity', '--from-hook', '--antigravity-event', 'stop']);
});

test('Antigravity refuses a symbolic link at the shared hook path', { skip: process.platform === 'win32' }, (t) => {
  const sb = createSandbox(t);
  const foreign = path.join(sb.home, 'foreign.json');
  const raw = invoke(sb, 'getAntigravityConfigPreview', exePath);
  fs.writeFileSync(foreign, raw);
  fs.mkdirSync(path.dirname(sb.settingsPath), { recursive: true });
  fs.symlinkSync(foreign, sb.settingsPath);
  assert.equal(invoke(sb, 'getAntigravityHookStatus').installed, false);
  assert.equal(invoke(sb, 'installAntigravityHook', exePath).ok, false);
  assert.equal(invoke(sb, 'uninstallAntigravityHook').ok, false);
  assert.equal(fs.lstatSync(sb.settingsPath).isSymbolicLink(), true);
  assert.equal(fs.readFileSync(foreign, 'utf8'), raw);
});
