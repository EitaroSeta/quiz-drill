// 学習データの一覧（LEARNING_DATA_REVIEW.md）を生成する: node scripts/learning-data-review.js > LEARNING_DATA_REVIEW.md
// 作業実績（工程・日付・AIエージェントの数・修正件数）は learning-data-review-log.json から読む。数値をこのスクリプトに書かない。
// 件数・割合はすべてデータから数える。require して buildReport() を呼ぶこともできる（tests/validate.test.js）。
'use strict';
const path = require('path');
const { loadRoot, analyzeHierarchy } = require('./validate-learning-data.js');

const cell = s => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const pct = r => (r && r.total ? `${r.judgeable}/${r.total}（${Math.round(r.judgeable / r.total * 100)}%）` : '—');

function buildReport(data) {
  const { bank: QUESTION_BANK, meta: META, concepts: C, services: S, reviewLog } = data;
  const H = analyzeHierarchy(data);
  const bank = Object.fromEntries(QUESTION_BANK.map(q => [q.qid, q]));
  const tagged = Object.keys(META);
  const steps = (reviewLog && Array.isArray(reviewLog.steps)) ? reviewLog.steps : [];
  const sum = k => steps.reduce((a, s) => a + (Number.isInteger(s[k]) ? s[k] : 0), 0);
  const lastDate = steps.map(s => s.date).filter(Boolean).sort().pop();
  const cats = Object.values(H.categories);
  const majors = cats.filter(c => c.depth === 0);
  const childrenOf = id => cats.filter(c => c.parentId === id && c.depth === 1);
  const n = id => (H.categoryQids[id] ? H.categoryQids[id].size : 0);
  const judge = k => (k >= H.minQuestions ? '判定可' : '判定材料不足');

  let md = `# 学習データ レビュー記録

\`quiz-learning-data.js\`・\`quiz-learning-hierarchy.js\` の内容と、\`learning-data-review-log.json\` の作業記録を一覧にしたもの（\`node scripts/learning-data-review.js\` で生成。手で編集しない）。

- 登録済みの問題: ${tagged.length} / ${QUESTION_BANK.length}問
- 概念: ${Object.keys(C).length}件（公式資料で確認済み ${Object.values(C).filter(x => x.verifiedOn).length}件）
- サービス: ${Object.keys(S).length}件（公式資料で確認済み ${Object.values(S).filter(x => x.verifiedOn).length}件）
- 「確認日」は、教材の記述（summary・判断のポイント・比較の事実部分）を、記載のAWS公式ページと照合した日付。記述の一部でもページで直接確認できなかったもの（推論や否定の主張を含む）は未確認とし、理由を \`verificationNote\` に記録している。未確認の教材は画面に「未検証」と表示される。
- 弱点判定の基準: 異なる${H.minQuestions}問以上（\`quiz-learning.js\` の \`SETTINGS.minQuestionsForJudge\`）。ここでの「主問題数」は、その概念（分類では配下の概念のいずれか）を主概念に登録した問題の数で、1問が同じ分類の概念を複数もっていても1回と数える。

## 1. 作業実績
`;
  if (!steps.length) md += '\nレビュー記録（`learning-data-review-log.json`）がないため、作業実績は表示できない。\n';
  else {
    md += `
${steps.length}工程、AIエージェントの延べ数 ${sum('agents')}、修正 ${sum('fixes')}件、最終作業日 ${lastDate}。

| 日付 | 工程 | 実施者 | AIエージェント数 | 対象の問題数 | 修正件数 | 内容 |
|---|---|---|---|---|---|---|
`;
    steps.forEach(s => {
      const fixes = s.fixes === undefined ? '—' : `${s.fixes}件${s.fixBreakdown ? `（${Object.entries(s.fixBreakdown).map(([k, v]) => `${k} ${v}`).join('、')}）` : ''}`;
      md += `| ${cell(s.date)} | ${cell(s.name)} | ${cell(s.actor)} | ${s.agents ?? '—'} | ${s.targetQuestions ?? '—'} | ${cell(fixes)} | ${cell(s.summary)}${s.downgraded ? `（未確認に戻した件数 ${s.downgraded}）` : ''} |\n`;
    });
    const external = steps.filter(s => s.reviewerModel);
    const others = external.length
      ? `別のモデルによる確認は ${external.map(s => `${s.name}（${s.reviewerModel}、${s.date}）`).join('、')} だけで、それ以外の工程は同系統のAIモデルによる。別モデルの結果も作成者（AI）が引用の確認・採否の判断をしてから反映しており、人による確認はしていない`
      : '下書き・レビュー・照合はいずれも同系統のAIモデルによるもので、人による確認や別のモデルによる確認はしていない';
    md += `\n限界: ${others}。教材は試験対策の要約で、AWSの仕様・料金・名称は変わるため、確認日以降に古くなる可能性がある。\n`;
    if (steps.some(s => s.rejected)) md += `\n不採用にした提案: ${steps.filter(s => s.rejected).map(s => `${s.name} ${s.rejected}件`).join('、')}。\n`;
  }

  md += `
## 2. 概念の階層と弱点判定の可否

詳細概念の多くは1〜2問にしか主概念として登録されておらず、単独では弱点判定の基準（異なる${H.minQuestions}問）に届かない。中分類・大分類にまとめると判定できる範囲が広がる。

| 単位 | 判定に必要な主問題数がある割合 |
|---|---|
| 大分類 | ${pct(H.ratios && H.ratios.major)} |
| 中分類 | ${pct(H.ratios && H.ratios.middle)} |
| 詳細概念 | ${pct(H.detailRatio)} |

- 誤答分析専用の概念（主概念として登録された問題がなく、誤答・選び忘れのメッセージからだけ参照される）: ${H.wrongOnly.length}件。主問題数は0だが、誤答の傾向から復習を勧める教材として使う。
`;
  if (!majors.length) md += '\n概念の階層（`quiz-learning-hierarchy.js`）がないため、分類の表は表示できない。\n';
  else {
    md += `
### 2.1 分類ごとの主問題数

| 大分類 | 中分類 | 詳細概念数 | 主問題数 | 判定 |
|---|---|---|---|---|
`;
    majors.forEach(m => {
      const kids = childrenOf(m.id);
      md += `| **${cell(m.name)}**（${m.id}） | （大分類の合計） | ${kids.reduce((a, k) => a + (k.members || []).length, 0)} | ${n(m.id)} | ${judge(n(m.id))} |\n`;
      kids.forEach(k => { md += `| ${cell(m.name)} | ${cell(k.name)}（${k.id}） | ${(k.members || []).length} | ${n(k.id)} | ${judge(n(k.id))} |\n`; });
    });
    md += `
### 2.2 大分類・中分類・詳細概念の対応表

「主問題数」は詳細概念ごとの数（0は誤答分析専用）。「誤答で参照」は誤答・選び忘れのメッセージから参照している問題の数。

| 大分類 | 中分類 | 詳細概念 | 名称 | 主問題数 | 誤答で参照 | 確認日 |
|---|---|---|---|---|---|---|
`;
    majors.forEach(m => childrenOf(m.id).forEach(k => (k.members || []).forEach(cid => {
      const c = C[cid] || {};
      md += `| ${cell(m.name)} | ${cell(k.name)} | ${cid} | ${cell(c.name)} | ${(H.primaryQids[cid] || new Set()).size} | ${(H.wrongRefQids[cid] || new Set()).size} | ${c.verifiedOn || '未確認'} |\n`;
    })));
    const unassigned = Object.keys(C).filter(c => !(c in H.conceptCategory));
    if (unassigned.length) md += `\n上位分類が設定されていない詳細概念（${unassigned.length}件）: ${unassigned.join(', ')}\n`;
  }

  md += `
## 3. 設問別のタグ

| 問題 | 形式 | 正解 | 主概念 | 主要サービス | 誤答・選び忘れ → 概念 |
|---|---|---|---|---|---|
`;
  tagged.forEach(qid => {
    const m = META[qid], q = bank[qid];
    if (!q) return;
    const w = Object.entries(m.wrongOptions || {}).map(([k, v]) => `誤${k}→${v.conceptIds.join('・')}`);
    const mi = Object.entries(m.missedCorrectOptions || {}).map(([k, v]) => `漏${k}→${v.conceptIds.join('・')}`);
    md += `| ${qid} | ${q.type === 'multi' ? `${q.opts.length}択${q.choose}答` : `${q.opts.length}択1答`} | ${q.correct.join(',')} | ${m.primaryConceptIds.join('<br>')} | ${m.primaryServiceIds.join(', ')} | ${cell([...w, ...mi].join('<br>'))} |\n`;
  });
  md += `
## 4. 概念

| ID | 名称 | 確認日 | 根拠 |
|---|---|---|---|
`;
  Object.entries(C).forEach(([id, c]) => { md += `| ${id} | ${cell(c.name)} | ${c.verifiedOn || '未確認'} | ${c.sources.join('<br>')} |\n`; });
  md += `
## 5. サービス

| ID | 名称 | 確認日 | 根拠 |
|---|---|---|---|
`;
  Object.entries(S).forEach(([id, s]) => { md += `| ${id} | ${cell(s.name)} | ${s.verifiedOn || '未確認'} | ${s.sources.join('<br>')} |\n`; });
  const unC = Object.entries(C).filter(([, c]) => !c.verifiedOn), unS = Object.entries(S).filter(([, x]) => !x.verifiedOn);
  md += `
## 6. 未検証教材の一覧（公式資料で確認できなかったもの：概念 ${unC.length}件、サービス ${unS.length}件）

| 種別 | ID | 名称 | 理由 |
|---|---|---|---|
`;
  unC.forEach(([id, c]) => { md += `| 概念 | ${id} | ${cell(c.name)} | ${cell(c.verificationNote || '理由未記録')} |\n`; });
  unS.forEach(([id, x]) => { md += `| サービス | ${id} | ${cell(x.name)} | ${cell(x.verificationNote || '理由未記録')} |\n`; });
  md += `
## 7. 既存問題の課題

学習データの作成中に見つかった問題本文・解説の課題は [QUESTION_ISSUES.md](QUESTION_ISSUES.md) に記録している（正解が変わるものはない）。
`;
  return md;
}

module.exports = { buildReport };

if (require.main === module) {
  const root = (() => { const i = process.argv.indexOf('--root'); return path.resolve(i >= 0 ? process.argv[i + 1] : path.join(__dirname, '..')); })();
  process.stdout.write(buildReport(loadRoot(root)));
}
