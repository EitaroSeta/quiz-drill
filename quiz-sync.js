// quiz-drill 学習履歴の端末間同期（中核）
// 保存先（クラウド）の種類に依存しない。保存先は次の3つの関数を持つオブジェクト（store）として渡す:
//   list(uid, quizId) -> Promise<session[]>   その利用者・教材の全セッション
//   put(uid, quizId, session) -> Promise       1セッションを sessionId をキーに保存（同じキーは上書き＝同じ内容）
//   removeAll(uid, quizId) -> Promise          その利用者・教材の全セッションを削除
// セッションは確定後に変わらないため、同期は「sessionId の和集合」で衝突なく行える。
// ブラウザでも Node.js（tests/）でも動く。Firebase との接続は quiz-firebase.js が受け持つ。
(function (root) {
  'use strict';

  // Firestore などは undefined を保存できないため、JSON として往復させて落とす
  const plain = s => JSON.parse(JSON.stringify(s));
  const strip = s => { const { quizId: _q, ...rest } = s; return plain(rest); };

  function createSync({ learning, store, quizId, storage }) {
    if (!learning || !store || !quizId) throw new Error('createSync: learning, store, quizId が必要');

    // クラウド → 端末に取り込み、端末にしかない回をクラウドへ送る
    async function sync(uid) {
      const remote = await store.list(uid, quizId);
      const merged = learning.mergeSessions(quizId, remote, storage);
      // 端末の履歴が読めない（破損など）ときは送らない。上書きもしない
      if (merged.error && merged.error !== 'quota') return { downloaded: 0, uploaded: 0, error: merged.error };
      const remoteIds = new Set(remote.map(s => s && s.sessionId));
      const local = merged.history ? merged.history.sessions : [];
      const toUpload = local.filter(s => !remoteIds.has(s.sessionId) && learning.validSession(s));
      for (const s of toUpload) await store.put(uid, quizId, strip(s));
      return { downloaded: merged.added, uploaded: toUpload.length, error: merged.error || null };
    }

    // 解き終えた1回分を送る（端末への保存は recordCompletedSession が済ませている）
    async function push(uid, session) {
      const s = strip(session);
      if (!learning.validSession(s)) return false;
      await store.put(uid, quizId, s);
      return true;
    }

    async function clearRemote(uid) { await store.removeAll(uid, quizId); }

    return { sync, push, clearRemote };
  }

  const api = { createSync };
  root.QuizSync = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
