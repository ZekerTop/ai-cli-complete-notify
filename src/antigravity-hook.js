const fs = require('fs');
const os = require('os');
const path = require('path');
const { createHash, randomUUID } = require('crypto');
const { readTailUtf8, safeJsonParse } = require('./hook-context');
const { getDataDir } = require('./paths');

function getTranscriptReply(payload, turn) {
  const { conversationId, transcriptPath } = payload;
  if (!/^[\w-]+$/.test(conversationId)) return '';
  const sessionLogs = path.join('brain', conversationId, '.system_generated', 'logs');
  const file = transcriptPath == null || transcriptPath === ''
    ? path.join(os.homedir(), '.gemini', 'antigravity', sessionLogs, 'transcript.jsonl')
    : transcriptPath;
  if (typeof file !== 'string' || !path.isAbsolute(file) ||
      !['transcript.jsonl', 'transcript_full.jsonl'].includes(path.basename(file)) ||
      !path.dirname(path.normalize(file)).endsWith(path.sep + sessionLogs)) {
    return '';
  }

  const lines = readTailUtf8(file, 1024 * 1024).trimEnd().split('\n');
  let planner;
  for (let index = lines.length - 1; index >= 0; index -= 1) {
    const record = safeJsonParse(lines[index]);
    if (!record) return '';

    if (record.type === 'USER_INPUT' && record.source === 'USER_EXPLICIT') {
      if (!planner || !Number.isSafeInteger(record.step_index) || !Number.isSafeInteger(planner.step_index) ||
          planner.step_index <= record.step_index) return '';

      if (Number.isSafeInteger(turn.initialNumSteps)) {
        if (record.step_index >= turn.initialNumSteps || planner.step_index < turn.initialNumSteps) return '';
      } else {
        const userAt = Date.parse(record.created_at);
        const plannerAt = Date.parse(planner.created_at);
        const startedSecond = Math.floor(turn.startedAt / 1000) * 1000;
        if (!(userAt <= turn.startedAt && turn.startedAt - userAt <= 10_000 && plannerAt >= startedSecond)) return '';
      }

      if (planner.status !== 'DONE' || planner.error || planner.tool_calls?.length || typeof planner.content !== 'string') return '';
      return planner.content.replace(/\r/g, '').trim();
    }

    // Remember the latest model step even if it contains no reply.
    if (!planner && record.type === 'PLANNER_RESPONSE' && record.source === 'MODEL') planner = record;
  }
  return '';
}

function getAntigravityHookNotificationContext(event, payload, defaultTaskInfo) {
  const conversationId = payload?.conversationId;
  if (typeof conversationId !== 'string' || !conversationId.trim()) {
    return { skip: true, reason: 'Antigravity hook requires a conversationId' };
  }

  const now = Date.now();
  const conversationKey = createHash('sha256').update(conversationId).digest('hex');
  const dir = path.join(getDataDir(), 'antigravity-timing');
  const file = path.join(dir, `${conversationKey}.json`);
  const promptKey = createHash('sha256').update(String(payload.lastUserInput ?? '')).digest('hex');

  if (event === 'start') {
    if ((payload.invocationNum ?? 0) === 0) {
      fs.mkdirSync(dir, { recursive: true });
      const turn = { id: randomUUID(), startedAt: now, promptKey };
      if (Number.isSafeInteger(payload.initialNumSteps) && payload.initialNumSteps > 0) {
        turn.initialNumSteps = payload.initialNumSteps;
      }
      const pending = path.join(dir, `${turn.id}.tmp`);
      try {
        fs.writeFileSync(pending, JSON.stringify(turn), { flag: 'wx' });
        fs.renameSync(pending, file);
      } finally {
        fs.rmSync(pending, { force: true });
      }
    }
    return { skip: true, reason: 'Antigravity pre-invocation hook' };
  }

  // The public docs use model_stop; Antigravity App also emits the enum name NO_TOOL_CALL.
  const completed = payload.terminationReason === 'model_stop' || payload.terminationReason === 'NO_TOOL_CALL';
  if (event !== 'stop' || !completed || payload.fullyIdle !== true || payload.error) {
    return { skip: true, reason: 'Antigravity execution did not finish normally and become fully idle' };
  }

  let turn;
  try {
    turn = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error;
  }
  if (!turn?.id || !Number.isFinite(turn.startedAt) || turn.promptKey !== promptKey) {
    return { skip: true, reason: 'No matching Antigravity invocation recorded' };
  }

  const cwd = Array.isArray(payload.workspacePaths)
    ? payload.workspacePaths.find((value) => typeof value === 'string' && path.isAbsolute(value))
    : undefined;
  const directOutput = typeof payload.finalModelOutput === 'string' ? payload.finalModelOutput.replace(/\r/g, '').trim() : '';
  const output = directOutput || getTranscriptReply(payload, turn);
  const task = String(defaultTaskInfo || '').trim();
  return {
    taskInfo: task && task !== '任务已完成' ? task : 'Antigravity 完成',
    orcaInternal: require('./orca-watch').isOrcaAntigravityChild(conversationId, turn.startedAt),
    nativeStartedAt: turn.startedAt,
    durationMs: Math.max(0, now - turn.startedAt),
    cwd,
    outputContent: output,
    summaryContext: output ? { assistantMessage: output } : undefined,
    skipSummary: !output,
    dedupeKey: `antigravity-complete:${conversationKey}:${turn.id}`,
  };
}

module.exports = { getAntigravityHookNotificationContext };
