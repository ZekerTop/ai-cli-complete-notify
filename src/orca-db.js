const path = require('node:path');
const RECENT_SESSION_MS = 60000;
const openerOrigin = `CASE
  WHEN json_type(p.payload_json,'$.body.typedBy')='object'
    AND json_extract(p.payload_json,'$.body.from') IS NULL THEN 'user'
  WHEN json_extract(p.payload_json,'$.body.from.kind')='agent'
    AND json_extract(p.payload_json,'$.body.from.orchestration.message')='mail-notice' THEN 'mail'
  WHEN json_extract(p.payload_json,'$.body.from.kind')='agent'
    AND json_extract(p.payload_json,'$.body.from.orchestration.message')='task' THEN 'worker'
END`;

function readOrcaTurn(root, native, turnId, provider = 'codex', startedAt) {
  const { DatabaseSync } = process.getBuiltinModule('node:sqlite');
  const db = new DatabaseSync(path.join(root, 'agent-session-domain.db'), { readOnly: true });
  try {
    const query = `SELECT ${openerOrigin} AS origin, t.session_id AS session, t.provider_turn_id AS providerTurn,
        t.turn_completed_at AS completedAt, json_extract(t.payload_json,'$.body.outcome') AS outcome,
        json_extract(t.payload_json,'$.body.durationMs') AS durationMs,
        substr(json_extract(p.payload_json,'$.body.blocks[0].text'),1,256) AS prompt
      FROM agent_session_records s JOIN journal_items t ON t.session_id=s.session_id
      JOIN journal_items p ON p.session_id=t.session_id AND p.epoch=t.epoch AND p.item_id=t.opener_item_id
      WHERE s.adopted_native_id=? AND t.kind='turn' AND t.root=1 AND t.hidden=0
        AND p.prompt=1 AND p.hidden=0 AND json_extract(s.record_json,'$.provider')=?
        AND json_extract(s.record_json,'$.location.executionHostId')='local'`;
    const sharedProvider = provider === 'grok' || provider === 'antigravity';
    let rows = turnId ? db.prepare(query + ' AND t.provider_turn_id=? LIMIT 2').all(native, provider, turnId) : [];
    // Orca can assign its own prompt ID. Only accept a unique turn in the same local native session.
    if (!rows.length && sharedProvider && Number.isFinite(startedAt)) {
      rows = db.prepare(query + ` AND instr(t.provider_turn_id, 'p:' || s.adopted_native_id || ':prompt%3A')=1
        AND json_extract(t.payload_json,'$.body.startedAt')<=?
        AND (t.turn_completed_at>=? OR (t.turn_completed_at IS NULL AND json_extract(t.payload_json,'$.body.state')='running'))
        LIMIT 2`).all(native, provider, startedAt, startedAt);
    }
    if (rows.length !== 1 || (!rows[0].origin && !sharedProvider)) return null;
    const turn = rows[0];
    if (!turn.origin || turn.origin === 'user') {
      const jobs = new DatabaseSync(path.join(root, 'orchestration.db'), { readOnly: true });
      try {
        if (jobs.prepare('SELECT 1 FROM dispatch_contexts WHERE assignee_orca_session_id=? LIMIT 1').get(turn.session)) {
          turn.origin = 'worker';
        }
      } finally { jobs.close(); }
    }
    return turn;
  } finally { db.close(); }
}

const readCodexTurn = (root, native, turnId) => readOrcaTurn(root, native, turnId, 'codex');

function isNestedGrok(root, parentId, nativeId) {
  const { DatabaseSync } = process.getBuiltinModule('node:sqlite');
  const db = new DatabaseSync(path.join(root, 'agent-session-domain.db'), { readOnly: true });
  try {
    const parent = db.prepare(`SELECT adopted_native_id AS native, json_extract(record_json,'$.provider') AS provider
      FROM agent_session_records WHERE session_id=? AND json_extract(record_json,'$.location.executionHostId')='local'`).get(parentId);
    if (!parent?.provider) return false;
    if (parent.provider !== 'grok') return true;
    if (parent.native && parent.native !== nativeId) return true;

    const jobs = new DatabaseSync(path.join(root, 'orchestration.db'), { readOnly: true });
    try {
      return Boolean(jobs.prepare(`SELECT 1 FROM dispatch_contexts d
        JOIN tasks t ON t.id=d.task_id AND t.run_id=d.run_id
        WHERE d.assignee_orca_session_id=? LIMIT 1`).get(parentId));
    } finally { jobs.close(); }
  } finally { db.close(); }
}

// Antigravity gives nested agents their own conversation IDs, absent from Orca's live list.
function isAntigravityChild(root, id, startedAt) {
  const file = path.join(root, 'agent-session-domain.db');
  const { DatabaseSync } = process.getBuiltinModule('node:sqlite');
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    return Boolean(db.prepare(`SELECT 1 FROM journal_item_subagent_names n
      JOIN agent_session_records s ON s.session_id=n.session_id
      JOIN journal_items i ON i.session_id=n.session_id AND i.epoch=n.epoch AND i.item_id=n.item_id
      WHERE n.subagent_id=? AND n.hidden=0 AND i.hidden=0 AND i.subagent_row=1
        AND s.adopted_native_id<>n.subagent_id
        AND json_extract(s.record_json,'$.provider')='antigravity'
        AND json_extract(s.record_json,'$.location.executionHostId')='local'
        AND json_extract(i.payload_json,'$.observedAt') BETWEEN ? AND ? LIMIT 1`)
      .get(id, startedAt - 10000, Date.now()));
  } finally {
    db.close();
  }
}

function readSessions(root, agents, { since = Date.now(), recent = new Map() } = {}) {
  const { DatabaseSync } = process.getBuiltinModule('node:sqlite');
  const open = file => new DatabaseSync(path.join(root, file), { readOnly: true });
  const db = open('agent-session-domain.db');
  try {
    const jobs = open('orchestration.db');
    try {
      const workers = new Set(jobs.prepare('SELECT DISTINCT assignee_orca_session_id AS id FROM dispatch_contexts').all().map(r => r.id));
      const lookup = db.prepare(`SELECT adopted_native_id AS native,
        json_extract(record_json,'$.provider') AS provider, json_extract(record_json,'$.lastTurn') AS turn,
        json_extract(record_json,'$.location.executionHostId') AS host,
        json_extract(record_json,'$.launchDirectory') AS directory
        FROM agent_session_records WHERE session_id=? AND json_valid(record_json)`);
      const sessions = [];
      const listed = new Set();
      const now = Date.now();
      const cutoff = Math.max(since, now - RECENT_SESSION_MS);
      for (const a of agents) {
        if (!a.orcaSessionId) continue;
        listed.add(a.orcaSessionId);
        const row = lookup.get(a.orcaSessionId);
        if (!row || row.provider !== a.agent) {
          recent.delete(a.orcaSessionId);
          continue;
        }
        const worker = workers.has(a.orcaSessionId);
        if (['working', 'waiting', 'blocked'].includes(a.state)) {
          recent.set(a.orcaSessionId, { provider: row.provider, native: row.native, workspace: a.workspace, worker, seenAt: now });
        }
        sessions.push({ id: a.orcaSessionId, provider: row.provider, native: row.native,
          state: a.state, workspace: a.workspace, worker,
          turn: JSON.parse(row.turn || 'null'), updated: a.updatedAt });
      }
      // A tab can disappear before the next agent list. Retain only its short-lived identity.
      for (const [id, prior] of recent) if (prior.seenAt < cutoff) recent.delete(id);
      const candidates = new Set(recent.keys());
      let latestPrompt;
      let completedTurn;
      // lastTurn.prompt may be truncated, and a later agent message may already be queued.
      try {
        completedTurn = db.prepare(`SELECT t.provider_turn_id AS id, ${openerOrigin} AS origin
          FROM journal_items t LEFT JOIN journal_items p
            ON p.session_id=t.session_id AND p.epoch=t.epoch AND p.item_id=t.opener_item_id
            AND p.prompt=1 AND p.hidden=0 AND json_valid(p.payload_json)
          WHERE t.session_id=? AND t.turn_completed_at=? AND t.kind='turn' AND t.root=1 AND t.hidden=0 LIMIT 2`);
      } catch { /* Older Orca journals may lack opener IDs. */ }
      try {
        completedTurn ??= db.prepare(`SELECT provider_turn_id AS id FROM journal_items
          WHERE session_id=? AND turn_completed_at=? AND kind='turn' AND root=1 AND hidden=0 LIMIT 2`);
        latestPrompt = db.prepare(`SELECT json_type(payload_json,'$.body.typedBy') = 'object'
          AND json_extract(payload_json,'$.body.from') IS NULL AS direct FROM journal_items
          WHERE session_id=? AND hidden=0 AND prompt=1 AND json_valid(payload_json) ORDER BY ordinal DESC LIMIT 1`);
        for (const row of db.prepare('SELECT DISTINCT session_id FROM journal_events WHERE saved_at>=?').all(cutoff)) {
          candidates.add(row.session_id);
        }
      } catch { /* Older Orca versions can still recover sessions seen in the live list. */ }
      function matchTurn(session) {
        const { id, state, turn } = session;
        if (!completedTurn || state !== 'done' || !Number.isFinite(turn?.at) || turn.at < since) return;
        const rows = completedTurn.all(id, turn.at);
        if (rows.length !== 1) return;
        if (session.native && ['codex', 'grok', 'antigravity'].includes(session.provider)) session.nativeTurn = rows[0].id;
        session.promptOrigin = rows[0].origin;
        if (session.promptOrigin === 'worker') session.worker = true;
      }
      for (const session of sessions) matchTurn(session);
      for (const id of candidates) {
        if (listed.has(id)) continue;
        const prior = recent.get(id);
        const row = lookup.get(id);
        if (!row || row.host !== 'local' || !row.provider) continue;
        if (prior && (prior.provider !== row.provider || (prior.native && prior.native !== row.native))) continue;
        const turn = JSON.parse(row.turn || 'null');
        const open = prior && turn?.state === 'open';
        if (!open && (turn?.state !== 'settled' || !Number.isFinite(turn.at) || turn.at < cutoff || turn.at > now)) continue;
        const session = { id, provider: row.provider, native: row.native, state: open ? 'working' : 'done',
          workspace: prior?.workspace || path.basename(row.directory || '') || 'Orca',
          worker: prior?.worker || workers.has(id), turn, updated: turn.at, recovered: true };
        matchTurn(session);
        if (!prior && session.promptOrigin !== 'user' && !latestPrompt?.get(id)?.direct) continue;
        sessions.push(session);
      }
      return sessions;
    } finally { jobs.close(); }
  } finally { db.close(); }
}

module.exports = { readSessions, readCodexTurn, readOrcaTurn, isNestedGrok, isAntigravityChild, RECENT_SESSION_MS };

// The Windows sidecar runs on Node 18. Orca's Electron runtime can run this same reader.
if (!module.parent) {
  let request = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => { request += chunk; });
  process.stdin.on('end', () => {
    const { root, agents, since, recent, id, startedAt, turnId, requestProvider, grokParentId } = JSON.parse(request);
    if (agents) {
      const state = { since, recent: new Map(recent) };
      const sessions = readSessions(root, agents, state);
      process.stdout.write(JSON.stringify({ sessions, recent: [...state.recent] }));
    } else if (grokParentId) {
      process.stdout.write(JSON.stringify(isNestedGrok(root, grokParentId, id)));
    } else if (turnId || requestProvider) {
      process.stdout.write(JSON.stringify(readOrcaTurn(root, id, turnId, requestProvider, startedAt)));
    } else {
      process.stdout.write(JSON.stringify(isAntigravityChild(root, id, startedAt)));
    }
  });
}
