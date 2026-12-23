// quiz-drill 学習履歴のクラウド同期（Firebase: Googleログイン＋Firestore）
// firebase-config.js の QUIZ_FIREBASE_CONFIG が null のときは何もしない（Firebase も読み込まない）。
// 保存場所: users/{uid}/quizzes/{quizId}/sessions/{sessionId}。読み書きできるのは運営者本人だけ（Firebase コンソールに公開した firestore.rules で制限）。
// 画面へは window の 'quizcloud:change' イベントで状態を知らせる:
//   detail = { status: 'off'|'loading'|'signed-out'|'syncing'|'synced'|'error', user: {name, email}|null, message, downloaded, uploaded }
(function () {
  'use strict';
  const FIREBASE_VERSION = '11.0.2';
  const base = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}`;
  const config = window.QUIZ_FIREBASE_CONFIG || null;
  const QL = window.QuizLearning, QS = window.QuizSync;
  // QUIZ_CONFIG は quiz-data.js の const（window のプロパティにならない）
  const quizId = (typeof QUIZ_CONFIG !== 'undefined' && QUIZ_CONFIG.quizId) || 'default';

  let state = { status: 'off', user: null, message: '', downloaded: 0, uploaded: 0 };
  const emit = patch => {
    state = Object.assign({}, state, patch);
    window.dispatchEvent(new CustomEvent('quizcloud:change', { detail: state }));
  };
  const cloud = { available: false, getState: () => state, signIn: async () => {}, signOut: async () => {}, push: async () => {}, clearRemote: async () => {}, syncNow: async () => {} };
  window.QuizCloud = cloud;

  // 運営者専用: 同期を使う端末で一度だけ ?sync=on を付けて開くと有効になる（?sync=off で解除）。
  // 有効にしていない端末では Firebase を読み込まず、ログインのボタンも出さない。
  const FLAG_KEY = 'quiz-drill:cloud-sync-enabled';
  let enabled = false;
  try {
    const p = new URLSearchParams(location.search).get('sync');
    if (p === 'on') localStorage.setItem(FLAG_KEY, '1');
    if (p === 'off') localStorage.removeItem(FLAG_KEY);
    enabled = localStorage.getItem(FLAG_KEY) === '1';
  } catch (e) { enabled = false; }

  // file:// では Googleログインが使えない（承認済みドメインが必要）
  if (!config || !enabled || !QL || !QS || !/^https?:$/.test(location.protocol)) return;
  cloud.available = true;
  emit({ status: 'loading' });

  (async () => {
    let app, auth, fs;
    try {
      app = await import(`${base}/firebase-app.js`);
      auth = await import(`${base}/firebase-auth.js`);
      fs = await import(`${base}/firebase-firestore.js`);
    } catch (e) {
      emit({ status: 'error', message: '同期の部品を読み込めませんでした（オフラインなど）。履歴はこの端末に保存されます。' });
      return;
    }
    const fbApp = app.initializeApp(config);
    const a = auth.getAuth(fbApp);
    const db = fs.getFirestore(fbApp);
    const col = (uid, qid) => fs.collection(db, 'users', uid, 'quizzes', qid, 'sessions');
    const store = {
      list: async (uid, qid) => (await fs.getDocs(col(uid, qid))).docs.map(d => d.data()),
      put: (uid, qid, s) => fs.setDoc(fs.doc(col(uid, qid), s.sessionId), s),
      removeAll: async (uid, qid) => {
        const docs = (await fs.getDocs(col(uid, qid))).docs;
        for (let i = 0; i < docs.length; i += 400) {
          const b = fs.writeBatch(db);
          docs.slice(i, i + 400).forEach(d => b.delete(d.ref));
          await b.commit();
        }
      },
    };
    const core = QS.createSync({ learning: QL, store, quizId });
    const who = u => u ? { name: u.displayName || '', email: u.email || '' } : null;

    const errCode = e => (e && (e.code || e.name)) || 'unknown';

    async function syncNow() {
      const u = a.currentUser;
      if (!u) return;
      emit({ status: 'syncing', message: '' });
      try {
        const r = await core.sync(u.uid);
        if (r.error && r.error !== 'quota') emit({ status: 'error', message: 'この端末の学習履歴が読み取れないため、同期を止めました（学習カルテで詳細を確認できます）。' });
        else emit({ status: 'synced', downloaded: r.downloaded, uploaded: r.uploaded, message: r.error === 'quota' ? 'この端末の保存容量が不足しています。' : '' });
      } catch (e) {
        // 運営者以外のアカウントは firestore.rules で拒否される。ログアウトして終わる
        if (e && e.code === 'permission-denied') {
          auth.signOut(a);
          emit({ status: 'error', user: null, message: 'このアカウントでは同期を使えません。' });
          return;
        }
        emit({ status: 'error', message: '同期に失敗しました（' + errCode(e) + '）。履歴はこの端末には保存されています。' });
      }
    }

    cloud.syncNow = syncNow;
    cloud.signIn = async () => {
      try { await auth.signInWithPopup(a, new auth.GoogleAuthProvider()); }
      catch (e) {
        if (e && (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request')) return;
        emit({ status: 'error', message: e && e.code === 'auth/popup-blocked' ? 'ログイン画面がブロックされました。ポップアップを許可してください。' : 'ログインできませんでした（' + errCode(e) + '）。' });
      }
    };
    cloud.signOut = () => auth.signOut(a);
    cloud.push = async session => {
      const u = a.currentUser;
      if (!u) return;
      try { await core.push(u.uid, session); emit({ status: 'synced', downloaded: 0, uploaded: 0, message: '' }); }
      catch (e) { emit({ status: 'error', message: '今回の結果をクラウドに保存できませんでした（' + errCode(e) + '）。次回の同期で送ります。' }); }
    };
    cloud.clearRemote = async () => {
      const u = a.currentUser;
      if (!u) return false;
      try { await core.clearRemote(u.uid); return true; } catch (e) { return false; }
    };

    auth.onAuthStateChanged(a, u => {
      if (!u) { emit({ status: 'signed-out', user: null, message: '', downloaded: 0, uploaded: 0 }); return; }
      emit({ user: who(u) });
      syncNow();
    });
  })();
})();
