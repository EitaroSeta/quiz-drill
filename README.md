# Quiz Drill

ブラウザだけで動作する、問題データ差し替え式のクイズ・学習ドリルです。

`quiz-data.js` を編集することで、タイトル、説明、分野、問題、合格点、制限時間などを変更できます。資格試験対策、社内研修、小テスト、暗記ドリルなどに利用できます。

同梱の問題データは、AWS Certified Solutions Architect - Associate（SAA-C03）の出題範囲をもとに独自作成した非公式の学習用ドリルです。

> このプロジェクトはAWS公式の教材・模擬試験ではありません。AWSによる提供、承認、提携、保証を受けたものではなく、問題は学習目的で独自に作成しています。

結果は正答率（%）で表示し、目標ラインは正答率70%です。本番試験は100〜1000のスケールスコア（合格720）で採点されますが、正答率からの換算方法は公開されておらず、採点対象外の問題も含まれるため、このドリルの正答率や目標ラインは本番の合否を示すものではありません。

問題データを差し替えて使える、ブラウザ完結型のクイズ・学習ドリル。タイマー、復習、分野別スコア、単一/複数選択に対応。

A browser-based quiz drill app with swappable question data, timer, review mode, domain scoring, and single/multiple-choice support.

## 使い方

1. `quiz-app.html` をブラウザで開く（サーバー不要）
2. 出題分野と問題数を選択
3. 「試験を開始する」をクリック
4. 回答・フラグを使いながら全問を解く
5. 「見直し」→「提出する」でスコアを確認
6. 「解答を確認する」で全問の解説を読む

## 機能

| 機能 | 詳細 |
|---|---|
| 分野選択 | 出題分野をチェックボックスで選択（未選択分野は出題対象外） |
| 問題数の選択 | スライダーで問題数を選択（選択分野の問題数を超える場合は自動調整） |
| 自動タイマー | 問題数 × 1問あたりの制限時間（分） |
| 問題形式 | 単一選択・複数選択の混在 |
| フラグ機能 | 後で見直したい問題に🚩を付けて保留 |
| ナビゲーター | 全問の回答状況を色分けで一覧表示 |
| 見直し画面 | 提出前に回答済み／フラグ／未回答を確認 |
| スコア算出 | 正答率と目標ライン（既定）、または換算スコアと合格ライン（`scoreDisplay` で切り替え） |
| 分野別結果 | 各分野の正答率をグラフで表示 |
| 解答レビュー | 全問の正誤・解説を提出後に確認 |
| 学習分析 | 提出後に、誤答の傾向から優先して復習する概念を表示（理由と分母つき） |
| 関連知識 | 問題を解くために必要な概念・サービス・比較のポイントとAWS公式資料へのリンク |
| 学習カルテ | 直近3回／すべての通常出題を集計し、分野・概念・サービス（参考）別に表示 |
| 過去の回の振り返り | 学習カルテから、保存されている回を新しい順に一覧（日時・モード・正答率・所要時間）。回を選ぶと出題された問題・自分の選択・正解・解説を表示し、「間違えた問題だけ」で絞り込める。各問題に過去の回答の推移（例: 12/1×(A) → 12/8○）を表示。回答後に改訂された問題は当時の選択と正解だけを表示（問題文は保存しない） |
| 苦手分野の復習 | 苦手な概念に関連する問題だけを出題（復習の結果は通常の評価と別に集計） |

## 学習支援機能

解答の履歴をブラウザに保存し、「どの概念を復習すればよいか」を示します。実行時に生成AIや外部APIは使わず、事前に整備した学習データ（`quiz-learning-data.js`）と照合するだけです。

- **保存先**: ブラウザの localStorage（キー `quiz-drill:learning:v1:<quizId>`）。最大100回分を保存し、超えた分は古いものから削除します。学習カルテから JSON での保存と、教材単位の削除ができます。ログインしていなければ外部には送信せず、ブラウザのデータ削除・プライベートモード・端末の変更で消えることがあります。
- **端末間の同期（任意）**: Firebase を設定すると、開始画面からGoogleアカウントでログインでき、履歴をクラウドにも保存して端末・ブラウザ間で同期します（下の「端末間の同期の設定」）。同期は運営者1人専用で、ほかの利用者には同期の表示が出ず、Firebase も読み込みません。
- **集計のルール**: 同じ問題は最新の自力解答だけを数えます。未回答・旧版の問題・学習データ未登録の問題は概念別の正答率の分母から除き、件数を別に表示します。異なる3問以上で正答率60%未満なら「優先復習候補」、80%未満なら「要確認」、2問以下は「判定材料不足」です（初版の運用ルールで、理解度や合格を保証するものではありません）。
- **試験中は表示しない**: 関連知識や確認ポイントは提出後の画面にだけ表示し、出題中には出しません。
- **学習データの登録状況**: 全154問に、主概念・主要サービス・誤答と選び忘れの対応を登録済みです（概念254件、サービス90件）。教材はAWS公式ドキュメントと照合し、確認できたもの（概念231件、サービス90件。一部は別のAIモデルによる照合を作成者が引用で確かめたもの）には確認日を、記述の一部でも確認できなかったものには「未検証」と表示します。一覧と確認できなかった理由は [LEARNING_DATA_REVIEW.md](LEARNING_DATA_REVIEW.md) にあります。学習データやタグのない問題も通常どおり出題・採点され、分析では「学習データ未登録」として別に数えます。

問題を追加・変更するときは、`qid`（`Q001` 形式、再採番・再利用しない）と `revision`（問題の要求・選択肢の意味・正解が変わったら増やす）を付けてください。`revision` を上げた問題の過去の解答は、旧版として現行の分析から外れます。

### 端末間の同期の設定（Firebase、任意）

履歴は1回分（セッション）ごとに `users/{uid}/quizzes/{quizId}/sessions/{sessionId}` に保存します。確定した回は変わらないため、同期は「両方にある回の和集合」で行い、上書きの衝突は起きません。ログイン時と起動時に同期し、解き終えた回はその場で送ります。送るのは問題ID・版・選んだ選択肢・正解・正誤・解答時間・自信度・ヒントの使用だけです。

1. [Firebase コンソール](https://console.firebase.google.com/) でプロジェクトを作る（Googleアナリティクスは不要）
2. 「Authentication」→「ログイン方法」で **Google** を有効にする。「設定」→「承認済みドメイン」に公開先のドメイン（例: `9kv8xiyi.jp`）を追加する（`localhost` は最初から入っている）
3. 「Firestore Database」を作成し、「ルール」に [firestore.rules](firestore.rules) の内容を貼って公開する（運営者本人の履歴だけを読み書きできる）
4. 「プロジェクトの設定」→「マイアプリ」でウェブアプリを登録し、表示された `firebaseConfig` を [firebase-config.js](firebase-config.js) の `null` と置き換える（この値は公開情報で、秘密ではない）
5. 一度ログインしたあと、Authentication の「ユーザー」で自分の「ユーザー UID」を確かめ、`firestore.rules` の `OWNER_UID`（2か所）をその値に置き換えてコンソールに貼り直す（リポジトリのファイルは `OWNER_UID` のままにする）。ほかのアカウントはルールで拒否され、画面側はログアウトする
6. 同期を使う端末で一度だけ `quiz-app.html?sync=on` を開く（その端末にだけログインのボタンが出る。`?sync=off` で解除）

注意: Googleログインは `http(s)` で開いたときだけ使えます（`file://` で開くと同期の表示は出ません）。手元で試すときは `python -m http.server` で開いて `http://localhost:8000/quiz-app.html` にアクセスしてください。ログアウトしても端末の履歴は残ります。学習カルテの「この教材の履歴を削除」は、ログイン中ならクラウドの分も消します。

### 検証とテスト（npm不要）

```sh
node scripts/validate-learning-data.js --require-all           # 学習データの整合性（全問のタグ登録・全概念の分類を必須に）
node scripts/validate-learning-data.js --baseline-ref HEAD     # 直前のコミットと比べて revision の付け忘れを確認
node scripts/learning-data-review.js > LEARNING_DATA_REVIEW.md # レビュー記録（一覧）の再生成
node --test tests/learning.test.js tests/validate.test.js tests/sync.test.js   # 単体テスト（分析・保存ロジック、検証スクリプト自体の異常系、端末間の同期）
PLAYWRIGHT_MODULE=<playwrightのパス> node tests/e2e-learning.js . <改修前のファイルのフォルダ> <出力先>   # ブラウザでの受入テスト
```

検証スクリプトが確認する主な項目:

- 問題: `qid` の形式と重複、`revision`、分野、形式（`single`/`multi`）、選択肢の数・ID・本文、正解の有無・重複・選択肢との対応、正解数（単一は1つ、複数は2つ以上・選択肢数未満・`choose` と一致）
- 設問別タグ: 概念・サービスの参照先、`primaryConceptIds`・`primaryServiceIds`・`relatedServiceIds` の重複、全誤答と全選び忘れの対応、各 `conceptIds` が空でないこと・重複がないこと
- 教材: `verifiedOn` が実在する過去の日付か `null`、未検証の教材に理由（`verificationNote`）があること、公式資料のURLの許可範囲
- 概念の階層（`quiz-learning-hierarchy.js`）: 分類IDの重複・形式、親の参照先、循環参照、階層の深さ、未分類の詳細概念、1つの概念が複数の中分類に属していないこと。分類ごとの主問題数と、弱点判定に必要な問題数（異なる3問）がある分類の割合を表示する（問題数の少ない詳細概念はエラーにしない。`--min-judgeable-ratio 0.8` のように下限を指定するとエラーにできる）
- revision（`--baseline <旧quiz-data.js>` か `--baseline-ref <gitの参照>`）: 正解・形式・選択肢IDが変わったのに `revision` が同じならエラー、問題文・選択肢の文言だけの変更や、変更なしでの `revision` の増加は警告。`--expect-unchanged` を付けると、解説を含めて問題データが変わっていないことも確認する
- 作業記録（`learning-data-review-log.json`）: 日付・件数の形式、修正件数の内訳と合計の一致

`LEARNING_DATA_REVIEW.md` の作業実績（工程・日付・AIエージェントの数・修正件数）は `learning-data-review-log.json` から作ります。作業をしたら記録に工程を追記して、一覧を再生成してください。

## 問題データ・設定のカスタマイズ

`quiz-data.js` に `QUIZ_CONFIG`（アプリ全体の設定）と `QUESTION_BANK`（問題データ）を定義しています。この2つを書き換えるだけで、別のクイズに転用できます。

```js
const QUIZ_CONFIG = {
  quizId: 'my-quiz',     // 教材ID（学習履歴の保存キー。教材ごとに別の値にする）
  title: 'クイズのタイトル',
  subtitle: 'サブタイトル（小さく表示される見出し）',
  description: 'クイズの説明文',
  scoreDisplay: 'percent', // 結果の表示: 'percent'（正答率）または 'scaled'（換算スコア、省略時）
  targetPercent: 70,      // 'percent' のときの目標ライン（%）
  passScore: 720,        // 'scaled' のときの合格スコア
  scoreMin: 100,          // 'scaled' のときのスコアの最小値
  scoreMax: 1000,         // 'scaled' のときのスコアの最大値
  defaultQuestionCount: 65, // 初期の出題数
  maxQuestionCount: 65,     // 出題数スライダーの上限
  minutesPerQuestion: 2,    // 1問あたりの制限時間（分）
  domains: {
    1: '分野1の名前',
    2: '分野2の名前',
    // 分野は自由に追加・削除できます
  },
  disclaimer: '免責文（任意）'
};

const QUESTION_BANK = [
  {
    qid: 'Q001',        // 安定した問題ID（学習履歴に使う。省略すると履歴を取らない）
    revision: 1,        // 問題の版
    d: 1,               // 分野番号（domainsのキーに対応）
    dn: '分野1の名前',
    t: '問題文',
    type: 'single',      // 'single'（単一選択）または 'multi'（複数選択）
    opts: [
      { id: 'A', txt: '選択肢A' },
      { id: 'B', txt: '選択肢B' },
    ],
    correct: ['A'],       // 正解の選択肢ID（複数選択は複数指定）
    exp: '解説文',
  },
  // 問題を追加していく
];
```

分野を増減させたり、`type: 'multi'` の場合は `choose: 2`（選択すべき数）を問題オブジェクトに追加してください。

## 技術スタック

- HTML / CSS / JavaScript（バニラ、依存ライブラリなし）
- 端末間の同期を使う場合のみ [Firebase](https://firebase.google.com/)（Authentication・Firestore、CDN から必要時に読み込み）
- [Tailwind CSS](https://tailwindcss.com/)（CDN経由）
- ブラウザのみで動作（Node.js・ビルド環境不要）

## ファイル構成

| ファイル | 内容 |
|---|---|
| `quiz-app.html` | アプリ本体 |
| `quiz-data.js` | 設定（`QUIZ_CONFIG`）と問題データ（`QUESTION_BANK`） |
| `quiz-learning.js` | 学習支援エンジン（履歴の保存・弱点分析・復習問題の抽出。教材に依存しない） |
| `quiz-learning-data.js` | 学習データ（設問ごとの概念タグ・誤答の対応、概念とサービスの教材）。なくても通常のクイズは動く |
| `quiz-sync.js` | 端末間同期の中核（保存先に依存しない和集合の同期） |
| `quiz-firebase.js` | Firebase（Googleログイン・Firestore）との接続。設定がなければ何もしない |
| `firebase-config.js` | Firebase の設定（既定は `null`＝同期なし） |
| `firestore.rules` | Firestore のアクセス制御ルール（運営者本人だけが読み書き） |
| `quiz-learning-hierarchy.js` | 概念の階層（大分類・中分類と、中分類に属する詳細概念）。検証と一覧で使う（アプリの分析ではまだ使っていない） |
| `learning-data-review-log.json` | 学習データの作成・レビュー・検証の作業記録 |
| `scripts/validate-learning-data.js` | 学習データの検証 |
| `scripts/learning-data-review.js` | `LEARNING_DATA_REVIEW.md`（学習データの一覧と作業実績）の生成 |
| `scripts/export-review-requests.js` | 他のAIに検証を頼む依頼ファイル（`review-requests/`）の生成 |
| `review-requests/` | 他のAIへの検証依頼（未検証の教材の照合、概念の階層のレビュー）と結果の置き場（`results/`） |
| `tests/` | 単体テストとブラウザでの受入テスト |
| `LICENSE` | ライセンス |

## ライセンス

MIT
