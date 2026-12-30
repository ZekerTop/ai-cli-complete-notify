const fs = require('fs');
const path = require('path');
const { createHash } = require('crypto');
const { getDataDir } = require('./paths');

function getGrokHookNotificationContext(payload, defaultTaskInfo) {
  const event = payload?.hookEventName || payload?.hook_event_name;
  const start = event === 'user_prompt_submit' || event === 'UserPromptSubmit';
  const stop = event === 'stop' || event === 'Stop';
  if ((!start && (!stop || payload.reason !== 'end_turn')) || payload?.subagentType) {
    return { skip: true, reason: 'Grok CLI only handles main-session turn starts and completions' };
  }

  const sessionId = payload.sessionId ?? payload.session_id;
  const promptId = payload.promptId;
  if (typeof sessionId !== 'string' || !sessionId.trim() || typeof promptId !== 'string' || !promptId.trim()) {
    return { skip: true, reason: 'Grok CLI hook requires sessionId and promptId' };
  }
  if (typeof payload.cwd !== 'string' || !payload.cwd.trim()) {
    return { skip: true, reason: 'Grok CLI hook requires a working directory' };
  }

  const sessionKey = createHash('sha256').update(sessionId).digest('hex');
  const turnKey = createHash('sha256').update(JSON.stringify([sessionId, promptId])).digest('hex');
  const timingFile = path.join(getDataDir(), 'grok-timing', `${sessionKey}.json`);
  const timestamp = Date.parse(payload.timestamp);
  if (start) {
    if (Number.isFinite(timestamp)) {
      fs.mkdirSync(path.dirname(timingFile), { recursive: true });
      fs.writeFileSync(timingFile, JSON.stringify({ turnKey, startedAt: timestamp }));
    }
    return { skip: true, reason: 'Grok CLI turn started' };
  }

  let timing;
  try {
    timing = JSON.parse(fs.readFileSync(timingFile, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error;
  }
  const durationMs = timing?.turnKey === turnKey && Number.isFinite(timing.startedAt) && timestamp >= timing.startedAt
    ? timestamp - timing.startedAt : null;

  const message = payload.lastAssistantMessage ?? payload.last_assistant_message;
  const output = typeof message === 'string' ? message.replace(/\r/g, '').trim() : '';
  const task = String(defaultTaskInfo || '').trim();
  return {
    taskInfo: task && task !== '任务已完成' ? task : 'Grok CLI 完成',
    outputContent: output,
    summaryContext: output ? { assistantMessage: output } : undefined,
    skipSummary: !output,
    dedupeKey: `grok-complete:${turnKey}`,
    nativeStartedAt: timing?.turnKey === turnKey ? timing.startedAt : undefined,
    durationMs,
  };
}

module.exports = { getGrokHookNotificationContext };
