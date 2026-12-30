const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const https = require('node:https');
const test = require('node:test');

test('Only a rejected Feishu table card falls back to a post on that webhook', async (t) => {
  const { notifyWebhook } = require('../src/notifiers/webhook');
  const sent = [];
  const table = '| A | B |\n|---|---|\n| 1 | 2 |';
  const body = Array(9).fill(table).join('\n\n') + '\n![preview](/local/private.png)';
  const request = {
    config: { channels: { webhook: {
      urls: ['https://open.feishu.cn/limited', 'https://open.feishu.cn/other'],
      urlsEnv: 'TEST_EMPTY_URLS', useFeishuCard: true, useFeishuCardEnv: 'TEST_CARD_MODE',
      includeOutputWhenSummaryEnv: 'TEST_OUTPUT_MODE',
    } } },
    sourceLabel: 'Codex', title: '[Codex] sample', projectName: 'sample', taskInfo: '完成',
    outputContent: body, contentText: 'Source: Codex',
  };
  let reject = { code: 230099, msg: 'ErrCode: 11310; ErrMsg: card table number over limit' };
  let status = 200;
  let postCode = 0;
  t.mock.method(https, 'request', (options, callback) => {
    const req = new EventEmitter();
    let data = '';
    req.write = chunk => { data += chunk; };
    req.setTimeout = () => {};
    req.end = () => {
      const payload = JSON.parse(data);
      sent.push([options.path, payload]);
      const limited = options.path === '/limited' && payload.msg_type === 'interactive';
      const res = new EventEmitter();
      res.statusCode = limited ? status : 200;
      callback(res);
      res.emit('data', JSON.stringify(limited ? reject : { code: payload.msg_type === 'post' ? postCode : 0 }));
      res.emit('end');
    };
    return req;
  });
  const result = await notifyWebhook(request);
  assert.equal(result.ok, true);
  assert.deepEqual(sent.map(([url, p]) => [url, p.msg_type]), [
    ['/limited', 'interactive'], ['/limited', 'post'], ['/other', 'interactive'],
  ]);
  assert.deepEqual(result.results.map(r => r.format), ['feishu_post', 'feishu_card']);
  assert.deepEqual(sent[0][1], sent[2][1]);
  const post = sent[1][1].content.post.zh_cn;
  assert.equal(post.title, request.title);
  assert.ok(post.content[0][0].text.includes(table));
  assert.doesNotMatch(post.content[0][0].text, /private\.png/);

  sent.length = 0;
  status = 400;
  reject = { code: 11310 };
  const summary = await notifyWebhook({ ...request, taskInfo: 'summary only', summaryUsed: true });
  assert.equal(summary.ok, true);
  assert.match(JSON.stringify(sent[1][1]), /summary only/);
  assert.doesNotMatch(JSON.stringify(sent[1][1]), /private\.png|\| A \|/);

  sent.length = 0;
  status = 200;
  postCode = 42;
  assert.equal((await notifyWebhook(request)).ok, false);
  assert.equal(sent.length, 3);
  sent.length = 0;
  reject = { code: 230099, msg: 'other error' };
  assert.equal((await notifyWebhook(request)).ok, false);
  assert.equal(sent.length, 2);
});

test('Feishu interactive cards preserve output and use the source’s logo', async (t) => {
  const originalRequest = https.request;
  const envNames = [
    'WEBHOOK_USE_FEISHU_CARD', 'WEBHOOK_FORMAT', 'WEBHOOK_INCLUDE_OUTPUT_WHEN_SUMMARY', 'WEBHOOK_URLS',
    'ZCODE_WEBHOOK_URLS', 'DEEPSEEK_WEBHOOK_URLS', 'GROK_WEBHOOK_URLS', 'ANTIGRAVITY_WEBHOOK_URLS',
    'FEISHU_ANTIGRAVITY_LOGO_KEY', 'FEISHU_GROK_LOGO_KEY',
  ];
  const previousEnv = Object.fromEntries(envNames.map((key) => [key, process.env[key]]));
  let postedPayload = null;

  t.after(() => {
    https.request = originalRequest;
    for (const [key, value] of Object.entries(previousEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  for (const key of envNames) delete process.env[key];

  https.request = (_options, callback) => {
    let body = '';
    const req = new EventEmitter();
    req.write = (chunk) => {
      body += chunk.toString();
    };
    req.end = () => {
      postedPayload = JSON.parse(body);
      const res = new EventEmitter();
      res.statusCode = 200;
      callback(res);
      res.emit('data', Buffer.from(JSON.stringify({ code: 0, msg: 'success' })));
      res.emit('end');
    };
    req.setTimeout = () => {};
    req.destroy = () => {};
    return req;
  };

  delete require.cache[require.resolve('../src/notifiers/webhook')];
  const { notifyWebhook } = require('../src/notifiers/webhook');
  await notifyWebhook({
    config: { channels: { webhook: { urls: ['https://open.feishu.cn/open-apis/bot/v2/hook/test'], useFeishuCard: true } } },
    kind: 'confirm', sourceLabel: 'Codex', outputContent: '请选择 A 或 B', taskInfo: '确认提醒',
  });
  assert.equal(postedPayload.card.header.title.content, 'Codex 等待你回复');
  assert.match(JSON.stringify(postedPayload.card), /请选择 A 或 B/);
  assert.doesNotMatch(JSON.stringify(postedPayload.card), /完成时间|耗时/);


  const result = await notifyWebhook({
    config: {
      channels: {
        webhook: {
          urls: ['https://open.feishu.cn/open-apis/bot/v2/hook/test'],
          useFeishuCard: true,
        },
      },
    },
    title: '[Codex] app: Codex 完成',
    contentText: 'Completed at: 2026/6/2 10:00:00\nSource: Codex',
    projectName: 'app',
    timestamp: '2026/6/2 10:00:00',
    durationText: '1s',
    sourceLabel: 'Codex',
    taskInfo: 'Codex 完成',
    outputContent: 'Codex final answer for Feishu card',
    summaryUsed: false,
});

  assert.equal(result.ok, true);
  assert.equal(postedPayload.msg_type, 'interactive');
  const cardText = JSON.stringify(postedPayload.card);
  assert.match(cardText, /AI提醒 原文/);
  assert.match(cardText, /Codex final answer for Feishu card/);
  assert.equal(postedPayload.card.header.icon.img_key, 'img_v3_02u8_e7160911-b3b6-49fe-98b6-4fcf92f857fg');
  const zcodeResult = await notifyWebhook({
    config: { channels: { webhook: { urls: ['https://open.feishu.cn/open-apis/bot/v2/hook/test'], useFeishuCard: true } } },
    sourceName: 'zcode', sourceLabel: 'ZCode', title: 'ZCode 完成', taskInfo: 'ZCode 完成',
    projectName: 'app', summaryUsed: false,
  });
  assert.equal(zcodeResult.ok, true);
  assert.equal(postedPayload.card.header.icon.img_key, 'img_v3_0215i_61c21733-9f18-4807-a8ff-72c8f67e5b2g');

  const { getSourceLabel } = require('../src/format');
  const deepseekResult = await notifyWebhook({
    config: { channels: { webhook: { urls: ['https://open.feishu.cn/open-apis/bot/v2/hook/test'], useFeishuCard: true } } },
    sourceName: 'deepseek', sourceLabel: getSourceLabel('deepseek'), title: 'DeepSeek Harness 完成',
    taskInfo: 'DeepSeek Harness 完成', projectName: 'app', outputContent: 'DeepSeek final answer', summaryUsed: false,
  });
  assert.equal(deepseekResult.ok, true);
  assert.equal(postedPayload.msg_type, 'interactive');
  assert.deepEqual(postedPayload.card.header.icon, {
    tag: 'custom_icon', img_key: 'img_v3_0217k_08a616d9-b683-41cf-ab9e-1ba8ac77de1g',
  });
  assert.match(JSON.stringify(postedPayload.card), /DeepSeek final answer/);

  const sources = [
    { source: 'antigravity', env: 'FEISHU_ANTIGRAVITY_LOGO_KEY' },
    { source: 'grok', env: 'FEISHU_GROK_LOGO_KEY' },
  ];
  const sendSourceCard = async (source, outputContent) => {
    const sourceLabel = getSourceLabel(source);
    const result = await notifyWebhook({
      config: { channels: { webhook: { urls: ['https://open.feishu.cn/open-apis/bot/v2/hook/test'], useFeishuCard: true } } },
      sourceName: source, sourceLabel, taskInfo: `${sourceLabel} 完成`,
      timestamp: '2026/11/28 15:20:05', durationText: '31s', outputContent, summaryUsed: false,
    });
    assert.equal(result.ok, true);
    return postedPayload.card;
  };

  const defaultKeys = new Map();
  for (const { source } of sources) {
    const card = await sendSourceCard(source, '');
    assert.equal(card.header.icon.tag, 'custom_icon');
    assert.match(card.header.icon.img_key, /^img_[\w-]+$/);
    defaultKeys.set(source, card.header.icon.img_key);
    assert.match(card.header.title.content, new RegExp(getSourceLabel(source)));
    const body = JSON.stringify(card.body);
    assert.match(body, /31s/);
    assert.match(body, /AI提醒/);
    assert.doesNotMatch(body, /原文|Antigravity 完成|Grok CLI 完成/);
    if (source === 'antigravity') assert.match(body, /未能读取本轮回复正文/);
    else assert.doesNotMatch(body, /未能读取本轮回复正文/);
  }
  assert.notEqual(defaultKeys.get('antigravity'), defaultKeys.get('grok'));
  process.env.FEISHU_GROK_LOGO_KEY = 'https://example.test/grok.svg';
  assert.equal((await sendSourceCard('grok', '')).header.icon.img_key, defaultKeys.get('grok'));

  for (const { source, env } of sources) process.env[env] = `img_v3_fixture_${source}`;
  for (const { source, env } of sources) {
    const reply = `${getSourceLabel(source)} final answer`;
    const card = await sendSourceCard(source, reply);
    assert.deepEqual(card.header.icon, { tag: 'custom_icon', img_key: process.env[env] });
    assert.match(JSON.stringify(card.body), /原文/);
    assert.ok(JSON.stringify(card.body).includes(reply));
  }
});

test('Feishu card hides original output by default when summary is present', async (t) => {
  const originalRequest = https.request;
  const previousEnv = {
    WEBHOOK_USE_FEISHU_CARD: process.env.WEBHOOK_USE_FEISHU_CARD,
    WEBHOOK_FORMAT: process.env.WEBHOOK_FORMAT,
    WEBHOOK_INCLUDE_OUTPUT_WHEN_SUMMARY: process.env.WEBHOOK_INCLUDE_OUTPUT_WHEN_SUMMARY,
  };
  let postedPayload = null;

  t.after(() => {
    https.request = originalRequest;
    for (const [key, value] of Object.entries(previousEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  delete process.env.WEBHOOK_USE_FEISHU_CARD;
  delete process.env.WEBHOOK_FORMAT;
  delete process.env.WEBHOOK_INCLUDE_OUTPUT_WHEN_SUMMARY;

  https.request = (_options, callback) => {
    let body = '';
    const req = new EventEmitter();
    req.write = (chunk) => {
      body += chunk.toString();
    };
    req.end = () => {
      postedPayload = JSON.parse(body);
      const res = new EventEmitter();
      res.statusCode = 200;
      callback(res);
      res.emit('data', Buffer.from(JSON.stringify({ code: 0, msg: 'success' })));
      res.emit('end');
    };
    req.setTimeout = () => {};
    req.destroy = () => {};
    return req;
  };

  delete require.cache[require.resolve('../src/notifiers/webhook')];
  const { notifyWebhook } = require('../src/notifiers/webhook');

  const result = await notifyWebhook({
    config: {
      channels: {
        webhook: {
          urls: ['https://open.feishu.cn/open-apis/bot/v2/hook/test'],
          useFeishuCard: true,
        },
      },
    },
    title: '[Codex] app: brief summary',
    contentText: 'Completed at: 2026/6/2 10:00:00\nSource: Codex',
    projectName: 'app',
    timestamp: '2026/6/2 10:00:00',
    durationText: '1s',
    sourceLabel: 'Codex',
    taskInfo: 'brief summary',
    outputContent: 'Full Codex answer should not be visible by default',
    summaryUsed: true,
  });

  const cardText = JSON.stringify(postedPayload.card);
  assert.equal(result.ok, true);
  assert.match(cardText, /brief summary/);
  assert.match(cardText, /AI提醒 AI摘要/);
  assert.doesNotMatch(cardText, /Full Codex answer should not be visible by default/);
});

test('Feishu card can include original output when summary output is enabled', async (t) => {
  const originalRequest = https.request;
  const previousEnv = {
    WEBHOOK_USE_FEISHU_CARD: process.env.WEBHOOK_USE_FEISHU_CARD,
    WEBHOOK_FORMAT: process.env.WEBHOOK_FORMAT,
    WEBHOOK_INCLUDE_OUTPUT_WHEN_SUMMARY: process.env.WEBHOOK_INCLUDE_OUTPUT_WHEN_SUMMARY,
  };
  let postedPayload = null;

  t.after(() => {
    https.request = originalRequest;
    for (const [key, value] of Object.entries(previousEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  delete process.env.WEBHOOK_USE_FEISHU_CARD;
  delete process.env.WEBHOOK_FORMAT;
  delete process.env.WEBHOOK_INCLUDE_OUTPUT_WHEN_SUMMARY;

  https.request = (_options, callback) => {
    let body = '';
    const req = new EventEmitter();
    req.write = (chunk) => {
      body += chunk.toString();
    };
    req.end = () => {
      postedPayload = JSON.parse(body);
      const res = new EventEmitter();
      res.statusCode = 200;
      callback(res);
      res.emit('data', Buffer.from(JSON.stringify({ code: 0, msg: 'success' })));
      res.emit('end');
    };
    req.setTimeout = () => {};
    req.destroy = () => {};
    return req;
  };

  delete require.cache[require.resolve('../src/notifiers/webhook')];
  const { notifyWebhook } = require('../src/notifiers/webhook');

  const result = await notifyWebhook({
    config: {
      channels: {
        webhook: {
          urls: ['https://open.feishu.cn/open-apis/bot/v2/hook/test'],
          useFeishuCard: true,
          includeOutputWhenSummary: true,
        },
      },
    },
    title: '[Codex] app: brief summary',
    contentText: 'Completed at: 2026/6/2 10:00:00\nSource: Codex',
    projectName: 'app',
    timestamp: '2026/6/2 10:00:00',
    durationText: '1s',
    sourceLabel: 'Codex',
    taskInfo: 'brief summary',
    outputContent: 'Full Codex answer should be visible when enabled',
    summaryUsed: true,
  });

  const cardText = JSON.stringify(postedPayload.card);
  assert.equal(result.ok, true);
  assert.match(cardText, /brief summary/);
  assert.match(cardText, /Full Codex answer should be visible when enabled/);
  assert.match(cardText, /\*\*AI提醒 AI摘要\*\*/);
  assert.match(cardText, /"tag":"hr"/);
  assert.match(cardText, /\*\*原文\*\*/);
  assert.doesNotMatch(cardText, /\*\*输出内容\*\*：\\n\\nAI 摘要：brief summary/);
});

test('Feishu card shows summary failure reason before fallback output', async (t) => {
  const originalRequest = https.request;
  const previousEnv = {
    WEBHOOK_USE_FEISHU_CARD: process.env.WEBHOOK_USE_FEISHU_CARD,
    WEBHOOK_FORMAT: process.env.WEBHOOK_FORMAT,
    WEBHOOK_INCLUDE_OUTPUT_WHEN_SUMMARY: process.env.WEBHOOK_INCLUDE_OUTPUT_WHEN_SUMMARY,
  };
  let postedPayload = null;

  t.after(() => {
    https.request = originalRequest;
    for (const [key, value] of Object.entries(previousEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  delete process.env.WEBHOOK_USE_FEISHU_CARD;
  delete process.env.WEBHOOK_FORMAT;
  delete process.env.WEBHOOK_INCLUDE_OUTPUT_WHEN_SUMMARY;

  https.request = (_options, callback) => {
    let body = '';
    const req = new EventEmitter();
    req.write = (chunk) => {
      body += chunk.toString();
    };
    req.end = () => {
      postedPayload = JSON.parse(body);
      const res = new EventEmitter();
      res.statusCode = 200;
      callback(res);
      res.emit('data', Buffer.from(JSON.stringify({ code: 0, msg: 'success' })));
      res.emit('end');
    };
    req.setTimeout = () => {};
    req.destroy = () => {};
    return req;
  };

  delete require.cache[require.resolve('../src/notifiers/webhook')];
  const { notifyWebhook } = require('../src/notifiers/webhook');

  const result = await notifyWebhook({
    config: {
      channels: {
        webhook: {
          urls: ['https://open.feishu.cn/open-apis/bot/v2/hook/test'],
          useFeishuCard: true,
        },
      },
    },
    title: '[Codex] app: original task',
    contentText: 'Completed at: 2026/6/2 10:00:00\nSource: Codex',
    projectName: 'app',
    timestamp: '2026/6/2 10:00:00',
    durationText: '1s',
    sourceLabel: 'Codex',
    taskInfo: 'original task',
    outputContent: 'Fallback output should be visible',
    summaryUsed: false,
    summaryDiagnostics: {
      attempted: true,
      used: false,
      error: 'timeout',
    },
  });

  const cardText = JSON.stringify(postedPayload.card);
  assert.equal(result.ok, true);
  assert.match(cardText, /\*\*AI提醒 AI摘要\*\*：请求超时，已显示原文/);
  assert.match(cardText, /"tag":"hr"/);
  assert.match(cardText, /\*\*原文\*\*/);
  assert.match(cardText, /Fallback output should be visible/);
});

test('Feishu card shows AI reminder original text when summary and output are absent', async (t) => {
  const originalRequest = https.request;
  const previousEnv = {
    WEBHOOK_USE_FEISHU_CARD: process.env.WEBHOOK_USE_FEISHU_CARD,
    WEBHOOK_FORMAT: process.env.WEBHOOK_FORMAT,
    WEBHOOK_INCLUDE_OUTPUT_WHEN_SUMMARY: process.env.WEBHOOK_INCLUDE_OUTPUT_WHEN_SUMMARY,
  };
  let postedPayload = null;

  t.after(() => {
    https.request = originalRequest;
    for (const [key, value] of Object.entries(previousEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  delete process.env.WEBHOOK_USE_FEISHU_CARD;
  delete process.env.WEBHOOK_FORMAT;
  delete process.env.WEBHOOK_INCLUDE_OUTPUT_WHEN_SUMMARY;

  https.request = (_options, callback) => {
    let body = '';
    const req = new EventEmitter();
    req.write = (chunk) => {
      body += chunk.toString();
    };
    req.end = () => {
      postedPayload = JSON.parse(body);
      const res = new EventEmitter();
      res.statusCode = 200;
      callback(res);
      res.emit('data', Buffer.from(JSON.stringify({ code: 0, msg: 'success' })));
      res.emit('end');
    };
    req.setTimeout = () => {};
    req.destroy = () => {};
    return req;
  };

  delete require.cache[require.resolve('../src/notifiers/webhook')];
  const { notifyWebhook } = require('../src/notifiers/webhook');

  const result = await notifyWebhook({
    config: {
      channels: {
        webhook: {
          urls: ['https://open.feishu.cn/open-apis/bot/v2/hook/test'],
          useFeishuCard: true,
        },
      },
    },
    title: '[Codex] app: AI提醒 测试提醒',
    contentText: 'Completed at: 2026/8/4 20:00:00\nSource: Codex',
    projectName: 'app',
    timestamp: '2026/8/4 20:00:00',
    durationText: '1m 0s',
    sourceLabel: 'Codex',
    taskInfo: 'AI提醒 测试提醒',
    outputContent: '',
    summaryUsed: false,
  });

  const cardText = JSON.stringify(postedPayload.card);
  assert.equal(result.ok, true);
  assert.match(cardText, /AI提醒 原文/);
  assert.match(cardText, /测试提醒/);
  assert.equal((cardText.match(/AI提醒/g) || []).length, 1);
});
