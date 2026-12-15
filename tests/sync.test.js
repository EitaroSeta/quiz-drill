// 学習履歴の端末間同期（quiz-sync.js と quiz-learning.js の mergeSessions）のテスト。
// Firebase の代わりにメモリ上のクラウド（fakeCloud）を使い、2台の端末（別々の localStorage）で確かめる。
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const L = require('../quiz-learning.js');
const { createSync } = require('../quiz-sync.js');

const ROOT = path.join(__dirname, '..');
const { QUIZ_CONFIG, QUESTION_BANK } = new Function(fs.readFileSync(path.join(ROOT, 'quiz-data.js'), 'utf8') + ';return {QUIZ_CONFIG, QUESTION_BANK};')();
const QID = QUIZ_CONFIG.quizId;
const UID = 'user-1';

function memStorage(init) {
  const m = new Map(Object.entries(init || {}));
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), raw: m };
}
// Firestore 相当: uid/quizId ごとに sessionId をキーとして保存。保存時に JSON で往復させ、undefined が残っていたら失敗させる
function fakeCloud() {
  const data = new Map();
  const key = (uid, qid) => `${uid}/${qid}`;
  const bucket = (uid, qid) => { if (!data.has(key(uid, qid))) data.set(key(uid, qid), new Map()); return data.get(key(uid, qid)); };
  const hasUndefined = o => o === undefined || (o && typeof o === 'object' && Object.values(o).some(hasUndefined));
  return {
    data, puts: 0,
    async list(uid, qid) { return [...bucket(uid, qid).values()].map(s => JSON.parse(JSON.stringify(s))); },
    async put(uid, qid, s) { if (hasUndefined(s)) throw new Error('undefined は保存できない'); this.puts++; bucket(uid, qid).set(s.sessionId, JSON.parse(JSON.stringify(s))); },
    async removeAll(uid, qid) { bucket(uid, qid).clear(); },
    ids(uid = UID, qid = QID) { return [...bucket(uid, qid).keys()].sort(); },
  };
}
let seq = 0;
function session(id, mode = 'normal') {
  seq++;
  const qs = QUESTION_BANK.slice(0, 3);
  return L.buildSession({ quizId: QID, sessionId: id, mode, completedAt: new Date(Date.UTC(2026, 11, 1, 0, seq)).toISOString(), questions: qs, answers: qs.map(q => q.correct) });
}
const localIds = st => L.loadHistory(QID, st).history.sessions.map(s => s.sessionId).sort();

test('同期: 2台の端末の履歴が和集合になり、もう一度同期しても増えない', async () => {
  const cloud = fakeCloud(), devA = memStorage(), devB = memStorage();
  L.recordCompletedSession(session('a1'), devA);
  L.recordCompletedSession(session('b1'), devB);
  L.recordCompletedSession(session('b2', 'review'), devB);
  const A = createSync({ learning: L, store: cloud, quizId: QID, storage: devA });
  const B = createSync({ learning: L, store: cloud, quizId: QID, storage: devB });

  assert.deepEqual(await A.sync(UID), { downloaded: 0, uploaded: 1, error: null });
  assert.deepEqual(await B.sync(UID), { downloaded: 1, uploaded: 2, error: null });
  assert.deepEqual(await A.sync(UID), { downloaded: 2, uploaded: 0, error: null });
  assert.deepEqual(localIds(devA), ['a1', 'b1', 'b2']);
  assert.deepEqual(localIds(devB), ['a1', 'b1', 'b2']);
  assert.deepEqual(cloud.ids(), ['a1', 'b1', 'b2']);
  // 2回目以降は何も送受信しない
  assert.deepEqual(await A.sync(UID), { downloaded: 0, uploaded: 0, error: null });
  assert.deepEqual(await B.sync(UID), { downloaded: 0, uploaded: 0, error: null });
  // 取り込んだ回も分析にそのまま使える（形式が保たれている）
  assert.equal(L.validateHistory(L.loadHistory(QID, devA).history, QID), null);
});

test('同期: 利用者・教材ごとに分かれ、ほかの人の履歴は混ざらない', async () => {
  const cloud = fakeCloud(), dev = memStorage();
  await cloud.put('other-user', QID, (({ quizId, ...s }) => s)(session('x1')));
  L.recordCompletedSession(session('m1'), dev);
  const S = createSync({ learning: L, store: cloud, quizId: QID, storage: dev });
  await S.sync(UID);
  assert.deepEqual(localIds(dev), ['m1']);
  assert.deepEqual(cloud.ids('other-user'), ['x1']);
});

test('同期: 端末の履歴が壊れているときは取り込みも送信もせず、既存データを上書きしない', async () => {
  const cloud = fakeCloud();
  await cloud.put(UID, QID, (({ quizId, ...s }) => s)(session('c1')));
  for (const raw of ['{not json', JSON.stringify({ schemaVersion: 99, quizId: QID, sessions: [] })]) {
    const dev = memStorage({ [L.storageKey(QID)]: raw });
    const r = await createSync({ learning: L, store: cloud, quizId: QID, storage: dev }).sync(UID);
    assert.equal(r.downloaded, 0); assert.equal(r.uploaded, 0); assert.ok(r.error);
    assert.equal(dev.raw.get(L.storageKey(QID)), raw, '壊れた（または新しい形式の）データを上書きしていない');
  }
  assert.deepEqual(cloud.ids(), ['c1']);
});

test('同期: クラウドの不正なセッションは取り込まない', async () => {
  const cloud = fakeCloud(), dev = memStorage();
  const bad = { sessionId: 'bad', mode: 'normal', completedAt: 'not-a-date', answers: [] };
  cloud.data.set(`${UID}/${QID}`, new Map([['bad', bad], ['ok', (({ quizId, ...s }) => s)(session('ok'))]]));
  const r = await createSync({ learning: L, store: cloud, quizId: QID, storage: dev }).sync(UID);
  assert.equal(r.downloaded, 1);
  assert.deepEqual(localIds(dev), ['ok']);
});

test('送信: quizId と undefined を除いて保存し、形式が不正な回は送らない', async () => {
  const cloud = fakeCloud(), dev = memStorage();
  const S = createSync({ learning: L, store: cloud, quizId: QID, storage: dev });
  const s = session('p1');
  s.answers[0].extra = undefined;
  assert.equal(await S.push(UID, s), true);
  const saved = (await cloud.list(UID, QID))[0];
  assert.equal(saved.quizId, undefined);
  assert.equal('extra' in saved.answers[0], false);
  assert.equal(await S.push(UID, { ...session('p2'), mode: 'unknown' }), false);
  assert.deepEqual(cloud.ids(), ['p1']);
});

test('削除: クラウドと端末の両方を消すと、次の同期で戻ってこない', async () => {
  const cloud = fakeCloud(), dev = memStorage();
  L.recordCompletedSession(session('d1'), dev);
  const S = createSync({ learning: L, store: cloud, quizId: QID, storage: dev });
  await S.sync(UID);
  await S.clearRemote(UID);
  L.clearHistory(QID, dev);
  assert.deepEqual(await S.sync(UID), { downloaded: 0, uploaded: 0, error: null });
  assert.deepEqual(localIds(dev), []);
  assert.deepEqual(cloud.ids(), []);
});

test('取り込み: 端末の保存上限を超えたら古い回から削る（クラウドには全件残る）', async () => {
  const cloud = fakeCloud(), dev = memStorage();
  for (let i = 0; i < 5; i++) await cloud.put(UID, QID, (({ quizId, ...s }) => s)(session(`t${i}`)));
  const r = L.mergeSessions(QID, await cloud.list(UID, QID), dev, { maxSessions: 3 });
  assert.equal(r.added, 5); assert.equal(r.trimmed, 2);
  assert.deepEqual(localIds(dev), ['t2', 't3', 't4']);
  assert.equal(cloud.ids().length, 5);
});

test('取り込み: 保存領域がない環境では保存せず、エラーを返す', () => {
  const failing = { getItem: () => null, setItem: () => { throw new Error('QuotaExceeded'); }, removeItem: () => {} };
  const r = L.mergeSessions(QID, [(({ quizId, ...s }) => s)(session('q1'))], failing);
  assert.equal(r.saved, false); assert.equal(r.error, 'quota'); assert.equal(r.added, 1);
});
