// 学習履歴のクラウド同期（Firebase）の設定。null のままなら同期機能は表示されず、履歴はこの端末（localStorage）だけに保存される。
// 使う場合は Firebase コンソール →「プロジェクトの設定」→「マイアプリ」のウェブアプリの firebaseConfig を貼る。
// この値はブラウザに配られる公開情報で、秘密ではない。読み書きの制限は firestore.rules で行う（手順は README の「端末間の同期」）。
window.QUIZ_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyB8RvXb7HRkW4MxYmuYikVU_SP0IhJqJmU',
  authDomain: 'quiz-drill-fb9cd.firebaseapp.com',
  projectId: 'quiz-drill-fb9cd',
  storageBucket: 'quiz-drill-fb9cd.firebasestorage.app',
  messagingSenderId: '232729079886',
  appId: '1:232729079886:web:9956a1ba20d7b6cbc0931f',
};

