const fs = require('fs');
const os = require('os');
const path = require('path');
const { createHash, randomUUID } = require('crypto');
const { isDeepStrictEqual } = require('util');

const marker = 'x-ai-cli-complete-notify';
const hookArgs = ['notify', '--source', 'grok', '--from-hook'];

function getGrokSettingsPath() {
  const grokHome = String(process.env.GROK_HOME || '').trim();
  return path.join(grokHome ? path.resolve(grokHome) : path.join(os.homedir(), '.grok'), 'hooks', 'ai-cli-complete-notify.json');
}

function buildGrokHookConfig(command, script) {
  const handler = { type: 'command', command, args: script ? [script, ...hookArgs] : hookArgs };
  const hooks = {
    UserPromptSubmit: [{ hooks: [{ ...handler, timeout: 5 }] }],
    Stop: [{ hooks: [{ ...handler, timeout: 60 }] }],
  };
  const checksum = createHash('sha256').update(JSON.stringify(hooks)).digest('hex');
  return { [marker]: `grok-hooks-v1:${checksum}`, hooks };
}

function getGrokConfigPreview(exePath) {
  const executable = path.resolve(exePath);
  const config = executable.endsWith('.js')
    ? buildGrokHookConfig(process.execPath, executable)
    : buildGrokHookConfig(executable);
  return JSON.stringify(config, null, 2);
}

function readOwnedGrokConfig(settingsPath) {
  try {
    const directory = path.dirname(settingsPath);
    if (!fs.lstatSync(path.dirname(directory)).isDirectory() || !fs.lstatSync(directory).isDirectory()) {
      throw new Error('Grok hook location must be a regular directory');
    }
    if (!fs.lstatSync(settingsPath).isFile()) throw new Error('Grok hook configuration must be a regular file');
    const contents = fs.readFileSync(settingsPath, 'utf8');
    const config = JSON.parse(contents);
    const handler = config?.hooks?.UserPromptSubmit?.[0]?.hooks?.[0];
    const command = handler?.command;
    const firstArg = handler?.args?.[0];
    const script = typeof firstArg === 'string' && firstArg.endsWith('.js') && path.isAbsolute(firstArg) ? firstArg : null;
    if (typeof command !== 'string' || !path.isAbsolute(command)
      || !isDeepStrictEqual(config, buildGrokHookConfig(command, script))) {
      throw new Error('Grok hook configuration contains unmanaged changes');
    }
    return contents;
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function installGrokHook(exePath) {
  const settingsPath = getGrokSettingsPath();
  try {
    const existing = readOwnedGrokConfig(settingsPath);
    const contents = `${getGrokConfigPreview(exePath)}\n`;
    if (existing === contents) return { ok: true, settingsPath };
    fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
    const pending = `${settingsPath}.${randomUUID()}.tmp`;
    try {
      fs.writeFileSync(pending, contents, { flag: 'wx' });
      if (existing === null) {
        fs.copyFileSync(pending, settingsPath, fs.constants.COPYFILE_EXCL);
      } else {
        if (readOwnedGrokConfig(settingsPath) !== existing) throw new Error('Grok hook configuration changed during installation');
        fs.renameSync(pending, settingsPath);
      }
    } finally {
      fs.rmSync(pending, { force: true });
    }
    return { ok: true, settingsPath };
  } catch (error) {
    return { ok: false, settingsPath, error: error.message };
  }
}

function uninstallGrokHook() {
  const settingsPath = getGrokSettingsPath();
  try {
    if (readOwnedGrokConfig(settingsPath) !== null) fs.unlinkSync(settingsPath);
    return { ok: true, settingsPath };
  } catch (error) {
    if (error.code === 'ENOENT') return { ok: true, settingsPath };
    return { ok: false, settingsPath, error: error.message };
  }
}

function getGrokHookStatus() {
  const settingsPath = getGrokSettingsPath();
  try {
    const contents = readOwnedGrokConfig(settingsPath);
    if (contents === null) return { installed: false, settingsPath };
    const { command, args } = JSON.parse(contents).hooks.Stop[0].hooks[0];
    fs.accessSync(command, fs.constants.X_OK);
    if (args[0].endsWith('.js')) fs.accessSync(args[0], fs.constants.R_OK);
    return { installed: true, settingsPath };
  } catch (_error) {
    return { installed: false, settingsPath };
  }
}

module.exports = { getGrokConfigPreview, getGrokHookStatus, installGrokHook, uninstallGrokHook };
