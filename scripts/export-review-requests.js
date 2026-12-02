// 他のAI（別のモデル）に検証を頼むための依頼ファイルを作る: node scripts/export-review-requests.js
//   review-requests/unverified-materials.md … 未検証の教材の公式資料での照合
//   review-requests/concept-hierarchy.md    … 概念の階層（大分類・中分類）の妥当性のレビュー
// どちらも1ファイルで完結する（指示・対象データ・結果の書式）。結果は review-requests/results/ に置いてもらう。
'use strict';
const fs = require('fs');
const path = require('path');
const { loadRoot, analyzeHierarchy } = require('./validate-learning-data.js');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'review-requests');
const data = loadRoot(ROOT);
const { bank, meta, concepts: C, services: S, config } = data;
const H = analyzeHierarchy(data);
const domainOf = Object.fromEntries(bank.map(q => [q.qid, q.d]));
const today = new Date().toISOString().slice(0, 10);
const json = o => JSON.stringify(o, null, 2);

// 教材がどの問題で使われているか（照合の対象外の参考情報）
const usage = id => {
  const p = [...(H.primaryQids[id] || [])], w = [...(H.wrongRefQids[id] || [])].filter(q => !p.includes(q));
  return { primaryIn: p.sort(), wrongOptionIn: w.sort() };
};
const serviceUsage = id => Object.entries(meta).filter(([, m]) => (m.relatedServiceIds || []).includes(id)).map(([q]) => q).sort();

// ---------- 1. 未検証の教材 ----------
const unC = Object.entries(C).filter(([, c]) => !c.verifiedOn);
const unS = Object.entries(S).filter(([, s]) => !s.verifiedOn);
const items = {
  concepts: Object.fromEntries(unC.map(([id, c]) => [id, {
    name: c.name, summary: c.summary, decisionPoints: c.decisionPoints || [],
    comparisons: (c.comparisons || []).map(x => ({ serviceId: x.serviceId, serviceName: (S[x.serviceId] || {}).name, point: x.point })),
    sources: c.sources, previousNote: c.verificationNote, usedIn: usage(id),
  }])),
  services: Object.fromEntries(unS.map(([id, s]) => [id, {
    name: s.name, summary: s.summary, examPoints: s.examPoints || [], sources: s.sources, previousNote: s.verificationNote, usedIn: serviceUsage(id),
  }])),
};
const md1 = `# 依頼: AWS学習教材の公式ドキュメントでの照合（未検証 ${unC.length + unS.length}件）

作成日: ${today}　／　対象: AWS Certified Solutions Architect - Associate（SAA-C03）向けの非公式の学習ドリル「${config.title || 'quiz-drill'}」

## 背景

この学習ドリルは、問題ごとに「関連する概念」と「サービス」の短い教材を表示します。教材はAIが作成し、別のAIエージェントがAWS公式ドキュメントと照合しました。その照合で**記述の一部を公式ページで直接確認できなかった**教材が、下の${unC.length + unS.length}件（概念 ${unC.length}件、サービス ${unS.length}件）です。各教材の \`previousNote\` に、前回確認できなかった理由があります。

あなたには、前回とは独立した立場で、これらを公式ドキュメントと照合してもらいます。目的は「確認済みを増やすこと」ではなく、**正しく判定すること**です。

## 判定の基準（厳格に）

- 照合の対象: \`summary\`、\`decisionPoints\`、\`comparisons[].point\`、\`examPoints\` に含まれる**事実の主張**（数値・上限・名称・対応範囲・提供状況・「〜できない」などの否定）。「〜か」のような問いかけは対象外。
- **verified**: すべての事実の主張を、AWS公式ページの記述で**直接**裏付けられた。
- **corrected**: 誤り・古い記述・裏付けられない部分を直し、**直した後の記述**がすべて公式ページで直接裏付けられた。
- **unverified**: ページを取得できない、または記述の一部を直接確認できなかった。誤りと分かったが正しい内容を確認できない場合もこれにして、\`note\` に誤りの内容を書く。
- 次のものは裏付けとして**認めない**: あなたの記憶・一般知識、推論（「〜なので〜と考えられる」）、ページに書かれていないことからの否定（「記載がないので対応していない」）、ブログ・サードパーティのサイト、AWS re:Post。
- 根拠に使えるURLは https の \`docs.aws.amazon.com\` と \`aws.amazon.com\`（サブドメインを含む）だけです。
- **Webページを実際に取得できない環境の場合は、すべて unverified とし、note に「ページを取得できない環境」と書いてください。** 記憶から verified にしないでください。

## 書き換えるときの注意

- 文体は「〜する。」調（です・ます調にしない）、summary は1〜2文。元の長さと粒度を保つ。
- 試験で問われる判断に必要な内容に絞る。確認できない部分は**削って**確認できる範囲の記述にしてもよい（その場合 corrected）。
- 料金・上限値・名称など変わりやすい事実は、確認した時点の値を書く。
- \`usedIn\` は参考情報（その教材を使う問題のID）。問題本文は渡していません。

## 結果の書式

結果は **JSONファイル1つ**（ファイル名: \`unverified-materials.result.json\`）で返してください。**${unC.length + unS.length}件すべて**について1件ずつ書きます（省略しない）。

\`\`\`json
{
  "reviewer": "使ったAIのモデル名と版（例: ○○ 4.1）",
  "reviewedOn": "YYYY-MM-DD",
  "webAccess": true,
  "concepts": {
    "<概念ID>": {
      "status": "verified | corrected | unverified",
      "sources": ["実際に確認に使ったURL（1〜3件）"],
      "evidence": [{ "url": "上のURLのどれか", "quote": "裏付けになったページの文の引用（原文のまま、1〜2文）" }],
      "summary": "corrected のときだけ。修正後の文",
      "decisionPoints": ["corrected で直したときだけ。修正後の全項目"],
      "comparisons": [{ "serviceId": "元と同じID", "point": "corrected で直したときだけ。修正後の全項目" }],
      "note": "判定の理由。unverified なら確認できなかった箇所と理由、corrected なら何をなぜ直したか"
    }
  },
  "services": {
    "<サービスID>": {
      "status": "verified | corrected | unverified",
      "sources": ["..."],
      "evidence": [{ "url": "...", "quote": "..." }],
      "summary": "corrected のときだけ",
      "examPoints": ["corrected で直したときだけ。修正後の全項目"],
      "note": "..."
    }
  }
}
\`\`\`

- verified と corrected には、**事実の主張ごとに** \`evidence\` の引用を付けてください（引用は受け取り側で原文と照合します）。
- IDは変えないでください。\`comparisons\` の \`serviceId\` も元のIDのまま。
- JSONとして正しいこと（コメント・末尾のカンマなし）。

## 対象の教材

\`\`\`json
${json(items)}
\`\`\`
`;

// ---------- 2. 概念の階層 ----------
const cats = Object.values(H.categories);
const majors = cats.filter(c => c.depth === 0);
const kids = id => cats.filter(c => c.parentId === id);
const dist = id => { const d = {}; (H.primaryQids[id] || []).forEach(q => (d[domainOf[q]] = (d[domainOf[q]] || 0) + 1)); return d; };
const tree = majors.map(m => ({
  id: m.id, name: m.name, primaryQuestions: H.categoryQids[m.id].size,
  middle: kids(m.id).map(k => ({
    id: k.id, name: k.name, primaryQuestions: H.categoryQids[k.id].size,
    concepts: (k.members || []).map(cid => ({
      id: cid, name: C[cid].name, summary: C[cid].summary,
      primaryQuestions: (H.primaryQids[cid] || new Set()).size,
      wrongOptionRefs: (H.wrongRefQids[cid] || new Set()).size,
      examDomainsOfPrimaryQuestions: dist(cid),
    })),
  })),
}));
const md2 = `# 依頼: 学習概念の階層（大分類・中分類）のレビュー

作成日: ${today}　／　対象: AWS Certified Solutions Architect - Associate（SAA-C03）向けの非公式の学習ドリル「${config.title || 'quiz-drill'}」

## 背景

この学習ドリルは、${bank.length}問の各問題に「主に問う概念」（詳細概念、全${Object.keys(C).length}件）を登録し、利用者の解答から苦手な概念を判定します。判定には**異なる${H.minQuestions}問以上**の解答が必要ですが、詳細概念の多くは1〜2問にしか登録されていないため、単独では判定できません（判定できるのは ${H.detailRatio.judgeable}/${H.detailRatio.total}件）。

そこで詳細概念を**中分類**にまとめ、さらに**大分類**にまとめました（大分類 ${majors.length}、中分類 ${cats.length - majors.length}）。中分類の単位なら ${H.ratios.middle.judgeable}/${H.ratios.middle.total} の分類で判定できます。この階層はAIが1人で作ったもので、まだ誰もレビューしていません。

画面では「あなたは『○○（中分類名）』の問題で誤答が多い。復習を勧める」のように表示する想定です。**中分類は、学習者がその名前を見て何を復習すればよいか分かる、まとまった学習単位**である必要があります。

## レビューの観点

1. **所属**: 各詳細概念は、今の中分類に置くのが最も自然か。もっと適切な中分類があれば移動を提案する。
2. **まとまり**: 各中分類の中身は、1つの学習テーマとして筋が通っているか。無関係なものが混ざっていないか。分けるべきか、他と統合すべきか。
3. **名前**: 中分類・大分類の名前は、中身を正しく表し、学習者に分かるか。
4. **大分類**: 中分類の大分類への振り分けは妥当か。
5. **判定のしやすさ（従）**: 主問題数（\`primaryQuestions\`）が${H.minQuestions}未満の中分類は判定できない。ただし、**問題数を増やすためだけに意味の違うものを統合する提案はしないでください**。意味のまとまりを優先し、そのうえで統合しても自然なら提案してください。

## 守ってほしい前提

- 階層は「大分類 → 中分類 → 詳細概念」の3段（中分類の下に中分類は作らない）。
- 1つの詳細概念は、ちょうど1つの中分類に属する（重複所属はできない）。
- 詳細概念のIDと内容は変えない（このレビューの対象外）。
- 新しい分類のIDは、英小文字・数字・ハイフンのみ（ドット不可）。
- \`examDomainsOfPrimaryQuestions\` は、その概念を主に問う問題の試験分野（1: セキュア、2: 弾力性、3: 高パフォーマンス、4: コスト最適化）の内訳で、参考情報です。大分類は試験分野ではなく技術領域で切っています。

## 結果の書式

結果は **JSONファイル1つ**（ファイル名: \`concept-hierarchy.result.json\`）で返してください。

\`\`\`json
{
  "reviewer": "使ったAIのモデル名と版",
  "reviewedOn": "YYYY-MM-DD",
  "overall": "階層全体への評価（3〜5文）",
  "categoryAssessments": {
    "<すべての中分類と大分類のID>": { "verdict": "ok | issues", "comment": "issues のときは問題点" }
  },
  "moves": [
    { "conceptId": "詳細概念ID", "from": "今の中分類ID", "to": "移動先の中分類ID（新設なら newCategories のID）", "reason": "理由" }
  ],
  "renames": [
    { "categoryId": "分類ID", "newName": "新しい名前", "reason": "理由" }
  ],
  "merges": [
    { "categoryIds": ["統合する中分類ID", "..."], "newId": "統合後のID", "newName": "統合後の名前", "parentId": "大分類ID", "reason": "理由" }
  ],
  "splits": [
    { "categoryId": "分ける中分類ID", "into": [{ "newId": "...", "newName": "...", "members": ["詳細概念ID", "..."] }], "reason": "理由" }
  ],
  "newCategories": [
    { "id": "新しい分類ID", "name": "名前", "parentId": "大分類ID（大分類を新設するなら null）", "reason": "理由" }
  ],
  "parentChanges": [
    { "categoryId": "中分類ID", "fromParent": "今の大分類ID", "toParent": "新しい大分類ID", "reason": "理由" }
  ],
  "otherComments": ["上の書式に収まらない指摘"]
}
\`\`\`

- \`categoryAssessments\` は**すべての分類**について書いてください（${cats.length}件）。
- 提案がない項目は空の配列にしてください。
- \`splits\` の \`members\` は、元の中分類の詳細概念をすべて、どれか1つに割り当ててください。
- JSONとして正しいこと（コメント・末尾のカンマなし）。

## 現在の階層

\`primaryQuestions\` は、その分類（配下の概念のいずれか）を主に問う問題の数（同じ問題は1回だけ数える）。\`wrongOptionRefs\` は誤答の確認ポイントとして参照している問題の数で、主問題数が0の概念（${H.wrongOnly.length}件）は誤答の分析だけで使われます。

\`\`\`json
${json(tree)}
\`\`\`
`;

const readme = `# 他のAIへの検証依頼

\`node scripts/export-review-requests.js\` で生成した依頼ファイル（${today}時点のデータ）。依頼ファイルは1つで完結しているので、そのまま他のAIに渡す。

| 依頼ファイル | 内容 | 結果のファイル名 |
|---|---|---|
| [unverified-materials.md](unverified-materials.md) | 未検証の教材（概念 ${unC.length}件、サービス ${unS.length}件）の公式ドキュメントでの照合 | \`unverified-materials.result.json\` |
| [concept-hierarchy.md](concept-hierarchy.md) | 概念の階層（大分類 ${majors.length}、中分類 ${cats.length - majors.length}）のレビュー | \`concept-hierarchy.result.json\` |

- 結果は \`review-requests/results/\` に置く。複数のAIに頼んだ場合は \`unverified-materials.result.<モデル名>.json\` のように分ける。
- 結果は受け取った側で、引用の原文照合（照合）と提案の取捨（階層）をしてから反映する。そのまま確認済みにはしない。
- 反映したら \`learning-data-review-log.json\` に工程を追記し、検証と一覧の再生成をする（手順は quiz-learning-data スキル）。
- 依頼後に学習データを変えた場合は、依頼ファイルを再生成して差分に注意する。
`;

fs.mkdirSync(path.join(OUT, 'results'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'unverified-materials.md'), md1);
fs.writeFileSync(path.join(OUT, 'concept-hierarchy.md'), md2);
fs.writeFileSync(path.join(OUT, 'README.md'), readme);
fs.writeFileSync(path.join(OUT, 'results', '.gitkeep'), '');
console.log(`unverified-materials.md: 概念 ${unC.length} / サービス ${unS.length}（${Buffer.byteLength(md1)} bytes）`);
console.log(`concept-hierarchy.md: 大分類 ${majors.length} / 中分類 ${cats.length - majors.length} / 概念 ${Object.keys(H.conceptCategory).length}（${Buffer.byteLength(md2)} bytes）`);
