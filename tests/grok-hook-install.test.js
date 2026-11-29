const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const projectRoot = path.resolve(__dirname, '..');

function createSandbox(t, useOverride = true) {
  const target = path.join(projectRoot, 'src-tauri', 'target');
  fs.mkdirSync(target, { recursive: true });
  const sandbox = fs.mkdtempSync(path.join(target, 'grok-hooks-'));
  t.after(() => fs.rmSync(sandbox, { recursive: true, force: true }));
  const home = path.join(sandbox, 'home');
  const grokHome = useOverride ? path.join(sandbox, 'grok home') : path.join(home, '.grok');
  return {
    sandbox,
    home,
    grokHome,
    settingsPath: path.join(grokHome, 'hooks', 'ai-cli-complete-notify.json'),
    env: {
      PATH: process.env.PATH,
      HOME: home,
      USERPROFILE: home,
      ...(useOverride ? { GROK_HOME: grokHome } : {}),
    },
  };
}

function invoke(sb, method, ...args) {
  const proc = spawnSync(process.execPath, ['-e', `
    const hooks = require('./src/hooks');
    const [method, ...args] = JSON.parse(process.argv[1]);
    console.log(JSON.stringify(hooks[method](...args)));
  `, JSON.stringify([method, ...args])], {
    cwd: projectRoot,
    env: sb.env,
    encoding: 'utf8',
  });
  assert.equal(proc.status, 0, proc.stderr);
  return JSON.parse(proc.stdout);
}

test('Grok registers shell-free prompt and Stop hooks in a standalone GROK_HOME file', (t) => {
  const sb = createSandbox(t);
  const preview = JSON.parse(invoke(sb, 'getHookConfigPreview', 'grok'));
  assert.equal(fs.existsSync(sb.grokHome), false);
  for (const [event, timeout] of [['UserPromptSubmit', 5], ['Stop', 60]]) {
    assert.deepEqual(preview.hooks[event], [{ hooks: [{
      type: 'command',
      command: process.execPath,
      args: [path.join(projectRoot, 'ai-reminder.js'), 'notify', '--source', 'grok', '--from-hook'],
      timeout,
    }] }]);
  }
  assert.deepEqual(invoke(sb, 'getHookStatus', 'grok'), { grok: { installed: false, settingsPath: sb.settingsPath } });
  assert.deepEqual(invoke(sb, 'installHook', 'grok'), { ok: true, settingsPath: sb.settingsPath });
  assert.deepEqual(JSON.parse(fs.readFileSync(sb.settingsPath, 'utf8')), preview);
  assert.deepEqual(invoke(sb, 'getHookStatus', 'grok'), { grok: { installed: true, settingsPath: sb.settingsPath } });
  assert.equal(fs.existsSync(path.join(sb.home, '.grok')), false);
});

test('Grok install and uninstall are repeatable and preserve other hooks', (t) => {
  const sb = createSandbox(t, false);
  assert.equal(invoke(sb, 'uninstallHook', 'grok').ok, true);
  assert.equal(fs.existsSync(sb.grokHome), false);
  fs.mkdirSync(path.dirname(sb.settingsPath), { recursive: true });
  const foreign = path.join(path.dirname(sb.settingsPath), 'user-hooks.json');
  fs.writeFileSync(foreign, '{"other":true}');
  assert.equal(invoke(sb, 'installHook', 'grok').ok, true);
  const first = fs.readFileSync(sb.settingsPath, 'utf8');
  assert.equal(invoke(sb, 'installHook', 'grok').ok, true);
  assert.equal(fs.readFileSync(sb.settingsPath, 'utf8'), first);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    assert.equal(invoke(sb, 'uninstallHook', 'grok').ok, true);
    assert.deepEqual(fs.readdirSync(path.dirname(sb.settingsPath)), ['user-hooks.json']);
    assert.equal(fs.readFileSync(foreign, 'utf8'), '{"other":true}');
  }
  assert.equal(invoke(sb, 'getHookStatus', 'grok').grok.installed, false);
});

test('Grok does not overwrite or remove malformed, foreign or user-edited hook files', (t) => {
  const sb = createSandbox(t);
  fs.mkdirSync(path.dirname(sb.settingsPath), { recursive: true });
  const preview = invoke(sb, 'getHookConfigPreview', 'grok');
  const modified = JSON.parse(preview);
  modified.hooks.Stop.push({ hooks: [{ type: 'command', command: 'echo user-hook' }] });
  const redirected = JSON.parse(preview);
  for (const handlers of Object.values(redirected.hooks)) {
    handlers[0].hooks[0].command = path.join(sb.sandbox, 'custom-node');
  }
  for (const raw of ['{', '{"hooks":{}}', JSON.stringify(modified), JSON.stringify(redirected)]) {
    fs.writeFileSync(sb.settingsPath, raw);
    assert.equal(invoke(sb, 'getHookStatus', 'grok').grok.installed, false);
    assert.equal(invoke(sb, 'installHook', 'grok').ok, false);
    assert.equal(invoke(sb, 'uninstallHook', 'grok').ok, false);
    assert.equal(fs.readFileSync(sb.settingsPath, 'utf8'), raw);
  }
});

test('Grok updates an owned installation path and supports packaged executables', (t) => {
  const sb = createSandbox(t);
  const modulePath = path.join(projectRoot, 'src', 'grok-hook-config.js');
  const runInstall = (exePath) => {
    const proc = spawnSync(process.execPath, ['-e', `
      const { installGrokHook } = require(process.argv[1]);
      console.log(JSON.stringify(installGrokHook(process.argv[2])));
    `, modulePath, exePath], { env: sb.env, encoding: 'utf8' });
    assert.equal(proc.status, 0, proc.stderr);
    assert.equal(JSON.parse(proc.stdout).ok, true);
  };
  runInstall(path.join(sb.sandbox, "old install's directory", 'ai-reminder.js'));
  const executable = path.join(sb.sandbox, "new install's directory", 'ai-reminder.exe');
  fs.mkdirSync(path.dirname(executable));
  fs.writeFileSync(executable, '', { mode: 0o755 });
  runInstall(executable);
  const config = JSON.parse(fs.readFileSync(sb.settingsPath, 'utf8'));
  assert.deepEqual(config.hooks.Stop[0].hooks[0], {
    type: 'command', command: executable, args: ['notify', '--source', 'grok', '--from-hook'], timeout: 60,
  });
  assert.deepEqual(fs.readdirSync(path.dirname(sb.settingsPath)), [path.basename(sb.settingsPath)]);
  assert.equal(invoke(sb, 'getHookStatus', 'grok').grok.installed, true);
  fs.unlinkSync(executable);
  assert.equal(invoke(sb, 'getHookStatus', 'grok').grok.installed, false);
  assert.equal(fs.existsSync(sb.settingsPath), true);
});

test('Grok does not follow a symlink at the dedicated hook path', { skip: process.platform === 'win32' }, (t) => {
  const sb = createSandbox(t);
  const foreign = path.join(sb.sandbox, 'foreign.json');
  const raw = invoke(sb, 'getHookConfigPreview', 'grok');
  fs.writeFileSync(foreign, raw);
  fs.mkdirSync(path.dirname(sb.settingsPath), { recursive: true });
  fs.symlinkSync(foreign, sb.settingsPath);
  assert.equal(invoke(sb, 'getHookStatus', 'grok').grok.installed, false);
  assert.equal(invoke(sb, 'installHook', 'grok').ok, false);
  assert.equal(invoke(sb, 'uninstallHook', 'grok').ok, false);
  assert.equal(fs.lstatSync(sb.settingsPath).isSymbolicLink(), true);
  assert.equal(fs.readFileSync(foreign, 'utf8'), raw);
});
