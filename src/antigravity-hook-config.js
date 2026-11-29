const fs = require('fs');
const os = require('os');
const path = require('path');
const { randomUUID } = require('crypto');
const { isDeepStrictEqual } = require('util');

const hookName = 'ai-cli-complete-notify';
const hookArgs = ' notify --source antigravity --from-hook --antigravity-event ';
const isWindows = process.platform === 'win32';
const quotedPath = isWindows ? '"([^"%!\r\n]+)"' : String.raw`'((?:[^']|'\\'')+)'`;
const startCommandPattern = new RegExp(`^${quotedPath}(?: ${quotedPath})?${hookArgs}start$`);

function getSettingsPath() {
  return path.join(os.homedir(), '.gemini', 'config', 'hooks.json');
}

function quotePath(value) {
  if (isWindows) {
    if (/["%!\r\n]/.test(value)) throw new Error('Antigravity hook path contains unsupported Windows shell characters');
    return `"${value}"`;
  }
  return `'${value.replace(/'/g, "'\\''")}'`;
}

function unquotePath(value) {
  return isWindows ? value : value.replace(/'\\''/g, "'");
}

function buildHook(executable, script) {
  const command = script ? `${quotePath(executable)} ${quotePath(script)}` : quotePath(executable);
  return {
    PreInvocation: [{ type: 'command', command: command + hookArgs + 'start', timeout: 5 }],
    Stop: [{ type: 'command', command: command + hookArgs + 'stop', timeout: 60 }],
  };
}

function buildConfiguredHook(exePath) {
  const executable = path.resolve(exePath);
  return executable.endsWith('.js') ? buildHook(process.execPath, executable) : buildHook(executable);
}

function getAntigravityConfigPreview(exePath) {
  return JSON.stringify({ [hookName]: buildConfiguredHook(exePath) }, null, 2);
}

function readConfig(settingsPath) {
  try {
    const dir = path.dirname(settingsPath);
    if (!fs.lstatSync(path.dirname(dir)).isDirectory() || !fs.lstatSync(dir).isDirectory()) {
      throw new Error('Antigravity hook location must be a regular directory');
    }
    const stat = fs.lstatSync(settingsPath);
    if (!stat.isFile()) throw new Error('Antigravity hooks configuration must be a regular file');
    const contents = fs.readFileSync(settingsPath, 'utf8');
    const config = JSON.parse(contents.replace(/^\uFEFF/, ''));
    if (!config || typeof config !== 'object' || Array.isArray(config)) {
      throw new Error('Antigravity hooks configuration must be a JSON object');
    }
    return { contents, config, mode: stat.mode & 0o777 };
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return { contents: null, config: {}, mode: 0o600 };
  }
}

function getManagedHook(config) {
  if (!Object.hasOwn(config, hookName)) return null;
  const hook = config[hookName];
  const start = hook?.PreInvocation?.[0]?.command;
  const paths = typeof start === 'string' ? startCommandPattern.exec(start) : null;
  if (!paths) throw new Error('Antigravity already has a hook with this name that is not managed by AI CLI Complete Notify');

  const executable = unquotePath(paths[1]);
  const script = paths[2] ? unquotePath(paths[2]) : undefined;
  const { enabled, ...handlers } = hook;
  if (!path.isAbsolute(executable)
    || (script && (!path.isAbsolute(script) || !script.endsWith('.js')))
    || (enabled !== undefined && typeof enabled !== 'boolean')
    || !isDeepStrictEqual(handlers, buildHook(executable, script))) {
    throw new Error('Antigravity hook configuration contains unmanaged changes');
  }
  return { enabled: enabled !== false, executable, script, handlers };
}

function writeConfig(settingsPath, previous, config) {
  fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  const pending = `${settingsPath}.${randomUUID()}.tmp`;
  try {
    fs.writeFileSync(pending, `${JSON.stringify(config, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
    if (readConfig(settingsPath).contents !== previous.contents) {
      throw new Error('Antigravity hooks configuration changed while editing it');
    }
    fs.chmodSync(pending, previous.mode);
    if (previous.contents === null) {
      fs.linkSync(pending, settingsPath);
    } else {
      fs.renameSync(pending, settingsPath);
    }
  } finally {
    fs.rmSync(pending, { force: true });
  }
}

function installAntigravityHook(exePath) {
  const settingsPath = getSettingsPath();
  try {
    const previous = readConfig(settingsPath);
    const current = getManagedHook(previous.config);
    const next = buildConfiguredHook(exePath);
    if (!current?.enabled || !isDeepStrictEqual(current.handlers, next)) {
      writeConfig(settingsPath, previous, { ...previous.config, [hookName]: next });
    }
    return { ok: true, settingsPath };
  } catch (error) {
    return { ok: false, settingsPath, error: error.message };
  }
}

function uninstallAntigravityHook() {
  const settingsPath = getSettingsPath();
  try {
    const previous = readConfig(settingsPath);
    if (getManagedHook(previous.config)) {
      const { [hookName]: _, ...remaining } = previous.config;
      writeConfig(settingsPath, previous, remaining);
    }
    return { ok: true, settingsPath };
  } catch (error) {
    return { ok: false, settingsPath, error: error.message };
  }
}

function getAntigravityHookStatus() {
  const settingsPath = getSettingsPath();
  try {
    const hook = getManagedHook(readConfig(settingsPath).config);
    if (!hook?.enabled) return { installed: false, settingsPath };
    fs.accessSync(hook.executable, fs.constants.X_OK);
    if (hook.script) fs.accessSync(hook.script, fs.constants.R_OK);
    return { installed: true, settingsPath };
  } catch (_error) {
    return { installed: false, settingsPath };
  }
}

module.exports = { getAntigravityConfigPreview, getAntigravityHookStatus, installAntigravityHook, uninstallAntigravityHook };
