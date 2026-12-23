// 検証スクリプト・報告書生成スクリプト自体のテスト: node --test tests/validate.test.js
// 正常なデータでエラーが出ないこと、意図的に壊したデータでそれぞれのエラーが検出されることを確かめる。
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const { validate, analyzeHierarchy, compareRevisions, loadRoot, isRealDate } = require('../scripts/validate-learning-data.js');
const { buildReport } = require('../scripts/learning-data-review.js');

const ROOT = path.join(__dirname, '..');
const REAL = loadRoot(ROOT);
const TODAY = '2099-12-31'; // 実データの確認日が増えても失敗しないよう十分先の日付にする
const fresh = () => structuredClone(REAL);
const run = (data, opts = {}) => validate(data, { today: TODAY, ...opts });
// 壊したデータで、指定した文言を含むエラーが出ることを確かめる
const expectError = (data, needle, opts) => {
  const r = run(data, opts);
  assert.ok(r.errors.some(e => e.includes(needle)), `エラー「${needle}」が出ていない。出たエラー: ${JSON.stringify(r.errors)}`);
  return r;
};
const multiQ = d => d.bank.find(q => q.type === 'multi');
const singleQ = d => d.bank.find(q => q.type === 'single');
const firstUnverified = d => Object.values(d.concepts).find(c => !c.verifiedOn);
const firstVerified = d => Object.values(d.concepts).find(c => c.verifiedOn);
const middle = (d, id) => d.hierarchy.categories.find(c => c.id === id);

// ---- 正常系 ----
test('正常: 現在のデータはエラー0件（全問登録・全概念の分類を必須にしても）', () => {
  const r = run(fresh(), { requireAll: true });
  assert.deepStrictEqual(r.errors, []);
});

test('正常: 主問題が1〜2問の詳細概念・中分類はエラーにしない（情報として出すだけ）', () => {
  const r = run(fresh(), { requireAll: true });
  const H = r.stats.hierarchy;
  assert.ok(Object.values(H.primaryQids).some(s => s.size < H.minQuestions), '前提: 問題数の少ない詳細概念がある');
  assert.ok(r.info.some(m => m.includes('主問題が3問未満の中分類')));
  assert.deepStrictEqual(r.errors, []);
});

test('正常: 現在のコミットと直前のコミットの比較で revision の矛盾がない（Q073 は revision 2 で本文変更あり）', () => {
  const r = execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'validate-learning-data.js'), '--require-all', '--baseline-ref', 'HEAD~1'], { cwd: ROOT, encoding: 'utf8' });
  assert.match(r, /OK: エラー 0件/);
});

// ---- 問題データ ----
test('異常: 正解IDの重複', () => { const d = fresh(); const q = multiQ(d); q.correct.push(q.correct[0]); expectError(d, '正解IDの重複'); });
test('異常: 問題形式が不正', () => { const d = fresh(); singleQ(d).type = 'single-choice'; expectError(d, '問題形式 type が不正'); });
test('異常: 選択肢が2つ未満', () => { const d = fresh(); const q = singleQ(d); q.opts = q.opts.filter(o => q.correct.includes(o.id)); expectError(d, '選択肢が2つ未満'); });
test('異常: 選択肢の本文がない', () => { const d = fresh(); singleQ(d).opts[0].txt = ''; expectError(d, 'の本文がない'); });
test('異常: 単一選択に正解が2つ', () => { const d = fresh(); const q = singleQ(d); q.correct.push(q.opts.find(o => !q.correct.includes(o.id)).id); expectError(d, '単一選択の正解数が1でない'); });
test('異常: 正解がない', () => { const d = fresh(); singleQ(d).correct = []; expectError(d, '正解がない'); });
test('異常: 複数選択の正解が1つ', () => { const d = fresh(); const q = multiQ(d); q.correct = q.correct.slice(0, 1); q.choose = 1; expectError(d, '複数選択の正解が2つ未満'); });
test('異常: 複数選択の choose と正解数の不一致', () => { const d = fresh(); multiQ(d).choose += 1; expectError(d, 'choose と正解数が不一致'); });
test('異常: 複数選択の正解数が選択肢数以上', () => {
  const d = fresh(); const q = multiQ(d); q.correct = q.opts.map(o => o.id); q.choose = q.correct.length;
  expectError(d, '正解数が選択肢数以上');
});
test('異常: 正解IDが選択肢にない', () => { const d = fresh(); singleQ(d).correct = ['Z']; expectError(d, '正解IDが選択肢にない'); });

// ---- 設問別メタデータ ----
test('異常: primaryConceptIds の重複', () => { const d = fresh(); const m = d.meta.Q001; m.primaryConceptIds = [m.primaryConceptIds[0], m.primaryConceptIds[0]]; expectError(d, 'primaryConceptIds の重複'); });
test('異常: primaryServiceIds の重複', () => { const d = fresh(); const m = d.meta.Q001; m.primaryServiceIds.push(m.primaryServiceIds[0]); expectError(d, 'primaryServiceIds の重複'); });
test('異常: relatedServiceIds の重複', () => { const d = fresh(); const m = d.meta.Q001; m.relatedServiceIds.push(m.relatedServiceIds[0]); expectError(d, 'relatedServiceIds の重複'); });
test('異常: wrongOptions の conceptIds が空配列', () => { const d = fresh(); const m = d.meta.Q001; m.wrongOptions[Object.keys(m.wrongOptions)[0]].conceptIds = []; expectError(d, 'wrongOptions.A の conceptIds が空'); });
test('異常: missedCorrectOptions の conceptIds が空配列', () => {
  const d = fresh(); const q = multiQ(d); const mo = d.meta[q.qid].missedCorrectOptions; mo[q.correct[0]].conceptIds = [];
  expectError(d, `missedCorrectOptions.${q.correct[0]} の conceptIds が空`);
});
test('異常: conceptIds 内のIDの重複（誤答・選び忘れ）', () => {
  const d = fresh(); const v = Object.values(d.meta.Q001.wrongOptions)[0]; v.conceptIds = [v.conceptIds[0], v.conceptIds[0]];
  expectError(d, 'conceptIds の重複');
  const d2 = fresh(); const q = multiQ(d2); const w = d2.meta[q.qid].missedCorrectOptions[q.correct[0]]; w.conceptIds.push(w.conceptIds[0]);
  expectError(d2, `missedCorrectOptions.${q.correct[0]} の conceptIds の重複`);
});

// ---- 教材 ----
test('異常: verifiedOn が実在しない日付', () => {
  for (const bad of ['2026-02-30', '2026-13-01', '2026-00-10', '2026/12/01', '20261201']) {
    const d = fresh(); firstVerified(d).verifiedOn = bad; expectError(d, '実在する日付でない');
  }
  assert.ok(isRealDate('2024-02-29') && !isRealDate('2025-02-29'), 'うるう年の判定');
});
test('異常: verifiedOn が未来の日付', () => { const d = fresh(); firstVerified(d).verifiedOn = '2100-01-01'; expectError(d, '未来の日付'); });
test('異常: 未検証の教材に verificationNote がない', () => {
  const d = fresh(); delete firstUnverified(d).verificationNote; expectError(d, 'verificationNote');
  // 現在のデータに未確認のサービスがなくても成り立つよう、確認済みのサービスを未確認にしてから試す
  const d2 = fresh(); const s = Object.values(d2.services)[0]; s.verifiedOn = null; s.verificationNote = '  '; expectError(d2, 'verificationNote');
});

// ---- revision の整合性 ----
test('異常: 設問メタデータと問題の revision の不一致', () => { const d = fresh(); d.meta.Q001.revision = 2; expectError(d, 'revision 不一致'); });
test('revision: 正解を変えたのに revision が同じならエラー', () => {
  const old = fresh().bank, now = fresh().bank; const q = now.find(x => x.type === 'single');
  q.correct = [q.opts.find(o => !q.correct.includes(o.id)).id];
  const r = compareRevisions(old, now);
  assert.ok(r.errors.some(e => e.includes(q.qid) && e.includes('revision が 1 のまま')), JSON.stringify(r));
  expectError({ ...fresh(), bank: now, meta: fresh().meta }, 'revision が 1 のまま', { baseline: { bank: old, config: REAL.config } });
});
test('revision: 問題文だけの変更は警告、revision を上げれば警告なし', () => {
  const old = fresh().bank, now = fresh().bank; now[0].t += '（改）';
  assert.ok(compareRevisions(old, now).warnings.some(w => w.includes('文言が変わった')));
  now[0].revision = 2;
  const r = compareRevisions(old, now);
  assert.deepStrictEqual([r.errors, r.warnings], [[], []]);
});
test('revision: 下がったらエラー、変更なしで上げたら警告、2以上の増加・新問の revision も警告', () => {
  const base = fresh().bank.map(q => ({ ...q, revision: 2 }));
  assert.ok(compareRevisions(base, fresh().bank).errors.some(e => e.includes('revision が下がった')));
  const now = fresh().bank; now[0].revision = 3;
  const w = compareRevisions(fresh().bank, now).warnings;
  assert.ok(w.some(x => x.includes('同じなのに revision が上がった')) && w.some(x => x.includes('2以上増えた')));
  const added = [...fresh().bank, { ...fresh().bank[0], qid: 'Q999', revision: 2 }];
  assert.ok(compareRevisions(fresh().bank, added).warnings.some(x => x.includes('Q999') && x.includes('新しい問題')));
  assert.ok(compareRevisions(fresh().bank, fresh().bank.slice(1)).warnings.some(x => x.includes('削除された')));
});
test('revision: --expect-unchanged は解説の変更もエラーにする', () => {
  const old = fresh().bank; const d = fresh(); d.bank[0].exp += '追記';
  expectError(d, '旧データと内容が異なる', { baseline: { bank: old, config: REAL.config }, expectUnchanged: true });
  assert.deepStrictEqual(run(d, { baseline: { bank: old, config: REAL.config } }).errors, [], '比較だけなら解説の変更はエラーにしない');
});

// ---- 概念の階層 ----
test('異常: 分類IDの重複', () => { const d = fresh(); d.hierarchy.categories.push({ id: 'security', name: '重複', parentId: null }); expectError(d, '分類IDの重複'); });
test('異常: 親の分類が存在しない（参照整合性）', () => { const d = fresh(); middle(d, 'security-iam').parentId = 'no-such-major'; expectError(d, '親の分類 no-such-major が存在しない'); });
test('異常: 詳細概念が未登録（参照整合性）', () => { const d = fresh(); middle(d, 'security-iam').members.push('iam.no-such-concept'); expectError(d, '未登録の詳細概念 iam.no-such-concept'); });
test('異常: 循環参照', () => {
  const d = fresh();
  d.hierarchy.categories.find(c => c.id === 'security').parentId = 'security-iam';
  expectError(d, '分類の循環参照');
  const d2 = fresh(); d2.hierarchy.categories.find(c => c.id === 'storage').parentId = 'storage';
  expectError(d2, '自分自身を親にしている');
});
test('異常: 上位分類が設定されていない詳細概念（通常は警告、--require-all でエラー）', () => {
  const d = fresh(); const g = middle(d, 'security-iam'); const removed = g.members.shift();
  const r = run(d);
  assert.ok(r.warnings.some(w => w.includes('上位分類が設定されていない詳細概念 1件') && w.includes(removed)));
  assert.ok(!r.errors.some(e => e.includes('上位分類')));
  expectError(d, '上位分類が設定されていない詳細概念', { requireAll: true });
});
test('異常: 1つの詳細概念が複数の中分類に属する・同じ中分類に重複', () => {
  const d = fresh(); middle(d, 'networking-vpc').members.push('iam.ec2-role'); expectError(d, '複数の中分類に属している');
  const d2 = fresh(); const g = middle(d2, 'networking-vpc'); g.members.push(g.members[0]); expectError(d2, 'が重複して登録されている');
});
test('異常: 分類IDの形式・階層の深さ・大分類への直接登録', () => {
  const d = fresh(); d.hierarchy.categories.push({ id: 'iam.ec2-role', name: 'ドットあり', parentId: 'security' }); expectError(d, '分類IDの形式不正');
  const d2 = fresh(); d2.hierarchy.categories.push({ id: 'too-deep', name: '深すぎ', parentId: 'security-iam' }); expectError(d2, '階層が深すぎる');
  const d3 = fresh(); const iam = middle(d3, 'security-iam'); d3.hierarchy.categories.find(c => c.id === 'security').members = [iam.members.pop()];
  expectError(d3, '大分類に詳細概念を直接入れている');
});
test('集計: 分類ごとの主問題数は同じ問題を重複して数えない', () => {
  const data = {
    meta: {
      Q1: { primaryConceptIds: ['a.x', 'a.y'], wrongOptions: { B: { conceptIds: ['a.w'] } } },  // 同じ中分類の概念を2つもつ
      Q2: { primaryConceptIds: ['a.x'], wrongOptions: {} },
      Q3: { primaryConceptIds: ['b.z'], wrongOptions: {} },
    },
    concepts: { 'a.x': {}, 'a.y': {}, 'a.w': {}, 'b.z': {} },
    hierarchy: { categories: [
      { id: 'top', name: '大', parentId: null },
      { id: 'mid-a', name: '中A', parentId: 'top', members: ['a.x', 'a.y', 'a.w'] },
      { id: 'mid-b', name: '中B', parentId: 'top', members: ['b.z'] },
    ] },
  };
  const H = analyzeHierarchy(data, 3);
  assert.strictEqual(H.categoryQids['mid-a'].size, 2, 'Q1 は2つの概念をもつが1回');
  assert.strictEqual(H.categoryQids.top.size, 3);
  assert.deepStrictEqual(H.wrongOnly, ['a.w'], '誤答分析専用の概念');
  assert.deepStrictEqual(H.ratios, { major: { judgeable: 1, total: 1 }, middle: { judgeable: 0, total: 2 } });
});
test('異常: 判定に必要な問題数がある中分類の割合が下限を下回る', () => {
  expectError(fresh(), 'を下回る', { minJudgeableRatio: 0.99 });
  assert.deepStrictEqual(run(fresh(), { minJudgeableRatio: 0.5 }).errors, []);
});

// ---- レビュー記録 ----
test('異常: レビュー記録の修正件数の内訳が合計と合わない・日付や件数が不正・id の重複', () => {
  const d = fresh(); const s = d.reviewLog.steps.find(x => x.fixBreakdown); s.fixes += 1; expectError(d, 'fixBreakdown の合計');
  const d2 = fresh(); d2.reviewLog.steps[0].date = '2026-11-31'; expectError(d2, 'date が実在する日付でない');
  const d3 = fresh(); d3.reviewLog.steps[0].agents = -1; expectError(d3, 'agents は0以上の整数');
  const d4 = fresh(); d4.reviewLog.steps.push({ ...d4.reviewLog.steps[0] }); expectError(d4, 'id の重複');
});

// ---- 報告書 ----
test('報告書: 作業実績はレビュー記録から作られ、固定の数値をもたない', () => {
  const d = fresh();
  d.reviewLog = { steps: [{ id: 'x', name: 'テスト工程', date: '2026-01-02', actor: 'テスト', agents: 5, fixes: 3, fixBreakdown: { 甲: 1, 乙: 2 }, summary: '要約' }] };
  const md = buildReport(d);
  assert.match(md, /1工程、AIエージェントの延べ数 5、修正 3件、最終作業日 2026-01-02/);
  assert.match(md, /\| 2026-01-02 \| テスト工程 \| テスト \| 5 \|/);
  assert.ok(!md.includes('独立レビュー'), '実際の記録の工程名が混ざっていない');
  assert.match(md, /別のモデルによる確認はしていない/, '別モデルの工程がなければ、していないと書く');
  d.reviewLog.steps.push({ id: 'y', name: '別モデル工程', date: '2026-01-03', actor: 'テスト', reviewerModel: 'Model-X', agents: 0, fixes: 1, rejected: 4, summary: '要約' });
  const md2 = buildReport(d);
  assert.match(md2, /別のモデルによる確認は 別モデル工程（Model-X、2026-01-03） だけ/);
  assert.ok(!md2.includes('別のモデルによる確認はしていない'), '別モデルの工程があるのに「していない」と書かない');
  assert.match(md2, /不採用にした提案: 別モデル工程 4件/);
  d.reviewLog = null;
  assert.match(buildReport(d), /レビュー記録（`learning-data-review-log.json`）がないため/);
});
test('報告書: 階層の対応表・分類ごとの主問題数・判定可能な割合・誤答分析専用の概念数・未検証教材の一覧を含む', () => {
  const md = buildReport(fresh());
  const r = run(fresh());
  const H = r.stats.hierarchy;
  assert.match(md, /## 2\.1 分類ごとの主問題数|### 2\.1 分類ごとの主問題数/);
  assert.match(md, /### 2\.2 大分類・中分類・詳細概念の対応表/);
  assert.ok(md.includes(`| 中分類 | ${H.ratios.middle.judgeable}/${H.ratios.middle.total}`));
  assert.ok(md.includes(`誤答分析専用の概念（主概念として登録された問題がなく、誤答・選び忘れのメッセージからだけ参照される）: ${H.wrongOnly.length}件`));
  const unC = Object.values(REAL.concepts).filter(c => !c.verifiedOn).length, unS = Object.values(REAL.services).filter(s => !s.verifiedOn).length;
  assert.ok(md.includes(`## 6. 未検証教材の一覧（公式資料で確認できなかったもの：概念 ${unC}件、サービス ${unS}件）`));
  Object.keys(REAL.concepts).forEach(id => assert.ok(md.includes(`| ${id} |`), `対応表に ${id} がない`));
});

// ---- コマンドライン ----
test('コマンドライン: 壊したデータのフォルダを --root に渡すと終了コード1でエラーを表示する', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'quiz-validate-'));
  ['quiz-data.js', 'quiz-learning-data.js', 'quiz-learning-hierarchy.js', 'learning-data-review-log.json'].forEach(f => fs.copyFileSync(path.join(ROOT, f), path.join(dir, f)));
  const script = path.join(ROOT, 'scripts', 'validate-learning-data.js');
  const ok = spawnSync(process.execPath, [script, '--root', dir, '--require-all'], { encoding: 'utf8' });
  assert.strictEqual(ok.status, 0, ok.stdout);
  const p = path.join(dir, 'quiz-data.js');
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace("type:'single'", "type:'singel'"));
  const ng = spawnSync(process.execPath, [script, '--root', dir], { encoding: 'utf8' });
  assert.strictEqual(ng.status, 1);
  assert.match(ng.stdout, /エラー: Q\d+: 問題形式 type が不正 \(singel\)/);
  assert.match(ng.stdout, /NG: エラー/);
  fs.rmSync(dir, { recursive: true, force: true });
});

// ---- 概念の図 ----
const firstDiagram = d => Object.values(d.diagrams)[0];
test('図: 存在しない概念の図はエラー', () => { const d = fresh(); d.diagrams['no.such-concept'] = structuredClone(firstDiagram(d)); expectError(d, '概念 no.such-concept が CONCEPT_MASTER にない'); });
test('図: 矢印の参照先ノードがないとエラー', () => { const d = fresh(); firstDiagram(d).edges[0].to = 'ghost'; expectError(d, 'to のノード ghost がない'); });
test('図: ノードIDの重複はエラー', () => { const d = fresh(); const g = firstDiagram(d); g.nodes.push({ ...g.nodes[0] }); expectError(d, 'ノードIDの重複'); });
test('図: 範囲からはみ出す箱はエラー', () => { const d = fresh(); const g = firstDiagram(d); g.nodes[0].x = g.width; expectError(d, 'からはみ出す'); });
test('図: kind の不正はエラー', () => { const d = fresh(); firstDiagram(d).nodes[0].kind = 'icon'; expectError(d, 'kind が不正 (icon)'); });
test('図: 許可されていない出典URLはエラー', () => { const d = fresh(); firstDiagram(d).sources = ['https://example.com/']; expectError(d, '許可されていないURL'); });
test('図: 未確認なのに理由がないとエラー', () => { const d = fresh(); const g = firstDiagram(d); g.verifiedOn = null; delete g.verificationNote; expectError(d, 'verificationNote'); });
const firstTable = d => Object.values(d.tables)[0];
test('表: 存在しない概念の表はエラー', () => { const d = fresh(); d.tables['no.such-concept'] = structuredClone(firstTable(d)); expectError(d, '表 no.such-concept: 概念 no.such-concept が CONCEPT_MASTER にない'); });
test('表: セル数が列数と違うとエラー', () => { const d = fresh(); firstTable(d).rows[0].pop(); expectError(d, 'セル数が列数'); });
test('表: 空のセルはエラー', () => { const d = fresh(); firstTable(d).rows[0][1] = ' '; expectError(d, '空のセルがある'); });
test('表: 列が1つだけはエラー', () => { const d = fresh(); firstTable(d).columns = ['x']; expectError(d, 'columns は2列以上'); });
test('表: 許可されていない出典URLはエラー', () => { const d = fresh(); firstTable(d).sources = ['https://example.com/']; expectError(d, '許可されていないURL'); });
test('表: 未確認なのに理由がないとエラー', () => { const d = fresh(); const t = firstTable(d); t.verifiedOn = null; delete t.verificationNote; expectError(d, 'verificationNote'); });
test('図: 説明文がないとエラー', () => { const d = fresh(); delete firstDiagram(d).caption; expectError(d, 'caption'); });
