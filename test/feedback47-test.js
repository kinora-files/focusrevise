// 1.47.0 feedback: new AQA Business course, daily cards reset, multiple choice on topic and hard enough.
const assert = require('assert');
const L = require('../renderer/logic'), T = require('../renderer/topiclist');
const biz = { subject: 'Business', level: 'alevel', board: 'AQA' };

// Daily cards: a reset brings different cards, and the same ones only when there are no others.
const cards = Array.from({ length: 30 }, (_, i) => ({ id: 'c' + i, front: 'f', back: 'b', box: 1, hist: [i] }));
const first = L.dailyPlan(null, cards).ids, next = L.dailyPlan(null, cards, L.today(), first).ids;
assert.strictEqual(first.length, L.DAILY); assert.strictEqual(next.length, L.DAILY);
assert(!next.some(id => first.includes(id)), 'a reset gives other cards');
const few = cards.slice(0, 6), one = L.dailyPlan(null, few).ids;
assert.strictEqual(L.dailyPlan(null, few, L.today(), one).ids.length, 6, 'a small folder still gets its cards');

// On topic: the question's own label counts, not a word somewhere in its text.
const q = (topic, question) => ({ subject: 'Business', level: 'alevel', topic, question, options: ['a', 'b', 'c', 'd'], answer: 0 });
assert(L.onTopic(q('Pricing methods', 'What is skimming?'), 'pricing'));
assert(!L.onTopic(q('Break-even analysis', 'The price is £5. What is the break-even output?'), 'price'));
assert(L.onTopic(q('Break-even analysis', 'x'), ''), 'no topic typed: anything');

// Multiple choice: how hard is part of the request.
const ask = d => JSON.stringify(L.PROMPTS.mcq('Pricing methods', 'Business', 'alevel', 'AQA', 5, '', d));
assert(/never 1/.test(ask('mixed'))); assert(/4 to 5 stars/.test(ask('harder'))); assert(/1 to 2 stars/.test(ask('easier')));

// New Business course: its rules are only used for AQA, and a shared case is copied to each question.
T.newBusiness = true;
assert(L.newBusiness(biz)); assert(!L.newBusiness({ ...biz, board: 'Edexcel' }));
const prompt = JSON.stringify(L.PROMPTS.practice('Pricing methods', 'Business', 'alevel', 'AQA', 3, 9, 'mixed', '', []));
assert(/CASE STUDY/.test(prompt));
T.newBusiness = false;
const text = 'Hill Ltd makes mowers in Warwick.\\n\\nIt has 140 staff. ' + 'It sells to shops across the region. '.repeat(10) + 'Table 1: Accounts. Item | 2025 | 2024. Revenue | 5 | 4.';
const [a, b] = L.shareCase([{ question: 'one', case_study: text }, { question: 'two', case_study: 'SAME' }]);
assert.strictEqual(a.case_study, b.case_study); assert(!a.case_study.includes('\\n'), 'no backslash-n on the page');
assert(/\nItem \| 2025 \| 2024\nRevenue/.test(a.case_study), 'table rows get their own lines');

// AI: when every Google model is silent, the next company is asked soon, not after minutes.
(async () => {
  const ai = require('../ai.js'), real = global.fetch, was = { ...ai.retry }, seen = [], sse = 'data: {"choices":[{"delta":{"content":"hello"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n';
  const hang = o => new Promise((_, no) => o.signal.addEventListener('abort', () => no(Object.assign(new Error('x'), { name: 'AbortError' }))));
  const tries = [{ provider: 'gemini', key: 'a', model: '' }, { provider: 'groq', key: 'b', model: '' }];
  Object.assign(ai.retry, { ms: 1, hedge: 20, silent: 120, timeout: 60000, slowUntil: 0 });
  try {
    global.fetch = async (url, o) => { seen.push(JSON.parse(o.body).model); return /google/.test(url) ? hang(o) : new Response(sse, { headers: { 'content-type': 'text/event-stream' } }); };
    const t0 = Date.now(), r = await ai.chatWithBackups(tries, [{ role: 'user', content: 'hi' }], { onToken() {} });
    assert(r.ok && r.by === 'groq' && r.data === 'hello', 'all silent: the other company answers'); assert(Date.now() - t0 < 1500);
    assert.strictEqual(seen.length, 4, 'three Google models, then one other');
    // The main model is overloaded: a spare answers, and is asked first next time.
    seen.length = 0; ai.retry.slowUntil = 0;
    global.fetch = async (url, o) => { const m = JSON.parse(o.body).model; seen.push(m); return m === 'gemini-flash-latest' ? new Response('{}', { status: 503 }) : new Response(sse, { headers: { 'content-type': 'text/event-stream' } }); };
    await ai.chatWithBackups(tries, [{ role: 'user', content: 'hi' }], { onToken() {} }); await ai.chatWithBackups(tries, [{ role: 'user', content: 'hi' }], { onToken() {} });
    assert.strictEqual(seen.filter(m => m === 'gemini-flash-latest').length, 1, 'an overloaded model is not asked again at once');
    // The quick model breaks off half way while the others hang: it is asked again, and only a whole answer is used.
    let n = 0; ai.retry.slowUntil = 0; Object.assign(ai.retry, { silent: 1000 });
    global.fetch = async (url, o) => (!/lite/.test(JSON.parse(o.body).model) ? hang(o) : new Response(++n < 3 ? 'data: {"choices":[{"delta":{"content":"hel"}}]}\n\n[{"error":{"code":503}}]' : sse, { headers: { 'content-type': 'text/event-stream' } }));
    const cut = await ai.chatWithBackups(tries, [{ role: 'user', content: 'hi' }], { onToken() {} });
    assert(cut.ok && cut.by === 'gemini' && cut.data === 'hello' && n === 3, 'a reply cut off half way is asked for again');
  } finally { global.fetch = real; Object.assign(ai.retry, was); }
  console.log('feedback47: ok');
})().catch(e => { console.error(e); process.exit(1); });
