const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFile, execFileSync } = require('node:child_process');
const { promisify } = require('node:util');
const { getDataDir } = require('./paths');
const { isOrcaBackground, buildCodexCompletionDedupeKey } = require('./codex-hook');
const { readSessions, readCodexTurn, readOrcaTurn, isNestedGrok, isAntigravityChild, RECENT_SESSION_MS } = require('./orca-db');

const list = promisify(execFile);
const REPEAT_COMPLETION_MS = 10000;
const prompts = new Map();
const registry = () => path.join(getDataDir(), 'orca-active.json');

function writeRegistry(sessions) {
  fs.mkdirSync(getDataDir(), { recursive: true });
  const file = registry();
  const tmp = file + '.' + process.pid;
  fs.writeFileSync(tmp, JSON.stringify({ pid: process.pid, sessions }), { mode: 0o600 });
  fs.renameSync(tmp, file);
}

function clearRegistry() {
  try {
    const file = registry();
    const snapshot = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (snapshot.pid === process.pid) fs.unlinkSync(file);
  } catch { /* A missing snapshot leaves native notification handling in place. */ }
}

function managedSession(source, id) {
  if (!id || typeof id !== 'string') return false;
  try {
    const file = registry();
    if (Date.now() - fs.statSync(file).mtimeMs > 12000) return false;
    const snapshot = JSON.parse(fs.readFileSync(file, 'utf8'));
    return snapshot.sessions.some(([provider, native]) => provider === source && native === id);
  } catch { return false; }
}

function resolveOrca(platform = process.platform, env = process.env, home = os.homedir(), exists = fs.existsSync) {
  if (platform === 'darwin') {
    return { root: path.join(home, 'Library/Application Support/Orca'), cli: '/Applications/Orca.app/Contents/Resources/bin/orca' };
  }
  if (platform !== 'win32') return null;

  const win = path.win32;
  const appData = win.isAbsolute(env.APPDATA || '') ? env.APPDATA : win.join(home, 'AppData', 'Roaming');
  const root = win.isAbsolute(env.ORCA_USER_DATA_PATH || '') ? env.ORCA_USER_DATA_PATH : win.join(appData, 'Orca');
  const local = win.isAbsolute(env.LOCALAPPDATA || '') ? env.LOCALAPPDATA : win.join(home, 'AppData', 'Local');
  const dirs = [win.join(local, 'Programs', 'Orca')];
  if (env.ProgramFiles) dirs.push(win.join(env.ProgramFiles, 'Orca'));
  // The installer adds resources\bin to PATH when a custom location is selected.
  for (const value of (env.PATH || env.Path || '').split(';')) {
    const dir = value.trim().replace(/^"|"$/g, '');
    if (win.isAbsolute(dir) && /[\\/]resources[\\/]bin[\\/]?$/i.test(dir)) dirs.push(win.resolve(dir, '..', '..'));
  }
  for (const dir of dirs) {
    const cli = win.join(dir, 'resources', 'bin', 'orca.exe');
    const runtime = win.join(dir, 'Orca.exe');
    if (win.isAbsolute(dir) && exists(cli) && exists(runtime)
      && exists(win.join(dir, 'resources', 'app.asar.unpacked', 'out', 'cli', 'index.js'))) {
      return { root, cli, runtime };
    }
  }
  return null;
}

function readerCommand(runtime) {
  if (!runtime || process.getBuiltinModule?.('node:sqlite')?.DatabaseSync) return null;
  // Keep this literal path.join so pkg embeds the reader as a readable asset.
  const script = fs.readFileSync(path.join(__dirname, 'orca-db.js'), 'utf8');
  const env = { ELECTRON_RUN_AS_NODE: '1' };
  for (const key of ['SystemRoot', 'TEMP', 'TMP', 'USERPROFILE', 'LOCALAPPDATA', 'APPDATA', 'HOME']) {
    if (process.env[key]) env[key] = process.env[key];
  }
  return [runtime, ['-e', script], { windowsHide: true, env, timeout: 3000, maxBuffer: 16777216 }];
}

async function runReader(command, input) {
  const request = list(...command);
  request.child.stdin.on('error', () => {});
  request.child.stdin.end(JSON.stringify(input));
  return JSON.parse((await request).stdout);
}

async function findOrcaCodexTurn(id, turnId, installation = resolveOrca()) {
  if (!installation || !fs.existsSync(path.join(installation.root, 'agent-session-domain.db'))) return null;
  const { root, runtime } = installation;
  try {
    const command = readerCommand(runtime);
    const turn = command ? await runReader(command, { root, id, turnId }) : readCodexTurn(root, id, turnId);
    if (turn && isOrcaBackground(turn.prompt)) turn.origin = 'background';
    return turn;
  } catch { return null; }
}

async function findOrcaProviderTurn(provider, id, turnId, startedAt, installation = resolveOrca()) {
  if (!installation || !fs.existsSync(path.join(installation.root, 'agent-session-domain.db'))) return null;
  try {
    const command = readerCommand(installation.runtime);
    const input = { root: installation.root, id, turnId, requestProvider: provider, startedAt };
    const turn = command ? await runReader(command, input) : readOrcaTurn(installation.root, id, turnId, provider, startedAt);
    if (turn && isOrcaBackground(turn.prompt)) turn.origin = 'background';
    return turn;
  } catch { return null; }
}

async function isOrcaNestedGrok(sessionId, installation = resolveOrca()) {
  const parentId = process.env.ORCA_AGENT_SESSION_ID;
  if (!parentId || !installation || !fs.existsSync(path.join(installation.root, 'agent-session-domain.db'))) return false;
  try {
    const command = readerCommand(installation.runtime);
    return command
      ? await runReader(command, { root: installation.root, grokParentId: parentId, id: sessionId })
      : isNestedGrok(installation.root, parentId, sessionId);
  } catch { return false; }
}

function isOrcaAntigravityChild(id, startedAt, installation = resolveOrca()) {
  if (!installation || !fs.existsSync(path.join(installation.root, 'agent-session-domain.db'))) return false;
  const { root, runtime } = installation;
  try {
    const command = readerCommand(runtime);
    if (!command) return isAntigravityChild(root, id, startedAt);
    const [exe, args, options] = command;
    return execFileSync(exe, args, { ...options, input: JSON.stringify({ root, id, startedAt }),
      stdio: ['pipe', 'pipe', 'ignore'], encoding: 'utf8' }) === 'true';
  } catch {
    return false;
  }
}

function recordPrompt(id, text) {
  prompts.set(id, { text, at: Date.now() });
}

function createTracker(send, since = Date.now()) {
  const seen = new Map();
  return async sessions => {
    const current = new Set(sessions.map(s => s.id));
    for (const id of seen.keys()) if (!current.has(id)) seen.delete(id);
    for (const [id, prompt] of prompts) if (Date.now() - prompt.at > 30000) prompts.delete(id);
    const pending = [];
    for (const { id, provider, native, state, workspace, worker, turn, updated, nativeTurn, recovered, promptOrigin } of sessions) {
      const prior = seen.get(id);
      const prompt = provider === 'codex' && prompts.get(native);
      if (prompt && prior?.key === 'waiting' && !prior.pending && !prior.retry) prompts.delete(native);
      const waiting = Boolean(prompt) || state === 'blocked' || state === 'waiting';
      if (!waiting && state === 'working') {
        if (prior?.key !== 'working') {
          const start = prior?.key === 'waiting' ? prior.start || updated : updated;
          seen.set(id, { key: 'working', start });
        }
        continue;
      }
      if (!waiting && (state !== 'done' || turn?.state !== 'settled')) continue;
      const key = waiting ? 'waiting' : String(turn.at);
      if (prior?.key === key && !prior.retry) continue;
      if (!waiting && isOrcaBackground(turn.prompt)) {
        seen.set(id, { key });
        continue;
      }
      const at = prior?.key === key ? prior.at : prompt ? prompt.at : waiting ? updated : turn.at;
      if (!Number.isFinite(at) || at < since || (!waiting && !['success', 'failure'].includes(turn.outcome))) {
        seen.set(id, { key });
        continue;
      }
      const failed = !waiting && turn.outcome === 'failure';
      const reply = prompt ? prompt.text : waiting ? '请回到 Orca 查看问题、选择方案或确认授权。' : String(turn.reply || '');
      const mail = promptOrigin ? promptOrigin === 'mail' : /\[Agent mail\./.test(turn?.prompt || '');
      const internal = worker || /^You are working inside Orca, .*dispatched worker\./m.test(turn?.prompt || '')
        || (!failed && mail);
      const previousWait = prior?.key === key ? prior.previousWait : prior?.key === 'waiting' && (prior.pending || prior.delivered);
      const orcaTurnId = !waiting && (!failed || worker) && (provider === 'grok' || provider === 'antigravity') ? nativeTurn : undefined;
      const recent = prior?.completion;
      if (!waiting && !failed && recent && at >= recent.at && at - recent.at < REPEAT_COMPLETION_MS
        && recent.provider === provider && recent.native === native && recent.workspace === workspace
        && recent.orcaTurnId === orcaTurnId && recent.prompt === turn.prompt && recent.reply === reply) {
        seen.set(id, { key, completion: recent });
        continue;
      }
      const start = prior?.key === key || prior?.key === 'working' || prior?.key === 'waiting'
        ? prior.start : undefined;
      const attempt = { key, at, start, previousWait, pending: true };
      seen.set(id, attempt);
      pending.push(Promise.resolve().then(() => send({
        orcaAnswered: previousWait, source: 'orca', orcaProvider: provider, orcaInternal: internal, projectNameOverride: workspace,
        notifyKind: waiting ? 'confirm' : failed ? 'error' : 'complete',
        taskInfo: waiting ? '等待你回复' : failed ? '任务失败' : 'Orca 完成',
        force: waiting || failed, skipSummary: waiting || failed || !reply,
        outputContent: reply, summaryContext: { assistantMessage: reply },
        durationMs: Number.isFinite(start) ? Math.max(0, at - start) : null,
        orcaRecovered: recovered,
        nativeSessionId: orcaTurnId ? native : undefined, orcaTurnId,
        dedupeKey: !waiting && provider === 'codex' && nativeTurn ? buildCodexCompletionDedupeKey(native, nativeTurn)
          : 'orca:' + id + ':' + (waiting ? 'wait:' : 'end:') + at,
      })).then(result => {
        attempt.delivered = result.results?.some(r => r.ok);
        if (attempt.delivered && result.notifyKind === 'complete' && reply.trim()) {
          attempt.completion = { at, provider, native, orcaTurnId, workspace, prompt: turn.prompt, reply };
        }
        if (result.skipped || attempt.delivered) {
          if (prompt && prompts.get(native) === prompt) prompts.delete(native);
        } else {
          attempt.retry = true;
        }
      }, () => {
        attempt.retry = true;
      }).finally(() => {
        attempt.pending = false;
      }));
    }
    await Promise.all(pending);
  };
}

function startOrcaWatch(send, log, installation = resolveOrca()) {
  if (!installation || !fs.existsSync(installation.cli) || !fs.existsSync(installation.root)) return () => {};
  const { root, cli, runtime } = installation;
  const since = Date.now();
  let recent = new Map();
  const track = createTracker(async event => {
    const result = await send(event);
    const count = result.results?.filter(r => r.ok).length || 0;
    const kind = result.notifyKind || event.notifyKind;
    const skipped = result.reason === 'Orca worker failure' ? ' skipped (worker)' : ' skipped';
    log('[watch][orca] ' + kind + (result.skipped ? skipped : ' sent: ' + count) + (event.orcaRecovered ? ' (recovered)' : ''));
    return result;
  });
  let stopped = false;
  let timer;
  let available;
  async function tick() {
    try {
      const { stdout } = await list(cli, ['agent', 'list', '--environment', 'local', '--json'], { windowsHide: true, timeout: 6000, maxBuffer: 16777216 });
      if (stopped) return;
      const agents = JSON.parse(stdout)?.result?.agents;
      if (!Array.isArray(agents)) throw new Error('Invalid Orca agent list');
      const command = readerCommand(runtime);
      let sessions;
      if (command) {
        const snapshot = await runReader(command, { root, agents, since, recent: [...recent] });
        if (stopped) return;
        sessions = snapshot.sessions;
        recent = new Map(snapshot.recent);
      } else {
        sessions = readSessions(root, agents, { since, recent });
      }
      const ids = sessions.filter(s => s.native && (['working', 'waiting', 'blocked'].includes(s.state)
        || (s.turn?.state === 'settled' && s.turn.at >= since && Date.now() - s.turn.at < RECENT_SESSION_MS)))
        .map(s => [s.provider, s.native]);
      writeRegistry(ids);
      if (!available) log('[watch][orca] connected');
      available = true;
      // Keep session ownership fresh while a summary or notification channel is slow.
      void track(sessions).catch(() => log('[watch][orca] could not process session updates'));
    } catch {
      clearRegistry();
      if (available !== false) log('[watch][orca] unavailable, using native notifications');
      available = false;
    }
    if (!stopped) timer = setTimeout(tick, available ? 3000 : 30000);
  }
  tick();
  return () => {
    stopped = true;
    clearTimeout(timer);
    clearRegistry();
  };
}

module.exports = { resolveOrca, recordPrompt, managedSession, findOrcaCodexTurn, findOrcaProviderTurn, isOrcaNestedGrok, isOrcaAntigravityChild, startOrcaWatch, readSessions, createTracker };
