const { loadConfig } = require('./config');
const { randomBytes } = require('crypto');
const { getProjectName } = require('./project-name');
const { formatDurationMs, getSourceLabel, buildTitle } = require('./format');
const { notifyWebhook } = require('./notifiers/webhook');
const { notifyTelegram } = require('./notifiers/telegram');
const { notifySound } = require('./notifiers/sound');
const { notifyDesktopBalloon, prewarmWpf, supportsDesktopNotifications } = require('./notifiers/desktop');
const { notifyEmail } = require('./notifiers/email');
const { notifyGotify } = require('./notifiers/gotify');
const { summarizeTaskDetailed } = require('./summary');
const { focusTarget } = require('./focus');
const { checkAndRememberNotification, forgetNotification, makeNotificationFingerprint } = require('./state');
const { acquireCodexNotificationClaim, acquireDeepseekNotificationClaim, acquireGrokNotificationClaim, acquireAntigravityNotificationClaim } = require('./codex-notification-claim');

const NOTIFICATION_DEDUPE_MS = Math.max(30 * 1000, Number(process.env.NOTIFICATION_DEDUPE_MS || 2 * 60 * 1000));
const SOURCE_NOTIFICATION_CLAIMS = new Map([
  ['deepseek', acquireDeepseekNotificationClaim],
  ['grok', acquireGrokNotificationClaim],
  ['antigravity', acquireAntigravityNotificationClaim],
]);

// Pre-warm PowerShell WPF assemblies on module load for faster desktop notifications
if (process.platform === 'win32') prewarmWpf();

function isChannelEnabled(config, channelName, sourceName) {
  const channelGlobal = config.channels[channelName] && config.channels[channelName].enabled;
  const source = config.sources[sourceName];
  const channelPerSource = source && source.channels && source.channels[channelName];
  if (!channelGlobal || !channelPerSource) return false;
  if (channelName === 'desktop' && !supportsDesktopNotifications()) {
    return false;
  }
  if (channelName === 'sound' && process.platform !== 'win32' && process.platform !== 'darwin') {
    const isWsl = Boolean(process.env.WSL_DISTRO_NAME || process.env.WSL_INTEROP);
    if (!isWsl) return false;
  }
  return true;
}

function shouldNotifyByDuration({ minDurationMinutes, durationMs, force }) {
  const thresholdMs = Math.max(0, Number(minDurationMinutes || 0)) * 60 * 1000;
  if (thresholdMs <= 0) return { should: true, reason: null };
  if (force) return { should: true, reason: null };
  if (durationMs == null) return { should: false, reason: `No duration recorded (threshold ${minDurationMinutes} min)` };
  if (durationMs < thresholdMs) return { should: false, reason: `Duration ${formatDurationMs(durationMs)} below threshold ${minDurationMinutes} min` };
  return { should: true, reason: null };
}

function buildDesktopErrorPreview(text, fallback) {
  const raw = String(text || fallback || '')
    .replace(/\r/g, '')
    .split('\n')
    .map((line) => line.trim())
    .find(Boolean);

  if (!raw) return '';
  if (raw.length <= 100) return raw;
  return `${raw.slice(0, 97).trimEnd()}...`;
}

function buildSummaryDiagnostics(result, skipped) {
  if (skipped || result?.error === 'disabled') {
    return { attempted: false, used: false, skipped: true, reason: skipped ? 'skipSummary' : 'disabled' };
  }
  if (result && result.ok && result.summary) {
    const diagnostics = { attempted: true, used: true };
    if (result.status) diagnostics.status = result.status;
    return diagnostics;
  }
  const diagnostics = { attempted: true, used: false };
  if (result && result.error) diagnostics.error = String(result.error);
  if (result && result.status) diagnostics.status = result.status;
  return diagnostics;
}

function shouldSkipByNotificationMode({ sourceName, fromHook, notificationMode }) {
  const mode = notificationMode === 'hooks' ? 'hooks' : 'watch';
  const hookCapable = sourceName === 'claude' || sourceName === 'codex' || sourceName === 'gemini';

  // Watch-only mode means log polling for Claude/Codex/Gemini: suppress their
  // installed hooks so the mode option keeps a distinct engine meaning.
  // Hybrid ("hooks") mode allows both paths; content-based dedupe later
  // collapses same-completion duplicates, and watch remains a real fallback
  // when hooks are missing or do not fire. Direct CLI notify/stop/run never
  // set fromHook, so they stay available in either mode.
  if (mode === 'watch' && fromHook && hookCapable) {
    return {
      skipped: true,
      reason: `notificationMode is watch; hook-originated notification skipped for ${sourceName}`,
      results: [],
    };
  }

  return null;
}

function isOrcaDecision(text) {
  const tail = text.replace(/```[\s\S]*?```/g, '').trim().slice(-1200);
  return tail.split(/[。！？，,：:\n]|\.\s+/).some(part => {
    const line = part.trim().replace(/^(?:[-*] )?(?:\*\*)?/, '');
    return /^(?:请(?:你|您)?|(?:需要|等待)(?:你|您|用户)的?)(?:手动)?(?:确认|选择|回复|决定|批准|授权|拍板|提供|补充|介入)/.test(line)
      || /^(?:你|您)(?:希望|想)?选哪/.test(line)
      || /^(?:please (?:choose|confirm|reply|approve|authorize|provide)|user (?:input|approval|intervention) required|which (?:option|approach) (?:do|would) you|should I (?:proceed|continue))\b/i.test(line);
  }) || /(?:^|[。！？，,：:\n])\s*(?:是否|要不要)(?:继续|允许|同意|批准|授权|执行|发布|部署|覆盖)[^。\n]*[？?]/.test(tail);
}

async function sendNotifications({ source, taskInfo, durationMs, cwd, projectNameOverride, force, summaryContext, outputContent, skipSummary, notifyKind, fromHook, nativeSessionId, nativeTurnId, nativeStartedAt, orcaTurnId, orcaProvider, orcaAnswered, isOrca, orcaInternal, dedupeKey, skipDedupe }) {
  const config = loadConfig();
  const resolvedOutput = String(outputContent || summaryContext?.assistantMessage || '');
  const watcher = source !== 'orca' && nativeSessionId && require('./orca-watch');
  const managed = watcher && watcher.managedSession(source, nativeSessionId);
  let orcaCodex = false;
  if (source === 'codex' && nativeSessionId && nativeTurnId && (!notifyKind || notifyKind === 'complete')) {
    const turn = await watcher.findOrcaCodexTurn(nativeSessionId, nativeTurnId);
    if (turn?.origin === 'background') return { skipped: true, reason: 'Orca background run', results: [] };
    // The live session can change before Orca polls. A confirmed turn shares its claim with the native paths.
    const mainComplete = turn?.origin === 'user' && turn.outcome === 'success' && Number.isFinite(turn.completedAt);
    const internal = turn?.origin === 'worker' || turn?.origin === 'mail';
    orcaCodex = managed
      ? mainComplete && Boolean(resolvedOutput.trim()) && !isOrcaDecision(resolvedOutput)
      : mainComplete || internal;
    if (orcaCodex) {
      orcaProvider = 'codex';
      orcaInternal = internal;
      taskInfo = 'Orca 完成';
      if (Number.isFinite(turn.durationMs)) durationMs = turn.durationMs;
      summaryContext = { assistantMessage: resolvedOutput };
    }
  }
  let orcaProviderTurn = false;
  const timedHook = fromHook && (source === 'grok' || source === 'antigravity') && Number.isFinite(nativeStartedAt);
  if (source !== 'codex' && ['grok', 'claude', 'gemini', 'antigravity'].includes(source)
    && nativeSessionId && (nativeTurnId || timedHook) && (!notifyKind || notifyKind === 'complete')) {
    const turn = await watcher.findOrcaProviderTurn(source, nativeSessionId, nativeTurnId, nativeStartedAt);
    if (turn?.origin === 'background') return { skipped: true, reason: 'Orca background run', results: [] };
    // Older journals may identify the turn but not its sender. Share the claim without assuming a role.
    orcaTurnId = turn?.providerTurn;
    const internal = turn?.origin === 'worker' || turn?.origin === 'mail';
    const mainComplete = turn?.origin === 'user' && turn.outcome === 'success' && Number.isFinite(turn.completedAt);
    const finishing = timedHook && turn?.origin === 'user' && turn.completedAt == null && !turn.outcome;
    orcaProviderTurn = Boolean(turn && (internal || mainComplete || finishing));
    if (orcaProviderTurn) {
      orcaProvider = source;
      orcaInternal = internal;
      taskInfo = 'Orca 完成';
      if (Number.isFinite(turn.durationMs)) durationMs = turn.durationMs;
      summaryContext = { assistantMessage: resolvedOutput };
    }
  }
  if (!orcaProviderTurn && fromHook && source === 'grok' && (!notifyKind || notifyKind === 'complete')
    && nativeSessionId && await watcher.isOrcaNestedGrok(nativeSessionId)) {
    orcaProviderTurn = true;
    orcaProvider = source;
    orcaInternal = true;
    taskInfo = 'Orca 完成';
    summaryContext = { assistantMessage: resolvedOutput };
  }
  if (managed && !orcaCodex) {
    if (source === 'codex' && notifyKind === 'confirm') {
      watcher.recordPrompt(nativeSessionId, summaryContext?.assistantMessage || taskInfo);
    }
    return { skipped: true, reason: 'Managed by Orca Watch', results: [] };
  }
  const nestedAntigravity = fromHook && source === 'antigravity' && orcaInternal;
  if (nestedAntigravity) orcaProvider = source;
  const sourceName = nestedAntigravity || orcaCodex || orcaProviderTurn ? 'orca' : source || 'claude';
  const sourceConfig = config.sources[sourceName] || config.sources.claude;
  const orca = sourceName === 'orca';
  const orcaSession = orca || (sourceName === 'codex' && isOrca);
  const workerFailure = orcaSession && orcaInternal && notifyKind === 'error';
  if (orcaSession && (orca ? sourceConfig : config.sources.orca)?.orcaInput !== false
    && (!notifyKind || notifyKind === 'complete' || workerFailure) && isOrcaDecision(resolvedOutput)) {
    if (orcaAnswered) return { skipped: true, reason: 'Orca already waiting', results: [] };
    notifyKind = 'confirm';
    taskInfo = '等待你回复';
    skipSummary = true;
    force = true;
  }
  const kind = notifyKind === 'confirm' ? 'confirm' : notifyKind === 'error' ? 'error' : 'complete';

  if (workerFailure && kind === 'error') {
    return { skipped: true, reason: 'Orca worker failure', results: [] };
  }

  if (!sourceConfig || !sourceConfig.enabled) {
    return { skipped: true, reason: `source ${sourceName} disabled`, results: [] };
  }

  // Hybrid ("hooks") allows hooks/plugins with watch as a fallback.
  // Watch-only suppresses Claude/Codex/Gemini hooks so the two modes
  // stay distinct. Cross-path duplicates still rely on content-based dedupe.
  const notificationMode = (config.ui && config.ui.notificationMode) || 'hooks';
  const modeSkip = shouldSkipByNotificationMode({
    sourceName: orcaCodex ? 'codex' : sourceName,
    fromHook: Boolean(fromHook),
    notificationMode
  });
  if (modeSkip) return modeSkip;

  const { should, reason } = shouldNotifyByDuration({
    minDurationMinutes: sourceConfig.minDurationMinutes,
    durationMs,
    force: Boolean(force)
  });

  if (!should) {
    return { skipped: true, reason, results: [] };
  }

  if (orca && ((kind === 'confirm' && sourceConfig.orcaInput === false) || (kind === 'error' && sourceConfig.orcaFailure === false))) {
    return { skipped: true, reason: 'Orca alert disabled', results: [] };
  }
  if ((orca || sourceName === 'codex') && kind === 'complete' && orcaInternal && (config.sources.orca || sourceConfig).orcaMainOnly !== false) {
    return { skipped: true, reason: 'Orca internal turn', results: [] };
  }
  if ((orca || sourceName === 'codex') && kind === 'complete' && resolvedOutput.trim() === 'NO_REPLY') {
    return { skipped: true, reason: 'Codex silent completion (NO_REPLY)', results: [] };
  }

  const cwdToUse = cwd || process.cwd();
  const projectName = projectNameOverride || getProjectName(cwdToUse);
  const sourceLabel = orca && orcaProvider ? 'Orca · ' + getSourceLabel(orcaProvider) : getSourceLabel(sourceName);
  const explicitDedupeKey = String(dedupeKey || '').trim();
  const dedupeText = String(explicitDedupeKey || resolvedOutput || taskInfo || '').trim();

  // Explicit keys must ignore cwd, which can differ between hooks and Watch.
  const dedupeCwd = explicitDedupeKey ? '' : cwdToUse;
  let notificationClaim = null;
  let notificationAttemptToken;
  if (!skipDedupe && dedupeText) {
    let duplicated;
    const provider = orca ? orcaProvider : source;
    if (orcaTurnId && nativeSessionId && (provider === 'grok' || provider === 'antigravity')) {
      const acquireClaim = SOURCE_NOTIFICATION_CLAIMS.get(provider);
      const key = JSON.stringify(['orca', nativeSessionId, orcaTurnId]);
      notificationClaim = await acquireClaim(key, { dedupeMs: NOTIFICATION_DEDUPE_MS });
      duplicated = !notificationClaim;
    } else if ((sourceName === 'codex' || (orca && orcaProvider === 'codex')) && explicitDedupeKey.startsWith('codex-complete:')) {
      notificationClaim = await acquireCodexNotificationClaim(explicitDedupeKey, { dedupeMs: NOTIFICATION_DEDUPE_MS });
      duplicated = !notificationClaim;
    } else if (SOURCE_NOTIFICATION_CLAIMS.has(source)) {
      // Keep the native hook's atomic claim even when Orca owns the delivery.
      const fingerprint = makeNotificationFingerprint({ source, cwd: dedupeCwd, text: dedupeText });
      const acquireClaim = SOURCE_NOTIFICATION_CLAIMS.get(source);
      notificationClaim = await acquireClaim(fingerprint, { dedupeMs: NOTIFICATION_DEDUPE_MS });
      duplicated = !notificationClaim;
    } else {
      if (sourceName === 'codex' || orca) notificationAttemptToken = randomBytes(16).toString('hex');
      duplicated = checkAndRememberNotification({
        source: sourceName,
        cwd: dedupeCwd,
        text: dedupeText,
        dedupeMs: NOTIFICATION_DEDUPE_MS,
        attemptToken: notificationAttemptToken,
      });
    }
    if (duplicated) {
      return {
        skipped: true,
        reason: `duplicate notification suppressed for ${sourceName}`,
        results: [],
      };
    }
  }

  let notificationSucceeded = false;
  try {
    const durationText = formatDurationMs(durationMs);
    const timestamp = new Date().toLocaleString('zh-CN', { hour12: false, timeZone: 'Asia/Shanghai' });
    const statusLine = kind === 'error' ? 'Failed at' : kind === 'confirm' ? 'Alert at' : 'Completed at';
    const lines = [
      `${statusLine}: ${timestamp}`,
      durationText ? `Duration: ${durationText}` : null,
      `Source: ${sourceLabel}`
    ].filter(Boolean);
    const contentText = lines.join('\n');
    const tasks = [];
    const results = [];

    // Start summary generation immediately (don't await yet)
    const summaryPromise = skipSummary
      ? Promise.resolve(null)
      : summarizeTaskDetailed({ config, taskInfo, contentText, summaryContext })
        .catch((error) => ({
          ok: false,
          error: error && error.message ? error.message : String(error)
        }));

    // Add desktop notification task immediately (uses original taskInfo, doesn't need summary)
    if (isChannelEnabled(config, 'desktop', sourceName)) {
      const focusEnabled = Boolean(config?.ui?.autoFocusOnNotify);
      const focusTargetKey = String(config?.ui?.focusTarget || 'auto');
      const lang = String(config?.ui?.language || 'zh-CN');
      const targetLabel = focusTargetKey === 'vscode'
        ? 'VSCode'
        : focusTargetKey === 'terminal'
          ? (lang === 'en' ? 'terminal' : '命令行')
          : (lang === 'en' ? 'workspace' : '工作界面');
      const notifyLabel = kind === 'confirm'
        ? (lang === 'en' ? 'Confirmation needed' : '确认提醒')
        : kind === 'error'
          ? (lang === 'en' ? 'Task failed' : '任务失败')
        : (lang === 'en' ? 'Task completed' : '任务完成');
      const clickHint = focusEnabled
        ? (lang === 'en' ? `Return to ${targetLabel}` : `点击返回${targetLabel}`)
        : '';
      const desktopTitle = kind === 'confirm'
        ? notifyLabel
        : kind === 'error'
          ? String(taskInfo || notifyLabel)
        : String(taskInfo || notifyLabel);
      const desktopMessage = kind === 'confirm'
        ? (lang === 'en' ? 'Please confirm in the workspace' : '请确认任务结果')
        : kind === 'error'
          ? buildDesktopErrorPreview(
              resolvedOutput,
              lang === 'en' ? 'See Claude output for details' : '请查看 Claude 输出详情',
            )
        : (durationText ? (lang === 'en' ? `Duration: ${durationText}` : `耗时：${durationText}`) : '');
      tasks.push(
        notifyDesktopBalloon({
          title: desktopTitle,
          message: desktopMessage,
          timeoutMs: config.channels.desktop.balloonMs,
          clickHint,
          kind,
          projectName,
          onClick: focusEnabled
            ? () => focusTarget(config, { cwd: cwdToUse, source: sourceName, ppid: process.ppid })
            : null
        }).then((r) => ({ channel: 'desktop', ...r }))
      );
    }

    // Add sound notification task (doesn't need summary)
    if (isChannelEnabled(config, 'sound', sourceName)) {
      tasks.push(
        notifySound({ config, title: taskInfo }).then((r) => ({ channel: 'sound', ...r }))
      );
    }

    // Now wait for summary to complete before adding notifications that need it
    const summaryResult = await summaryPromise;
    const summary = summaryResult && summaryResult.ok && summaryResult.summary ? summaryResult.summary : '';
    const summaryUsed = Boolean(summary);
    const summaryDiagnostics = buildSummaryDiagnostics(summaryResult, Boolean(skipSummary));
    const effectiveTaskInfo = summary || taskInfo;

    const titleTaskInfo = effectiveTaskInfo;
    const title = buildTitle({
      projectName,
      taskInfo: titleTaskInfo,
      sourceLabel,
      includeSourcePrefixInTitle: true
    });

    if (isChannelEnabled(config, 'telegram', sourceName)) {
      tasks.push(
        notifyTelegram({ config, title, contentText, summaryText: summary, outputContent: resolvedOutput, taskInfo })
          .then((r) => ({ channel: 'telegram', ...r }))
      );
    }

    if (isChannelEnabled(config, 'webhook', sourceName)) {
      tasks.push(
        notifyWebhook({
          config,
          kind,
          title,
          contentText,
          projectName,
          timestamp,
          durationText,
          sourceName,
          sourceLabel,
          taskInfo: effectiveTaskInfo,
          outputContent: resolvedOutput,
          summaryUsed,
          summaryDiagnostics
        })
          .then((r) => ({ channel: 'webhook', ...r }))
      );
    }

    if (isChannelEnabled(config, 'email', sourceName)) {
      tasks.push(
        notifyEmail({ config, title, contentText })
          .then((r) => ({ channel: 'email', ...r }))
      );
    }

    if (isChannelEnabled(config, 'gotify', sourceName)) {
      tasks.push(
        notifyGotify({
          config,
          kind,
          projectName,
          sourceLabel,
          taskInfo: effectiveTaskInfo,
          contentText,
          language: config?.ui?.language,
        })
          .then((r) => ({ channel: 'gotify', ...r }))
      );
    }

    if (tasks.length === 0) {
      if (process.platform !== 'win32') {
        const unsupported = [];
        if (config.channels.sound && config.channels.sound.enabled && sourceConfig.channels.sound) unsupported.push('sound');
        if (config.channels.desktop && config.channels.desktop.enabled && sourceConfig.channels.desktop) unsupported.push('desktop');
        if (unsupported.length) {
          return { skipped: true, reason: `Unsupported on this platform: ${unsupported.join('/')}`, results: [] };
        }
      }
      return { skipped: true, reason: 'No notification channels enabled', results: [] };
    }

    const settled = await Promise.allSettled(tasks);
    for (const item of settled) {
      if (item.status === 'fulfilled') results.push(item.value);
      else results.push({ channel: 'unknown', ok: false, error: item.reason ? String(item.reason) : 'unknown error' });
    }

    notificationSucceeded = results.some((result) => result.ok === true);
    return { skipped: false, reason: null, results, summary: summaryDiagnostics, ...(orca && { notifyKind: kind }) };
  } finally {
    if (notificationClaim) notificationClaim.complete(notificationSucceeded);
    if (!notificationSucceeded && notificationAttemptToken) {
      forgetNotification({
        source: sourceName,
        cwd: dedupeCwd,
        text: dedupeText,
        attemptToken: notificationAttemptToken,
      });
    }
  }
}

module.exports = {
  sendNotifications,
  shouldNotifyByDuration,
  shouldSkipByNotificationMode
};
