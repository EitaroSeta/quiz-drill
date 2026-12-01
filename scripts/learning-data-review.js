// 学習データの一覧（LEARNING_DATA_REVIEW.md）を生成する: node scripts/learning-data-review.js > LEARNING_DATA_REVIEW.md
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { QUESTION_BANK } = new Function(fs.readFileSync(path.join(ROOT, 'quiz-data.js'), 'utf8') + ';return {QUESTION_BANK};')();
const { QUIZ_LEARNING_META: META, CONCEPT_MASTER: C, SERVICE_MASTER: S } = new Function(
  fs.readFileSync(path.join(ROOT, 'quiz-learning-data.js'), 'utf8') + ';return {QUIZ_LEARNING_META, CONCEPT_MASTER, SERVICE_MASTER};')();
const cell = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const bank = Object.fromEntries(QUESTION_BANK.map(q => [q.qid, q]));
const tagged = Object.keys(META);
let md = `# 学習データ レビュー記録

\`quiz-learning-data.js\` の内容を一覧にしたもの（\`node scripts/learning-data-review.js\` で生成。手で編集しない）。

- 登録済みの問題: ${tagged.length} / ${QUESTION_BANK.length}問
- 概念: ${Object.keys(C).length}件（公式資料で確認済み ${Object.values(C).filter(x => x.verifiedOn).length}件）
- サービス: ${Object.keys(S).length}件（公式資料で確認済み ${Object.values(S).filter(x => x.verifiedOn).length}件）
- 「確認日」は、教材の記述（summary・判断のポイント・比較の事実部分）を、記載のAWS公式ページと照合した日付。記述の一部でもページで直接確認できなかったもの（推論や否定の主張を含む）は未確認とし、理由を \`verificationNote\` に記録している。未確認の教材は画面に「未検証」と表示される。
- 作成と検証の手順（仕様書9章）:
  1. 代表10問は作成者（AI）が作成。残り134問は7つのAIエージェントが約20問ずつ並行して下書きし、作成者が概念・サービスのIDの重複を正規化して統合した。
  2. 作成に関わっていない4つのAIエージェントが、全144問のタグと選択肢・メッセージの対応、教材の技術的な正しさを独立にレビューした（修正24件：タグの取り違え6件、教材の誤り・不足など）。
  3. 8つのAIエージェントが、すべての教材をAWS公式ドキュメント（WebFetchで取得）と照合した。誤りや古い記述は修正し、修正後の記述が裏付けられたものを確認済みとした。
- 限界: 下書き・レビュー・照合はいずれも同系統のAIモデルによるもので、人による確認や別のモデルによる確認はしていない。教材は試験対策の要約で、AWSの仕様・料金・名称は変わるため、確認日以降に古くなる可能性がある。

## 1. 設問別のタグ

| 問題 | 形式 | 正解 | 主概念 | 主要サービス | 誤答・選び忘れ → 概念 |
|---|---|---|---|---|---|
`;
tagged.forEach(qid => {
  const m = META[qid], q = bank[qid];
  const w = Object.entries(m.wrongOptions || {}).map(([k, v]) => `誤${k}→${v.conceptIds.join('・')}`);
  const mi = Object.entries(m.missedCorrectOptions || {}).map(([k, v]) => `漏${k}→${v.conceptIds.join('・')}`);
  md += `| ${qid} | ${q.type === 'multi' ? `${q.opts.length}択${q.choose}答` : `${q.opts.length}択1答`} | ${q.correct.join(',')} | ${m.primaryConceptIds.join('<br>')} | ${m.primaryServiceIds.join(', ')} | ${cell([...w, ...mi].join('<br>'))} |\n`;
});
md += `
## 2. 概念

| ID | 名称 | 確認日 | 根拠 |
|---|---|---|---|
`;
Object.entries(C).forEach(([id, c]) => { md += `| ${id} | ${cell(c.name)} | ${c.verifiedOn || '未確認'} | ${c.sources.join('<br>')} |\n`; });
md += `
## 3. サービス

| ID | 名称 | 確認日 | 根拠 |
|---|---|---|---|
`;
Object.entries(S).forEach(([id, s]) => { md += `| ${id} | ${cell(s.name)} | ${s.verifiedOn || '未確認'} | ${s.sources.join('<br>')} |\n`; });
const unC = Object.entries(C).filter(([, c]) => !c.verifiedOn), unS = Object.entries(S).filter(([, x]) => !x.verifiedOn);
md += `
## 4. 公式資料で確認できなかった教材と理由（概念 ${unC.length}件、サービス ${unS.length}件）

| 種別 | ID | 理由 |
|---|---|---|
`;
unC.forEach(([id, c]) => { md += `| 概念 | ${id} | ${cell(c.verificationNote || '理由未記録')} |
`; });
unS.forEach(([id, x]) => { md += `| サービス | ${id} | ${cell(x.verificationNote || '理由未記録')} |
`; });
md += `
## 5. 既存問題の課題

学習データの作成中に見つかった問題本文・解説の課題は [QUESTION_ISSUES.md](QUESTION_ISSUES.md) に記録している（正解が変わるものはない）。
`;
process.stdout.write(md);
