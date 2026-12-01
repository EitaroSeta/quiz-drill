// 学習データの整合性検証（npm不要）
//   node scripts/validate-learning-data.js                  … 登録済みの問題だけを検証（未登録は件数を表示）
//   node scripts/validate-learning-data.js --require-all    … 全問の登録を必須にする（工程4の完了条件）
//   node scripts/validate-learning-data.js --baseline <旧quiz-data.js>
//        … 旧データと比較し、qid/revision 以外の問題本文・選択肢・正解・解説・設定が変わっていないことを確認
'use strict';
const fs = require('fs');
const path = require('path');
const { isSafeAwsUrl } = require('../quiz-learning.js');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const requireAll = args.includes('--require-all');
const bi = args.indexOf('--baseline');
const baselineFile = bi >= 0 ? args[bi + 1] : null;

const loadData = file => new Function(fs.readFileSync(file, 'utf8') + ';return {QUIZ_CONFIG, QUESTION_BANK};')();
const { QUIZ_CONFIG, QUESTION_BANK } = loadData(path.join(ROOT, 'quiz-data.js'));
const { QUIZ_LEARNING_META: META, CONCEPT_MASTER: CONCEPTS, SERVICE_MASTER: SERVICES } = new Function(
  fs.readFileSync(path.join(ROOT, 'quiz-learning-data.js'), 'utf8') + ';return {QUIZ_LEARNING_META, CONCEPT_MASTER, SERVICE_MASTER};')();

const errors = [], warnings = [];
const err = m => errors.push(m), warn = m => warnings.push(m);
const ID_RE = /^[a-z0-9][a-z0-9.-]*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DIFFICULTIES = ['basic', 'standard', 'applied', 'hard', 'unknown'];

// ---- 問題データ ----
if (!QUIZ_CONFIG.quizId || !ID_RE.test(QUIZ_CONFIG.quizId)) err('QUIZ_CONFIG.quizId が未設定または形式不正');
const bank = {};
QUESTION_BANK.forEach((q, i) => {
  const at = `QUESTION_BANK[${i}]`;
  if (!/^Q\d{3,}$/.test(q.qid || '')) err(`${at}: qid の形式不正 (${q.qid})`);
  if (bank[q.qid]) err(`${at}: qid 重複 ${q.qid}`);
  bank[q.qid] = q;
  if (!Number.isInteger(q.revision) || q.revision < 1) err(`${q.qid}: revision は1以上の整数`);
  const ids = q.opts.map(o => o.id);
  if (new Set(ids).size !== ids.length) err(`${q.qid}: 選択肢IDの重複`);
  if (!q.correct.every(c => ids.includes(c))) err(`${q.qid}: 正解IDが選択肢にない`);
  if (q.type === 'single' && q.correct.length !== 1) err(`${q.qid}: 単一選択の正解数が1でない`);
  if (q.type === 'multi' && q.choose !== q.correct.length) err(`${q.qid}: choose と正解数が不一致`);
});

// ---- マスター ----
const checkSources = (where, obj) => {
  if (!Array.isArray(obj.sources) || obj.sources.length === 0) err(`${where}: sources がない`);
  else obj.sources.forEach(u => { if (!isSafeAwsUrl(u)) err(`${where}: 許可されていないURL ${u}`); });
  if (obj.verifiedOn !== null && !(typeof obj.verifiedOn === 'string' && DATE_RE.test(obj.verifiedOn))) err(`${where}: verifiedOn は null か YYYY-MM-DD`);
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
  const conceptRef = (cid, where) => { usedConcepts.add(cid); if (!ID_RE.test(cid)) err(`meta ${qid} ${where}: ID形式不正 ${cid}`); if (!CONCEPTS[cid]) err(`meta ${qid} ${where}: 未登録の概念 ${cid}`); };
  pc.forEach(c => conceptRef(c, 'primaryConceptIds'));
  (m.primaryServiceIds || []).forEach(s => { usedServices.add(s); if (!SERVICES[s]) err(`meta ${qid}: 未登録の主要サービス ${s}`); if (!(m.relatedServiceIds || []).includes(s)) err(`meta ${qid}: 主要サービス ${s} が relatedServiceIds にない`); });
  (m.relatedServiceIds || []).forEach(s => { usedServices.add(s); if (!SERVICES[s]) err(`meta ${qid}: 未登録の関連サービス ${s}`); });
  const ids = q.opts.map(o => o.id);
  const wrongIds = ids.filter(x => !q.correct.includes(x));
  const wo = m.wrongOptions || {}, mo = m.missedCorrectOptions || {};
  Object.keys(wo).forEach(k => { if (!wrongIds.includes(k)) err(`meta ${qid}: wrongOptions のキー ${k} が誤答の選択肢でない`); });
  wrongIds.forEach(k => { if (!wo[k]) err(`meta ${qid}: 誤答 ${k} のマッピングがない`); });
  Object.entries(wo).forEach(([k, v]) => { if (!v.conceptIds || !v.conceptIds.length) err(`meta ${qid}: wrongOptions.${k} に概念がない`); (v.conceptIds || []).forEach(c => conceptRef(c, `wrongOptions.${k}`)); if (!v.message) err(`meta ${qid}: wrongOptions.${k} に message がない`); });
  if (q.type === 'multi') {
    Object.keys(mo).forEach(k => { if (!q.correct.includes(k)) err(`meta ${qid}: missedCorrectOptions のキー ${k} が正解でない`); });
    q.correct.forEach(k => { if (!mo[k]) err(`meta ${qid}: 正解 ${k} の選び忘れマッピングがない`); });
    Object.entries(mo).forEach(([k, v]) => { (v.conceptIds || []).forEach(c => conceptRef(c, `missedCorrectOptions.${k}`)); if (!v.message) err(`meta ${qid}: missedCorrectOptions.${k} に message がない`); });
  } else if (Object.keys(mo).length) err(`meta ${qid}: 単一選択に missedCorrectOptions がある`);
  [...Object.values(wo), ...Object.values(mo)].forEach(v => {
    if (/理解不足|わかっていない|間違いです/.test(v.message || '')) warn(`meta ${qid}: 断定的なメッセージ「${v.message}」`);
  });
});
Object.keys(CONCEPTS).forEach(c => { if (!usedConcepts.has(c)) warn(`concept ${c}: どの設問からも参照されていない`); });
Object.keys(SERVICES).forEach(s => { if (!usedServices.has(s) && !Object.values(CONCEPTS).some(c => (c.serviceIds || []).includes(s))) warn(`service ${s}: どこからも参照されていない`); });

const tagged = Object.keys(META).filter(k => bank[k]).length;
const untagged = QUESTION_BANK.length - tagged;
if (untagged > 0) (requireAll ? err : warn)(`タグ未登録の問題 ${untagged}問（登録 ${tagged}/${QUESTION_BANK.length}）`);
const unverifiedC = Object.entries(CONCEPTS).filter(([, c]) => !c.verifiedOn).length;
const unverifiedS = Object.entries(SERVICES).filter(([, s]) => !s.verifiedOn).length;
if (unverifiedC || unverifiedS) warn(`公式資料で未確認の教材: 概念 ${unverifiedC}/${Object.keys(CONCEPTS).length}、サービス ${unverifiedS}/${Object.keys(SERVICES).length}（公開用の確定版には含めない）`);

// ---- 旧データとの比較 ----
if (baselineFile) {
  const old = loadData(path.resolve(baselineFile));
  const strip = q => { const { qid, revision, ...r } = q; return JSON.stringify(r); };
  if (old.QUESTION_BANK.length !== QUESTION_BANK.length) err(`旧データと問題数が異なる (${old.QUESTION_BANK.length} → ${QUESTION_BANK.length})`);
  old.QUESTION_BANK.forEach((q, i) => { const n = QUESTION_BANK[i]; if (!n || strip(q) !== strip(n)) err(`旧データと内容が異なる: 格納順 ${i + 1}`); });
  // 教材IDと結果の表示方式（scoreDisplay/targetPercent）は比較から除く。出題・採点に関わる設定だけを比べる
  const pick = c => { const { quizId, scoreDisplay, targetPercent, ...r } = c; return JSON.stringify(r); };
  if (pick(QUIZ_CONFIG) !== pick(old.QUIZ_CONFIG)) err('旧データと QUIZ_CONFIG（quizId・表示方式以外）が異なる');
}

console.log(`問題 ${QUESTION_BANK.length}問 / メタデータ ${tagged}問 / 概念 ${Object.keys(CONCEPTS).length} / サービス ${Object.keys(SERVICES).length}${baselineFile ? ' / 旧データ比較あり' : ''}`);
warnings.forEach(w => console.log('警告: ' + w));
errors.forEach(e => console.log('エラー: ' + e));
console.log(errors.length ? `NG: エラー ${errors.length}件` : 'OK: エラー 0件');
process.exit(errors.length ? 1 : 0);
