// 学習支援エンジンの自動テスト（npm不要）: node --test tests/
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const L = require('../quiz-learning.js');

const ROOT = path.join(__dirname, '..');
const { QUIZ_CONFIG, QUESTION_BANK } = new Function(fs.readFileSync(path.join(ROOT, 'quiz-data.js'), 'utf8') + ';return {QUIZ_CONFIG, QUESTION_BANK};')();
const D = new Function(fs.readFileSync(path.join(ROOT, 'quiz-learning-data.js'), 'utf8') + ';return {meta:QUIZ_LEARNING_META, concepts:CONCEPT_MASTER, services:SERVICE_MASTER};')();
const QID = QUIZ_CONFIG.quizId;
const byId = Object.fromEntries(QUESTION_BANK.map(q => [q.qid, q]));

function memStorage(init) {
  const m = new Map(Object.entries(init || {}));
  return {
    getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k),
    keys: () => [...m.keys()], raw: m,
  };
}
let seq = 0;
// answers: [[qid, ['A']], ...]
function session(answers, opts = {}) {
  seq++;
  const qs = answers.map(([qid]) => ({ ...byId[qid], ...(opts.revision ? { revision: opts.revision } : {}) }));
  const s = L.buildSession({ quizId: QID, sessionId: opts.id || `s${seq}`, mode: opts.mode || 'normal', completedAt: opts.at || new Date(Date.UTC(2026, 10, 1, 0, seq)).toISOString(), questions: qs, answers: answers.map(a => a[1]) });
  if (opts.hint) s.answers.forEach(a => { a.hintUsed = true; });
  return s;
}
const hist = (...sessions) => ({ schemaVersion: 1, quizId: QID, sessions: sessions.map(({ quizId, ...s }) => s) });
const concept = (r, id) => r.concepts.find(c => c.id === id);

test('AT-02 Q001でDを選ぶと誤答。最小権限・エンドポイントポリシーの確認候補', () => {
  const c = L.getLearningContent('Q001', ['D'], D, QUESTION_BANK);
  assert.equal(c.status, 'incorrect');
  assert.deepEqual(c.signals.map(s => s.optionId), ['D']);
  assert.deepEqual(c.concepts.slice(0, 2).map(x => x.id), ['iam.least-privilege', 'vpc.endpoint-policy']);
});

test('AT-03 Q001でCを選ぶと正解。誤答信号なし、必要知識は閲覧可能', () => {
  const c = L.getLearningContent('Q001', ['C'], D, QUESTION_BANK);
  assert.equal(c.status, 'correct');
  assert.equal(c.signals.length, 0);
  assert.deepEqual(c.concepts.map(x => x.id), ['iam.ec2-role', 'iam.least-privilege']);
  const r = L.analyzeHistory(hist(session([['Q001', ['C']]])), QUESTION_BANK, D, { scope: 'all' });
  assert.ok(r.concepts.every(x => x.m === 0));
});

test('AT-04 Q009でA/B/E: Bの誤選択とDの選び忘れを別に記録し、重複概念は1信号に集約', () => {
  const c = L.getLearningContent('Q009', ['A', 'B', 'E'], D, QUESTION_BANK);
  assert.equal(c.status, 'incorrect');
  assert.deepEqual(c.signals.map(s => `${s.kind}:${s.optionId}`), ['wrong:B', 'missed:D']);
  const r = L.analyzeHistory(hist(session([['Q009', ['A', 'B', 'E']]])), QUESTION_BANK, D, { scope: 'all' });
  assert.equal(concept(r, 's3.object-lock-modes').m, 1); // BとDの両方に出るが1件
  assert.equal(concept(r, 'org.scp-scope').m, 1);
});

test('AT-05 Q009でD/A/Eを順不同で選ぶと正解（集合比較）', () => {
  assert.equal(L.judgeAnswer(['E', 'A', 'D'], byId.Q009.correct), 'correct');
  assert.equal(L.getLearningContent('Q009', ['D', 'E', 'A'], D, QUESTION_BANK).signals.length, 0);
});

test('AT-06 未回答は未回答件数に集計し、誤答原因を推定しない', () => {
  const r = L.analyzeHistory(hist(session([['Q001', []], ['Q014', ['D']]])), QUESTION_BANK, D, { scope: 'all' });
  assert.equal(r.counts.unanswered, 1);
  assert.equal(concept(r, 'iam.ec2-role'), undefined);
  assert.equal(r.overall.n, 1);
});

test('AT-07 同一設問に2回誤答しても長期分析では1問', () => {
  const r = L.analyzeHistory(hist(session([['Q064', ['A']]]), session([['Q064', ['A']]])), QUESTION_BANK, D, { scope: 'all' });
  assert.equal(concept(r, 'sqs.visibility-timeout').n, 1);
  assert.equal(concept(r, 'sqs.fifo-dedup').m, 1);
});

test('AT-08 誤答後に正解すると最新の正解を採用。過去の履歴は残る', () => {
  const h = hist(session([['Q064', ['A']]]), session([['Q064', ['C']]]));
  const r = L.analyzeHistory(h, QUESTION_BANK, D, { scope: 'all' });
  assert.equal(concept(r, 'sqs.visibility-timeout').c, 1);
  assert.equal(h.sessions.length, 2);
});

test('AT-09 自力誤答後にヒント付きで正解しても自力分析は誤答を維持', () => {
  const r = L.analyzeHistory(hist(session([['Q064', ['A']]]), session([['Q064', ['C']]], { hint: true })), QUESTION_BANK, D, { scope: 'all' });
  assert.equal(concept(r, 'sqs.visibility-timeout').c, 0);
  assert.equal(r.counts.hintUsed, 1);
});

test('AT-10 異なる5問が同一主概念で2問正解 → 2/5、40%、優先復習候補', () => {
  const qids = ['Q001', 'Q014', 'Q055', 'Q061', 'Q064'];
  const meta = Object.fromEntries(qids.map(q => [q, { revision: 1, primaryConceptIds: ['x.concept'], primaryServiceIds: [], relatedServiceIds: [], wrongOptions: {}, missedCorrectOptions: {} }]));
  const ans = qids.map((q, i) => [q, i < 2 ? byId[q].correct : byId[q].opts.map(o => o.id).filter(x => !byId[q].correct.includes(x)).slice(0, 1)]);
  const r = L.analyzeHistory(hist(session(ans)), QUESTION_BANK, { meta }, { scope: 'all' });
  const x = concept(r, 'x.concept');
  assert.deepEqual([x.c, x.n, x.rate, x.label], [2, 5, 40, '優先復習候補']);
  assert.equal(r.priorities[0].id, 'x.concept');
});

test('AT-11 異なる1問だけで誤答 → 0/1、判定材料不足（断定しない）', () => {
  const r = L.analyzeHistory(hist(session([['Q061', ['A']]])), QUESTION_BANK, D, { scope: 'all' });
  const x = concept(r, 'apigw.usage-plans');
  assert.deepEqual([x.c, x.n, x.label], [0, 1, '判定材料不足']);
  assert.equal(x.tier, 2);
});

test('AT-12 誤答の選択肢にしか出ないサービスはサービス別正答率に加算しない', () => {
  const r = L.analyzeHistory(hist(session([['Q061', ['C']]])), QUESTION_BANK, D, { scope: 'all' });
  assert.deepEqual(r.services.map(s => s.id), ['api-gateway']);
  assert.ok(L.getLearningContent('Q061', ['C'], D, QUESTION_BANK).services.some(s => s.id === 'waf'));
});

test('AT-13 同じセッションを再保存しても二重計上しない', () => {
  const st = memStorage(); const s = session([['Q001', ['C']]]);
  assert.equal(L.recordCompletedSession(s, st).saved, true);
  assert.equal(L.recordCompletedSession(s, st).duplicate, true);
  assert.equal(L.loadHistory(QID, st).history.sessions.length, 1);
});

test('AT-14 再読込後も保存済み履歴からカルテを再構成できる', () => {
  const st = memStorage();
  L.recordCompletedSession(session([['Q064', ['A']]]), st);
  const reloaded = memStorage(Object.fromEntries(st.raw)); // 別インスタンスで読み直す
  const r = L.analyzeHistory(L.loadHistory(QID, reloaded).history, QUESTION_BANK, D, { scope: 'all' });
  assert.equal(concept(r, 'sqs.visibility-timeout').n, 1);
});

test('AT-15 旧revisionの結果は現行分析に混ぜない', () => {
  const r = L.analyzeHistory(hist(session([['Q064', ['A']]], { revision: 99 })), QUESTION_BANK, D, { scope: 'all' });
  assert.equal(r.counts.oldRevision, 1);
  assert.equal(concept(r, 'sqs.visibility-timeout'), undefined);
});

test('AT-16 タグ・教材の欠落は未登録扱いで、分析は止まらない', () => {
  const noQ2 = { ...D, meta: { ...D.meta } }; delete noQ2.meta.Q002; // Q002のタグが欠落した状態
  const r = L.analyzeHistory(hist(session([['Q002', [byId.Q002.correct[0]]]])), QUESTION_BANK, noQ2, { scope: 'all' });
  assert.equal(r.counts.untagged, 1);
  assert.equal(r.overall.n, 1);
  assert.equal(L.getLearningContent('Q002', ['A'], noQ2, QUESTION_BANK), null);
  const partial = { meta: { Q001: D.meta.Q001 }, concepts: {}, services: {} };
  assert.ok(L.getLearningContent('Q001', ['D'], partial, QUESTION_BANK).concepts.every(c => c.missing));
});

test('AT-17 破損データは上書きせず、当回分はメモリで返す。容量超過は1回だけ再試行', () => {
  const key = L.storageKey(QID);
  const st = memStorage({ [key]: '{broken' });
  const res = L.recordCompletedSession(session([['Q001', ['C']]]), st);
  assert.equal(res.saved, false); assert.equal(res.error, 'corrupt');
  assert.equal(st.getItem(key), '{broken');
  assert.equal(res.history.sessions.length, 1);
  // 容量超過: 1回目は失敗、2回目（古いデータ削除後）は成功
  const st2 = memStorage(); let calls = 0;
  for (let i = 0; i < 4; i++) L.recordCompletedSession(session([['Q001', ['C']]]), st2);
  const orig = st2.setItem; st2.setItem = (k, v) => { calls++; if (calls === 1) throw new Error('QuotaExceededError'); orig(k, v); };
  const r2 = L.recordCompletedSession(session([['Q001', ['C']]]), st2);
  assert.equal(r2.saved, true); assert.ok(r2.trimmed > 0); assert.equal(calls, 2);
  // 保存不可（常に失敗）
  const st3 = memStorage(); st3.setItem = () => { throw new Error('denied'); };
  const r3 = L.recordCompletedSession(session([['Q001', ['C']]]), st3);
  assert.equal(r3.saved, false); assert.equal(r3.error, 'quota'); assert.equal(r3.history.sessions.length, 1);
});

test('AT-18 関連問題が足りなければ実数だけ出題（重複なし、水増しなし）', () => {
  const r = L.buildReviewSet(['sqs.visibility-timeout'], 10, hist(), QUESTION_BANK, D);
  assert.ok(r.qids.includes('Q064') && r.qids.includes('Q078')); // 主概念Q064、誤答タグQ078（ほかの問題も含みうる）
  assert.equal(r.qids.length, Math.min(10, r.available));
  const r2 = L.buildReviewSet(['sqs.visibility-timeout', 'sqs.dead-letter-queue'], 10, hist(), QUESTION_BANK, D);
  assert.equal(new Set(r2.qids).size, r2.qids.length);
});

test('復習の抽出順: 未解答 → 直近が誤答 → その他（古い順）', () => {
  const h = hist(session([['Q072', ['B']]], { at: '2026-11-01T00:00:00Z' }), session([['Q064', ['A']]], { at: '2026-11-02T00:00:00Z' }));
  const r = L.buildReviewSet(['sqs.fifo-dedup', 'sqs.visibility-timeout', 'sqs.dead-letter-queue'], 10, h, QUESTION_BANK, D, () => 0);
  assert.equal(r.qids[r.qids.length - 1], 'Q072'); // 正解済みは最後
  assert.equal(r.qids[r.qids.length - 2], 'Q064'); // 直近誤答はその前
  assert.ok(r.qids.slice(0, -2).every(q => !['Q064', 'Q072'].includes(q)));
});

test('AT-19 復習の全問正解は通常試験のカルテを水増ししない', () => {
  const h = hist(session([['Q064', ['A']]]), session([['Q064', ['C']]], { mode: 'review' }));
  const normal = L.analyzeHistory(h, QUESTION_BANK, D, { scope: 'all' });
  const review = L.analyzeHistory(h, QUESTION_BANK, D, { scope: 'all', modes: ['review'] });
  assert.equal(concept(normal, 'sqs.visibility-timeout').c, 0);
  assert.equal(concept(review, 'sqs.visibility-timeout').c, 1);
});

test('AT-21 履歴削除は対象教材のキーだけを消す', () => {
  const st = memStorage({ 'other-key': 'keep', [L.storageKey('another-quiz')]: 'keep' });
  L.recordCompletedSession(session([['Q001', ['C']]]), st);
  assert.equal(L.clearHistory(QID, st), true);
  assert.deepEqual(st.keys().sort(), ['other-key', L.storageKey('another-quiz')].sort());
});

test('AT-22 メタデータのない問題集でも分析・判定が動く', () => {
  const bank = [{ qid: 'X1', revision: 1, d: 1, type: 'single', opts: [{ id: 'A' }, { id: 'B' }], correct: ['A'] }];
  const s = L.buildSession({ quizId: 'other', sessionId: 'x', mode: 'normal', questions: bank, answers: { 0: ['B'] } });
  const r = L.analyzeHistory({ schemaVersion: 1, quizId: 'other', sessions: [s] }, bank, null, { scope: 'all' });
  assert.equal(r.overall.n, 1); assert.equal(r.counts.untagged, 1); assert.equal(r.priorities.length, 0);
});

test('集計範囲: 直近3回の通常出題、今回のセッション', () => {
  const ss = [1, 2, 3, 4].map(i => session([['Q064', [i === 1 ? 'A' : 'C']]], { at: `2026-11-0${i}T00:00:00Z` }));
  const h = hist(...ss);
  assert.equal(L.analyzeHistory(h, QUESTION_BANK, D, { scope: 'recent', count: 3 }).counts.sessions, 3);
  const one = L.analyzeHistory(h, QUESTION_BANK, D, { scope: 'session', sessionId: ss[0].sessionId });
  assert.equal(concept(one, 'sqs.visibility-timeout').c, 0);
});

test('保存上限: 100セッションを超えた分は古いものから削除', () => {
  const st = memStorage(); let last;
  for (let i = 0; i < 103; i++) last = L.recordCompletedSession(session([['Q001', ['C']]], { at: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString() }), st);
  assert.equal(L.loadHistory(QID, st).history.sessions.length, 100);
  assert.equal(last.trimmed, 1);
});

test('URLの検証: httpsのAWS公式ドメインだけ許可', () => {
  assert.equal(L.isSafeAwsUrl('https://docs.aws.amazon.com/x'), true);
  assert.equal(L.isSafeAwsUrl('https://aws.amazon.com/s3/sla-rtc/'), true);
  assert.equal(L.isSafeAwsUrl('http://docs.aws.amazon.com/x'), false);
  assert.equal(L.isSafeAwsUrl('https://docs.aws.amazon.com.evil.example/x'), false);
  assert.equal(L.isSafeAwsUrl('javascript:alert(1)'), false);
});

test('性能: 144問・100履歴の分析が500ms以内', () => {
  const sessions = [];
  for (let i = 0; i < 100; i++) sessions.push(session(QUESTION_BANK.slice(0, 65).map(q => [q.qid, i % 2 ? q.correct : [q.opts.find(o => !q.correct.includes(o.id)).id]])));
  const h = hist(...sessions);
  const t = process.hrtime.bigint();
  L.analyzeHistory(h, QUESTION_BANK, D, { scope: 'all' });
  const ms = Number(process.hrtime.bigint() - t) / 1e6;
  assert.ok(ms < 500, `${ms}ms`);
});

test('AT-24 学習データの検証スクリプトがエラー0件', () => {
  const out = execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'validate-learning-data.js')], { encoding: 'utf8' });
  assert.match(out, /OK: エラー 0件/);
});

// ---- 過去の回の振り返り ----
test('buildSession は所要時間を保存し、古い形式（所要時間なし）も有効', () => {
  const qs = QUESTION_BANK.slice(0, 2);
  const s = L.buildSession({ quizId: QID, sessionId: 'd1', mode: 'normal', questions: qs, answers: { 0: qs[0].correct }, durationSec: 95 });
  assert.equal(s.durationSec, 95);
  const { quizId, ...st } = s;
  assert.ok(L.validSession(st));
  const { durationSec, ...old } = st;
  assert.ok(L.validSession(old));
  assert.equal(L.validSession({ ...st, durationSec: -1 }), false);
  assert.equal(L.validSession({ ...st, durationSec: 1.5 }), false);
  assert.equal(L.buildSession({ quizId: QID, sessionId: 'd2', mode: 'normal', questions: qs, answers: {} }).durationSec, undefined);
});

test('sessionSummary・listSessions・questionTimeline', () => {
  const q = QUESTION_BANK[0], wrong = q.opts.map(o => o.id).find(id => !q.correct.includes(id));
  const mk = (id, at, ans, mode = 'normal', rev = q.revision) => {
    const s = L.buildSession({ quizId: QID, sessionId: id, mode, completedAt: at, questions: [{ ...q, revision: rev }, QUESTION_BANK[1]], answers: { 0: ans } });
    delete s.quizId; return s;
  };
  const h = { schemaVersion: L.SCHEMA_VERSION, quizId: QID, sessions: [
    mk('b', '2026-12-02T00:00:00Z', q.correct, 'review'), mk('a', '2026-12-01T00:00:00Z', [wrong]), mk('c', '2026-11-01T00:00:00Z', [wrong], 'normal', q.revision + 1),
  ] };
  assert.deepEqual(L.sessionSummary(h.sessions[1]), { n: 2, correct: 0, incorrect: 1, unanswered: 1, rate: 0 });
  assert.deepEqual(L.listSessions(h).map(s => s.sessionId), ['b', 'a', 'c']);
  const tl = L.questionTimeline(h, q.qid, q.revision);
  assert.deepEqual(tl.map(t => [t.sessionId, t.status, t.oldRevision, t.mode]), [['c', 'incorrect', true, 'normal'], ['a', 'incorrect', false, 'normal'], ['b', 'correct', false, 'review']]);
  assert.deepEqual(tl[1].selectedIds, [wrong]);
  assert.deepEqual(L.questionTimeline(h, 'Q999', 1), []);
});

test('quiz-app.html の自前スクリプトはすべて同じ版番号（?v=）付きで読み込む（更新時にキャッシュの古いファイルを使わないため）', () => {
  const html = fs.readFileSync(path.join(ROOT, 'quiz-app.html'), 'utf8');
  const srcs = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(s => !/^https?:/.test(s));
  assert.ok(srcs.length >= 6);
  const vs = srcs.map(s => (s.match(/\?v=([\w.-]+)$/) || [])[1]);
  assert.ok(vs.every(Boolean), `版番号の無いスクリプト: ${srcs.filter((s, i) => !vs[i]).join(', ')}`);
  assert.equal(new Set(vs).size, 1, `版番号がそろっていない: ${srcs.join(', ')}`);
});
