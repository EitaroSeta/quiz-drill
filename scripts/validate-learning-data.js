// 学習データの整合性検証（npm不要）
//   node scripts/validate-learning-data.js                  … 登録済みの問題だけを検証（未登録・未分類は警告）
//   node scripts/validate-learning-data.js --require-all    … 全問のタグ登録と全概念の分類を必須にする
//   --baseline <旧quiz-data.js> / --baseline-ref <gitの参照>  … 旧データと比べて revision の整合性を確認
//        （正解・形式・選択肢IDが変わったのに revision が同じならエラー。本文・選択肢の文言だけの変更は警告）
//   --expect-unchanged    … 上記に加え、qid/revision 以外の問題データと出題・採点の設定が変わっていないことを確認
//   --min-judgeable-ratio <0〜1> … 弱点判定に必要な問題数がある中分類の割合の下限（下回るとエラー。省略時は表示のみ）
//   --root <フォルダ>      … 検証するデータのフォルダ（既定はこのリポジトリ。テストで不正なデータを検証するのに使う）
// require して validate() を呼ぶこともできる（tests/validate.test.js）。
'use strict';
const fs = require('fs');
const path = require('path');
const { isSafeAwsUrl, SETTINGS } = require('../quiz-learning.js');

const ID_RE = /^[a-z0-9][a-z0-9.-]*$/;
const CATEGORY_ID_RE = /^[a-z0-9][a-z0-9-]*$/; // 詳細概念のIDと重ならないようドットを使わない
const DIFFICULTIES = ['basic', 'standard', 'applied', 'hard', 'unknown'];
const TYPES = ['single', 'multi'];
const MIN_QUESTIONS = SETTINGS.minQuestionsForJudge;

// ---- 読み込み ----
const evalConsts = (file, names) => new Function(fs.readFileSync(file, 'utf8') + `;return {${names.join(',')}};`)();
function loadRoot(root) {
  const p = f => path.join(root, f);
  const { QUIZ_CONFIG, QUESTION_BANK } = evalConsts(p('quiz-data.js'), ['QUIZ_CONFIG', 'QUESTION_BANK']);
  const L = evalConsts(p('quiz-learning-data.js'), ['QUIZ_LEARNING_META', 'CONCEPT_MASTER', 'SERVICE_MASTER']);
  const hierarchy = fs.existsSync(p('quiz-learning-hierarchy.js')) ? evalConsts(p('quiz-learning-hierarchy.js'), ['CONCEPT_HIERARCHY']).CONCEPT_HIERARCHY : null;
  const diagrams = fs.existsSync(p('quiz-diagrams.js')) ? evalConsts(p('quiz-diagrams.js'), ['CONCEPT_DIAGRAMS']).CONCEPT_DIAGRAMS : null;
  const tables = fs.existsSync(p('quiz-tables.js')) ? evalConsts(p('quiz-tables.js'), ['CONCEPT_TABLES']).CONCEPT_TABLES : null;
  const reviewLog = fs.existsSync(p('learning-data-review-log.json')) ? JSON.parse(fs.readFileSync(p('learning-data-review-log.json'), 'utf8')) : null;
  return { config: QUIZ_CONFIG, bank: QUESTION_BANK, meta: L.QUIZ_LEARNING_META, concepts: L.CONCEPT_MASTER, services: L.SERVICE_MASTER, hierarchy, reviewLog, diagrams, tables };
}
const loadQuizDataFile = file => { const d = evalConsts(file, ['QUIZ_CONFIG', 'QUESTION_BANK']); return { config: d.QUIZ_CONFIG, bank: d.QUESTION_BANK }; };

// ---- 部品 ----
const dups = arr => [...new Set(arr.filter((x, i) => arr.indexOf(x) !== i))];
// 実在する日付か（2026-02-30 などを弾く）
function isRealDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}
const todayStr = () => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };

// ---- 概念の階層の集計（検証と報告書で共用） ----
// 返り値: categories（id→{...,depth,children}）、conceptCategory（概念→中分類）、
//         primaryQids（概念→主概念として登録した問題の集合）、categoryQids（分類→主問題の集合。同じ問題は1回だけ数える）、
//         wrongOnly（誤答・選び忘れでだけ参照される概念）、ratios（判定に必要な問題数がある割合）
function analyzeHierarchy(data, minQuestions = MIN_QUESTIONS) {
  const { meta, concepts, hierarchy } = data;
  const primaryQids = {}, wrongRefQids = {};
  Object.entries(meta || {}).forEach(([qid, m]) => {
    (m.primaryConceptIds || []).forEach(c => (primaryQids[c] = primaryQids[c] || new Set()).add(qid));
    [...Object.values(m.wrongOptions || {}), ...Object.values(m.missedCorrectOptions || {})]
      .forEach(v => (v.conceptIds || []).forEach(c => (wrongRefQids[c] = wrongRefQids[c] || new Set()).add(qid)));
  });
  const wrongOnly = Object.keys(concepts).filter(c => !primaryQids[c] && wrongRefQids[c]);
  const unreferenced = Object.keys(concepts).filter(c => !primaryQids[c] && !wrongRefQids[c]);
  const res = { primaryQids, wrongRefQids, wrongOnly, unreferenced, categories: {}, conceptCategory: {}, categoryQids: {}, cycles: [], ratios: null, minQuestions };
  const detailJudgeable = Object.keys(concepts).filter(c => (primaryQids[c] || new Set()).size >= minQuestions).length;
  res.detailRatio = { judgeable: detailJudgeable, total: Object.keys(concepts).length };
  if (!hierarchy || !Array.isArray(hierarchy.categories)) return res;

  const cats = res.categories;
  hierarchy.categories.forEach(c => { if (c && c.id && !cats[c.id]) cats[c.id] = { ...c, children: [] }; });
  Object.values(cats).forEach(c => { if (c.parentId && cats[c.parentId]) cats[c.parentId].children.push(c.id); });
  // 深さ（大分類=0、中分類=1）。循環は検出して記録する
  Object.values(cats).forEach(c => {
    const seen = [c.id]; let cur = c, depth = 0;
    while (cur.parentId) {
      if (seen.includes(cur.parentId)) { const cyc = seen.slice(seen.indexOf(cur.parentId)).sort().join(' → '); if (!res.cycles.includes(cyc)) res.cycles.push(cyc); depth = null; break; }
      cur = cats[cur.parentId]; if (!cur) { depth = null; break; }
      seen.push(cur.id); depth++;
    }
    c.depth = depth;
  });
  Object.values(cats).forEach(c => (c.members || []).forEach(m => { if (!(m in res.conceptCategory)) res.conceptCategory[m] = c.id; }));
  // 分類ごとの主問題数: 配下の詳細概念を主概念にもつ問題の集合（1問が同じ分類の概念を複数もっていても1回）
  const ancestors = id => { const out = []; let cur = cats[id]; const seen = new Set(); while (cur && !seen.has(cur.id)) { seen.add(cur.id); out.push(cur.id); cur = cats[cur.parentId]; } return out; };
  Object.keys(cats).forEach(id => (res.categoryQids[id] = new Set()));
  Object.entries(res.conceptCategory).forEach(([c, catId]) => ancestors(catId).forEach(a => (primaryQids[c] || []).forEach(q => res.categoryQids[a].add(q))));
  const ratio = depth => { const list = Object.values(cats).filter(c => c.depth === depth); return { judgeable: list.filter(c => res.categoryQids[c.id].size >= minQuestions).length, total: list.length }; };
  res.ratios = { major: ratio(0), middle: ratio(1) };
  return res;
}

// ---- revision の整合性（旧データとの比較） ----
function compareRevisions(oldBank, newBank) {
  const errors = [], warnings = [];
  if (!oldBank.every(q => q.qid)) { warnings.push('旧データに qid のない問題があるため、revision の比較はできない'); return { errors, warnings }; }
  const byId = Object.fromEntries(newBank.map(q => [q.qid, q]));
  const answerKey = q => JSON.stringify({ type: q.type, choose: q.choose ?? null, correct: [...(q.correct || [])].sort(), optIds: (q.opts || []).map(o => o.id).sort() });
  const textKey = q => JSON.stringify({ t: q.t, opts: [...(q.opts || [])].sort((a, b) => String(a.id).localeCompare(String(b.id))).map(o => [o.id, o.txt]) });
  oldBank.forEach(o => {
    const n = byId[o.qid];
    if (!n) { warnings.push(`${o.qid}: 旧データにある問題が削除された（qid は欠番として残し、再利用しない）`); return; }
    const ro = o.revision, rn = n.revision;
    if (rn < ro) { errors.push(`${o.qid}: revision が下がった (${ro} → ${rn})`); return; }
    const answerChanged = answerKey(o) !== answerKey(n), textChanged = textKey(o) !== textKey(n);
    if (rn === ro) {
      if (answerChanged) errors.push(`${o.qid}: 正解・形式・選択肢IDが変わったのに revision が ${ro} のまま`);
      else if (textChanged) warnings.push(`${o.qid}: 問題文か選択肢の文言が変わったが revision は ${ro} のまま（問題の要求や選択肢の意味が変わったなら revision を上げる）`);
    } else {
      if (!answerChanged && !textChanged) warnings.push(`${o.qid}: 問題文・選択肢・正解が同じなのに revision が上がった (${ro} → ${rn})。過去の解答が旧版として分析から外れる`);
      if (rn - ro > 1) warnings.push(`${o.qid}: revision が2以上増えた (${ro} → ${rn})`);
    }
  });
  const oldIds = new Set(oldBank.map(q => q.qid));
  newBank.filter(q => !oldIds.has(q.qid)).forEach(q => { if (q.revision !== 1) warnings.push(`${q.qid}: 新しい問題の revision が1でない (${q.revision})`); });
  return { errors, warnings };
}

// ---- 検証の本体 ----
// data: loadRoot() の返り値。opts: { requireAll, baseline: {config, bank}, expectUnchanged, minJudgeableRatio, today }
function validate(data, opts = {}) {
  const { config, bank: QUESTION_BANK, meta: META, concepts: CONCEPTS, services: SERVICES, hierarchy, reviewLog, diagrams, tables } = data;
  const today = opts.today || todayStr();
  const errors = [], warnings = [], info = [];
  const err = m => errors.push(m), warn = m => warnings.push(m);

  // ---- 問題データ ----
  if (!config.quizId || !ID_RE.test(config.quizId)) err('QUIZ_CONFIG.quizId が未設定または形式不正');
  const bank = {};
  QUESTION_BANK.forEach((q, i) => {
    const at = q.qid || `QUESTION_BANK[${i}]`;
    if (!/^Q\d{3,}$/.test(q.qid || '')) err(`QUESTION_BANK[${i}]: qid の形式不正 (${q.qid})`);
    if (bank[q.qid]) err(`QUESTION_BANK[${i}]: qid 重複 ${q.qid}`);
    bank[q.qid] = q;
    if (!Number.isInteger(q.revision) || q.revision < 1) err(`${at}: revision は1以上の整数`);
    if (config.domains && !(q.d in config.domains)) err(`${at}: 分野 d=${q.d} が QUIZ_CONFIG.domains にない`);
    if (!TYPES.includes(q.type)) err(`${at}: 問題形式 type が不正 (${q.type})。'single' か 'multi'`);
    const optsArr = Array.isArray(q.opts) ? q.opts : [];
    if (optsArr.length < 2) err(`${at}: 選択肢が2つ未満 (${optsArr.length})`);
    optsArr.forEach((o, j) => { if (!o || typeof o.id !== 'string' || !o.id) err(`${at}: 選択肢${j + 1}の id がない`); else if (!o.txt) err(`${at}: 選択肢 ${o.id} の本文がない`); });
    const ids = optsArr.map(o => o && o.id);
    if (dups(ids).length) err(`${at}: 選択肢IDの重複 ${dups(ids).join(',')}`);
    const correct = Array.isArray(q.correct) ? q.correct : [];
    if (!correct.length) err(`${at}: 正解がない`);
    if (dups(correct).length) err(`${at}: 正解IDの重複 ${dups(correct).join(',')}`);
    if (!correct.every(c => ids.includes(c))) err(`${at}: 正解IDが選択肢にない`);
    const nCorrect = new Set(correct).size;
    if (q.type === 'single') {
      if (correct.length !== 1) err(`${at}: 単一選択の正解数が1でない (${correct.length})`);
      if (q.choose !== undefined) warn(`${at}: 単一選択に choose がある（無視される）`);
    }
    if (q.type === 'multi') {
      if (nCorrect < 2) err(`${at}: 複数選択の正解が2つ未満 (${nCorrect})`);
      if (!Number.isInteger(q.choose)) err(`${at}: 複数選択に choose（選ぶ数）がない`);
      else if (q.choose !== correct.length) err(`${at}: choose と正解数が不一致 (choose ${q.choose} / 正解 ${correct.length})`);
      if (nCorrect >= optsArr.length && optsArr.length) err(`${at}: 正解数が選択肢数以上 (正解 ${nCorrect} / 選択肢 ${optsArr.length})`);
    }
  });

  // ---- マスター ----
  const checkSources = (where, obj) => {
    if (!Array.isArray(obj.sources) || obj.sources.length === 0) err(`${where}: sources がない`);
    else obj.sources.forEach(u => { if (!isSafeAwsUrl(u)) err(`${where}: 許可されていないURL ${u}`); });
    if (obj.verifiedOn !== null) {
      if (!isRealDate(obj.verifiedOn)) err(`${where}: verifiedOn が実在する日付でない (${obj.verifiedOn})。null か YYYY-MM-DD`);
      else if (obj.verifiedOn > today) err(`${where}: verifiedOn が未来の日付 (${obj.verifiedOn})`);
    } else if (typeof obj.verificationNote !== 'string' || !obj.verificationNote.trim()) err(`${where}: 未検証（verifiedOn が null）なのに verificationNote（確認できなかった理由）がない`);
  };
  Object.entries(SERVICES).forEach(([id, s]) => {
    if (!ID_RE.test(id)) err(`service ${id}: ID形式不正`);
    if (!s.name || !s.summary) err(`service ${id}: name/summary がない`);
    checkSources(`service ${id}`, s);
  });
  Object.entries(CONCEPTS).forEach(([id, c]) => {
    if (!ID_RE.test(id)) err(`concept ${id}: ID形式不正`);
    if (!c.name || !c.summary) err(`concept ${id}: name/summary がない`);
    (c.serviceIds || []).forEach(s => { if (!SERVICES[s]) err(`concept ${id}: 未登録のサービス ${s}`); });
    (c.comparisons || []).forEach(x => { if (!SERVICES[x.serviceId]) err(`concept ${id}: 比較先の未登録サービス ${x.serviceId}`); });
    checkSources(`concept ${id}`, c);
  });

  // ---- 設問別メタデータ ----
  const usedConcepts = new Set(), usedServices = new Set();
  Object.entries(META).forEach(([qid, m]) => {
    const q = bank[qid];
    if (!q) { err(`meta ${qid}: 問題が存在しない`); return; }
    if (m.revision !== q.revision) err(`meta ${qid}: revision 不一致 (meta ${m.revision} / 問題 ${q.revision})`);
    if (!DIFFICULTIES.includes(m.difficulty)) err(`meta ${qid}: difficulty 不正`);
    const pc = m.primaryConceptIds || [];
    if (pc.length < 1 || pc.length > 3) err(`meta ${qid}: primaryConceptIds は1〜3件`);
    if (dups(pc).length) err(`meta ${qid}: primaryConceptIds の重複 ${dups(pc).join(',')}`);
    const ps = m.primaryServiceIds || [], rs = m.relatedServiceIds || [];
    if (dups(ps).length) err(`meta ${qid}: primaryServiceIds の重複 ${dups(ps).join(',')}`);
    if (dups(rs).length) err(`meta ${qid}: relatedServiceIds の重複 ${dups(rs).join(',')}`);
    const conceptRef = (cid, where) => { usedConcepts.add(cid); if (!ID_RE.test(cid)) err(`meta ${qid} ${where}: ID形式不正 ${cid}`); if (!CONCEPTS[cid]) err(`meta ${qid} ${where}: 未登録の概念 ${cid}`); };
    pc.forEach(c => conceptRef(c, 'primaryConceptIds'));
    ps.forEach(s => { usedServices.add(s); if (!SERVICES[s]) err(`meta ${qid}: 未登録の主要サービス ${s}`); if (!rs.includes(s)) err(`meta ${qid}: 主要サービス ${s} が relatedServiceIds にない`); });
    rs.forEach(s => { usedServices.add(s); if (!SERVICES[s]) err(`meta ${qid}: 未登録の関連サービス ${s}`); });
    const ids = (q.opts || []).map(o => o.id);
    const wrongIds = ids.filter(x => !(q.correct || []).includes(x));
    const wo = m.wrongOptions || {}, mo = m.missedCorrectOptions || {};
    const checkMapping = (field, k, v) => {
      const cids = (v && v.conceptIds) || [];
      if (!Array.isArray(cids) || !cids.length) err(`meta ${qid}: ${field}.${k} の conceptIds が空`);
      if (dups(cids).length) err(`meta ${qid}: ${field}.${k} の conceptIds の重複 ${dups(cids).join(',')}`);
      cids.forEach(c => conceptRef(c, `${field}.${k}`));
      if (!v || !v.message) err(`meta ${qid}: ${field}.${k} に message がない`);
    };
    Object.keys(wo).forEach(k => { if (!wrongIds.includes(k)) err(`meta ${qid}: wrongOptions のキー ${k} が誤答の選択肢でない`); });
    wrongIds.forEach(k => { if (!wo[k]) err(`meta ${qid}: 誤答 ${k} のマッピングがない`); });
    Object.entries(wo).forEach(([k, v]) => checkMapping('wrongOptions', k, v));
    if (q.type === 'multi') {
      Object.keys(mo).forEach(k => { if (!(q.correct || []).includes(k)) err(`meta ${qid}: missedCorrectOptions のキー ${k} が正解でない`); });
      (q.correct || []).forEach(k => { if (!mo[k]) err(`meta ${qid}: 正解 ${k} の選び忘れマッピングがない`); });
      Object.entries(mo).forEach(([k, v]) => checkMapping('missedCorrectOptions', k, v));
    } else if (Object.keys(mo).length) err(`meta ${qid}: 単一選択に missedCorrectOptions がある`);
    [...Object.values(wo), ...Object.values(mo)].forEach(v => {
      if (/理解不足|わかっていない|間違いです/.test((v && v.message) || '')) warn(`meta ${qid}: 断定的なメッセージ「${v.message}」`);
    });
  });
  Object.keys(CONCEPTS).forEach(c => { if (!usedConcepts.has(c)) warn(`concept ${c}: どの設問からも参照されていない`); });
  Object.keys(SERVICES).forEach(s => { if (!usedServices.has(s) && !Object.values(CONCEPTS).some(c => (c.serviceIds || []).includes(s))) warn(`service ${s}: どこからも参照されていない`); });

  const tagged = Object.keys(META).filter(k => bank[k]).length;
  const untagged = QUESTION_BANK.length - tagged;
  if (untagged > 0) (opts.requireAll ? err : warn)(`タグ未登録の問題 ${untagged}問（登録 ${tagged}/${QUESTION_BANK.length}）`);
  const unverifiedC = Object.values(CONCEPTS).filter(c => !c.verifiedOn).length;
  const unverifiedS = Object.values(SERVICES).filter(s => !s.verifiedOn).length;
  if (unverifiedC || unverifiedS) warn(`公式資料で未確認の教材: 概念 ${unverifiedC}/${Object.keys(CONCEPTS).length}、サービス ${unverifiedS}/${Object.keys(SERVICES).length}（公開用の確定版には含めない）`);

  // ---- 概念の階層 ----
  const H = analyzeHierarchy(data);
  if (hierarchy) {
    const list = Array.isArray(hierarchy.categories) ? hierarchy.categories : [];
    if (!Array.isArray(hierarchy.categories)) err('CONCEPT_HIERARCHY.categories が配列でない');
    const catIds = list.map(c => c && c.id);
    dups(catIds).forEach(id => err(`分類 ${id}: 分類IDの重複`));
    list.forEach((c, i) => {
      const at = `分類 ${c && c.id ? c.id : `categories[${i}]`}`;
      if (!c || !c.id || !CATEGORY_ID_RE.test(c.id)) { err(`${at}: 分類IDの形式不正（英小文字・数字・ハイフンのみ。ドットは使わない）`); return; }
      if (CONCEPTS[c.id]) err(`${at}: 分類IDが詳細概念のIDと重なる`);
      if (!c.name) err(`${at}: name がない`);
      if (c.parentId === c.id) err(`${at}: 自分自身を親にしている`);
      else if (c.parentId != null && !catIds.includes(c.parentId)) err(`${at}: 親の分類 ${c.parentId} が存在しない`);
      const node = H.categories[c.id];
      if (node && node.depth != null && node.depth > 1) err(`${at}: 階層が深すぎる（大分類→中分類→詳細概念の3階層まで）`);
      const members = c.members || [];
      if (c.members !== undefined && !Array.isArray(c.members)) err(`${at}: members が配列でない`);
      if (members.length && node && node.depth === 0) err(`${at}: 大分類に詳細概念を直接入れている（中分類に入れる）`);
      if (members.length && node && node.children.length) err(`${at}: 下位の分類と詳細概念の両方をもっている`);
      if (node && node.depth === 1 && !members.length) warn(`${at}: 詳細概念が1つもない中分類`);
      if (node && node.depth === 0 && !node.children.length) warn(`${at}: 中分類が1つもない大分類`);
      dups(members).forEach(m => err(`${at}: 詳細概念 ${m} が重複して登録されている`));
      members.forEach(m => { if (!CONCEPTS[m]) err(`${at}: 未登録の詳細概念 ${m}`); });
    });
    H.cycles.forEach(cyc => err(`分類の循環参照: ${cyc}`));
    const owners = {};
    list.forEach(c => c && (c.members || []).forEach(m => (owners[m] = owners[m] || new Set()).add(c.id)));
    Object.entries(owners).forEach(([m, s]) => { if (s.size > 1) err(`詳細概念 ${m}: 複数の中分類に属している (${[...s].join(', ')})`); });
    const unassigned = Object.keys(CONCEPTS).filter(c => !owners[c]);
    if (unassigned.length) (opts.requireAll ? err : warn)(`上位分類が設定されていない詳細概念 ${unassigned.length}件: ${unassigned.join(', ')}`);
    // 分類ごとの主問題数と判定可能な割合（問題数の少ない詳細概念・分類はエラーにしない）
    if (H.ratios) {
      const pct = r => (r.total ? Math.round(r.judgeable / r.total * 100) : 0);
      info.push(`弱点判定に必要な主問題数（異なる${H.minQuestions}問以上）がある分類: 大分類 ${H.ratios.major.judgeable}/${H.ratios.major.total}（${pct(H.ratios.major)}%）、中分類 ${H.ratios.middle.judgeable}/${H.ratios.middle.total}（${pct(H.ratios.middle)}%）、詳細概念 ${H.detailRatio.judgeable}/${H.detailRatio.total}（${pct(H.detailRatio)}%）`);
      const small = Object.values(H.categories).filter(c => c.depth === 1 && H.categoryQids[c.id].size < H.minQuestions);
      if (small.length) info.push(`主問題が${H.minQuestions}問未満の中分類: ${small.map(c => `${c.id}(${H.categoryQids[c.id].size}問)`).join(', ')}`);
      if (typeof opts.minJudgeableRatio === 'number' && H.ratios.middle.total && H.ratios.middle.judgeable / H.ratios.middle.total < opts.minJudgeableRatio)
        err(`判定に必要な問題数がある中分類の割合 ${pct(H.ratios.middle)}% が下限 ${Math.round(opts.minJudgeableRatio * 100)}% を下回る`);
    }
  } else warn('概念の階層（quiz-learning-hierarchy.js）がない');
  info.push(`誤答分析専用の概念（主概念として登録された問題がなく、誤答・選び忘れでだけ参照される）: ${H.wrongOnly.length}件`);

  // ---- 概念の図（quiz-diagrams.js） ----
  if (diagrams) {
    const AREA_KINDS = ['vpc', 'public', 'private', 'az', 'onprem', 'aws', 'plain'];
    const NODE_KINDS = ['compute', 'network', 'endpoint', 'storage', 'db', 'service', 'external'];
    const num = v => typeof v === 'number' && Number.isFinite(v);
    Object.entries(diagrams).forEach(([id, d]) => {
      const at = `図 ${id}`;
      if (!CONCEPTS[id]) err(`${at}: 概念 ${id} が CONCEPT_MASTER にない`);
      if (!d || typeof d.title !== 'string' || !d.title.trim()) err(`${at}: title がない`);
      if (!d || !d.caption) err(`${at}: caption（図の説明文）がない`);
      if (!d || !num(d.width) || !num(d.height) || d.width <= 0 || d.height <= 0) { err(`${at}: width/height が正の数でない`); return; }
      const inside = (o, where) => {
        if (![o.x, o.y, o.w, o.h].every(num) || o.w <= 0 || o.h <= 0) err(`${where}: x/y/w/h が不正`);
        else if (o.x < 0 || o.y < 0 || o.x + o.w > d.width || o.y + o.h > d.height) err(`${where}: 図の範囲（${d.width}×${d.height}）からはみ出す`);
      };
      (Array.isArray(d.areas) ? d.areas : []).forEach((a, i) => {
        inside(a, `${at} areas[${i}]`);
        if (!AREA_KINDS.includes(a.kind)) err(`${at} areas[${i}]: kind が不正 (${a.kind})`);
        if (!a.label) err(`${at} areas[${i}]: label がない`);
      });
      const nodes = Array.isArray(d.nodes) ? d.nodes : [];
      if (!nodes.length) err(`${at}: nodes がない`);
      const ids = nodes.map(n => n && n.id);
      dups(ids).forEach(x => err(`${at}: ノードIDの重複 ${x}`));
      nodes.forEach((n, i) => {
        const w = `${at} ノード ${n && n.id || i}`;
        if (!n || !n.id) err(`${w}: id がない`);
        if (!n || !n.label) err(`${w}: label がない`);
        if (!NODE_KINDS.includes(n && n.kind)) err(`${w}: kind が不正 (${n && n.kind})`);
        if (n) inside(n, w);
      });
      (Array.isArray(d.edges) ? d.edges : []).forEach((e, i) => {
        const w = `${at} edges[${i}]`;
        if (!ids.includes(e.from)) err(`${w}: from のノード ${e.from} がない`);
        if (!ids.includes(e.to)) err(`${w}: to のノード ${e.to} がない`);
        if (e.via !== undefined && !(Array.isArray(e.via) && e.via.every(p => Array.isArray(p) && p.length === 2 && p.every(num)))) err(`${w}: via は [[x,y],...] の形`);
        if ((e.lx !== undefined && !num(e.lx)) || (e.ly !== undefined && !num(e.ly))) err(`${w}: lx/ly が数でない`);
      });
      checkSources(at, d);
    });
    const unverifiedDg = Object.values(diagrams).filter(d => d && d.verifiedOn === null).length;
    info.push(`概念の図: ${Object.keys(diagrams).length}件（公式資料で未確認 ${unverifiedDg}件）`);
  }

  // ---- 概念の比較表（quiz-tables.js） ----
  if (tables) {
    const cellOk = v => typeof v === 'string' && v.trim() !== '';
    Object.entries(tables).forEach(([id, t]) => {
      const at = `表 ${id}`;
      if (!CONCEPTS[id]) err(`${at}: 概念 ${id} が CONCEPT_MASTER にない`);
      if (!t || typeof t.title !== 'string' || !t.title.trim()) err(`${at}: title がない`);
      const cols = t && Array.isArray(t.columns) ? t.columns : null;
      if (!cols || cols.length < 2) { err(`${at}: columns は2列以上の配列`); return; }
      if (cols.slice(1).some(c => !cellOk(c))) err(`${at}: 空の列見出しがある（1列目以外）`);
      if (typeof cols[0] !== 'string') err(`${at}: 1列目の見出しは文字列（空文字可）`);
      const rows = Array.isArray(t.rows) ? t.rows : [];
      if (rows.length < 2) err(`${at}: rows は2行以上`);
      rows.forEach((r, i) => {
        if (!Array.isArray(r) || r.length !== cols.length) err(`${at} rows[${i}]: セル数が列数（${cols.length}）と違う`);
        else if (!r.every(cellOk)) err(`${at} rows[${i}]: 空のセルがある（対象外は「—」と書く）`);
      });
      if (t.caption !== undefined && !cellOk(t.caption)) err(`${at}: caption が空`);
      checkSources(at, t);
    });
    const unverifiedTb = Object.values(tables).filter(t => t && t.verifiedOn === null).length;
    info.push(`概念の比較表: ${Object.keys(tables).length}件（公式資料で未確認 ${unverifiedTb}件）`);
  }

  // ---- レビュー記録 ----
  if (reviewLog) {
    const steps = Array.isArray(reviewLog.steps) ? reviewLog.steps : null;
    if (!steps) err('レビュー記録: steps が配列でない');
    (steps || []).forEach((s, i) => {
      const at = `レビュー記録 ${s && s.id ? s.id : `steps[${i}]`}`;
      if (!s || !s.id || !s.name) err(`${at}: id/name がない`);
      if (!isRealDate(s && s.date)) err(`${at}: date が実在する日付でない (${s && s.date})`);
      else if (s.date > today) err(`${at}: date が未来の日付 (${s.date})`);
      ['agents', 'targetQuestions', 'fixes', 'downgraded'].forEach(k => { if (s && s[k] !== undefined && !(Number.isInteger(s[k]) && s[k] >= 0)) err(`${at}: ${k} は0以上の整数`); });
      if (s && s.fixBreakdown) {
        const vals = Object.values(s.fixBreakdown);
        if (!vals.every(v => Number.isInteger(v) && v >= 0)) err(`${at}: fixBreakdown の件数は0以上の整数`);
        else if (s.fixes !== undefined && vals.reduce((a, b) => a + b, 0) !== s.fixes) err(`${at}: fixBreakdown の合計 ${vals.reduce((a, b) => a + b, 0)} が fixes ${s.fixes} と一致しない`);
      }
    });
    dups((steps || []).map(s => s && s.id)).forEach(id => err(`レビュー記録 ${id}: id の重複`));
  } else warn('レビュー記録（learning-data-review-log.json）がない');

  // ---- 旧データとの比較 ----
  if (opts.baseline) {
    const r = compareRevisions(opts.baseline.bank, QUESTION_BANK);
    r.errors.forEach(err); r.warnings.forEach(warn);
    if (opts.expectUnchanged) {
      const strip = q => { const { qid, revision, ...rest } = q; return JSON.stringify(rest); };
      if (opts.baseline.bank.length !== QUESTION_BANK.length) err(`旧データと問題数が異なる (${opts.baseline.bank.length} → ${QUESTION_BANK.length})`);
      opts.baseline.bank.forEach((q, i) => { const n = QUESTION_BANK[i]; if (!n || strip(q) !== strip(n)) err(`旧データと内容が異なる: 格納順 ${i + 1}`); });
      // 教材IDと結果の表示方式（scoreDisplay/targetPercent）は比較から除く。出題・採点に関わる設定だけを比べる
      const pick = c => { const { quizId, scoreDisplay, targetPercent, ...rest } = c; return JSON.stringify(rest); };
      if (pick(config) !== pick(opts.baseline.config)) err('旧データと QUIZ_CONFIG（quizId・表示方式以外）が異なる');
    }
  }

  return { errors, warnings, info, stats: { questions: QUESTION_BANK.length, tagged, concepts: Object.keys(CONCEPTS).length, services: Object.keys(SERVICES).length, hierarchy: H } };
}

module.exports = { validate, analyzeHierarchy, compareRevisions, loadRoot, loadQuizDataFile, isRealDate, MIN_QUESTIONS };

// ---- コマンドライン ----
if (require.main === module) {
  const args = process.argv.slice(2);
  const val = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
  const root = path.resolve(val('--root') || path.join(__dirname, '..'));
  const data = loadRoot(root);
  const opts = { requireAll: args.includes('--require-all'), expectUnchanged: args.includes('--expect-unchanged') };
  if (val('--min-judgeable-ratio') !== null) opts.minJudgeableRatio = Number(val('--min-judgeable-ratio'));
  let baselineLabel = '';
  if (val('--baseline')) { opts.baseline = loadQuizDataFile(path.resolve(val('--baseline'))); baselineLabel = val('--baseline'); }
  else if (val('--baseline-ref')) {
    const { execFileSync } = require('child_process');
    const os = require('os');
    const src = execFileSync('git', ['show', `${val('--baseline-ref')}:quiz-data.js`], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'quiz-baseline-')), 'quiz-data.js');
    fs.writeFileSync(tmp, src);
    opts.baseline = loadQuizDataFile(tmp); baselineLabel = val('--baseline-ref');
  }
  if (opts.expectUnchanged && !opts.baseline) { console.log('エラー: --expect-unchanged には --baseline か --baseline-ref が必要'); process.exit(2); }
  const r = validate(data, opts);
  console.log(`問題 ${r.stats.questions}問 / メタデータ ${r.stats.tagged}問 / 概念 ${r.stats.concepts} / サービス ${r.stats.services}${baselineLabel ? ` / 旧データ比較あり（${baselineLabel}）` : ''}`);
  r.info.forEach(m => console.log('情報: ' + m));
  r.warnings.forEach(w => console.log('警告: ' + w));
  r.errors.forEach(e => console.log('エラー: ' + e));
  console.log(r.errors.length ? `NG: エラー ${r.errors.length}件` : 'OK: エラー 0件');
  process.exit(r.errors.length ? 1 : 0);
}
