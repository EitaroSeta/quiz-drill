// quiz-drill 学習支援エンジン
// 解答履歴の保存と、概念・サービス別の弱点分析、復習問題の抽出を行う。
// 実行時に生成AIや外部APIは使わず、事前に整備した学習データ（quiz-learning-data.js）と照合するだけ。
// 分析関数は副作用のない純粋関数で、ブラウザでもNode.js（tests/）でも動く。
// 教材固有の知識は持たないため、学習データがない問題集でも読み込める。
(function (root) {
  'use strict';

  const SCHEMA_VERSION = 1;
  // 初版の運用ルール（仕様書の提案値）。教育測定に基づく保証ではない。
  const SETTINGS = {
    recentSessionCount: 3,      // 学習カルテの初期の集計範囲（直近の通常出題の回数）
    minQuestionsForJudge: 3,    // 判定に必要な異なる設問数
    priorityBelow: 60,          // これ未満は優先復習候補（%）
    goodFrom: 80,               // これ以上は比較的良好（%）
    reviewDefaultCount: 10,
    maxSessions: 100,
    maxBytes: 2 * 1024 * 1024,
  };
  const MODES = ['normal', 'study', 'review'];
  const STATUSES = ['correct', 'incorrect', 'unanswered'];
  const CONFIDENCES = ['high', 'medium', 'guess', null];

  // ===================== 共通 =====================
  const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));
  const uniq = arr => [...new Set(arr)];
  const storageKey = quizId => `quiz-drill:learning:v1:${quizId}`;

  function judgeAnswer(selectedIds, correctIds) {
    if (!selectedIds || selectedIds.length === 0) return 'unanswered';
    return sameSet(selectedIds, correctIds) ? 'correct' : 'incorrect';
  }

  function bankIndex(bank) {
    const idx = {};
    (bank || []).forEach(q => { if (q && q.qid) idx[q.qid] = q; });
    return idx;
  }

  // ===================== 履歴の検証 =====================
  function validAnswer(a) {
    return a && typeof a.qid === 'string' && Number.isInteger(a.revision) &&
      Array.isArray(a.selectedIds) && Array.isArray(a.correctIds) &&
      STATUSES.includes(a.status) &&
      (a.elapsedMs === null || a.elapsedMs === undefined || (Number.isInteger(a.elapsedMs) && a.elapsedMs >= 0)) &&
      CONFIDENCES.includes(a.confidence === undefined ? null : a.confidence) &&
      typeof (a.hintUsed === undefined ? false : a.hintUsed) === 'boolean';
  }
  function validSession(s) {
    return s && typeof s.sessionId === 'string' && s.sessionId && MODES.includes(s.mode) &&
      typeof s.completedAt === 'string' && !isNaN(Date.parse(s.completedAt)) &&
      (s.durationSec === undefined || s.durationSec === null || (Number.isInteger(s.durationSec) && s.durationSec >= 0)) &&
      Array.isArray(s.answers) && s.answers.every(validAnswer);
  }
  function validateHistory(obj, quizId) {
    if (!obj || typeof obj !== 'object') return 'not-object';
    if (obj.schemaVersion !== SCHEMA_VERSION) return 'unknown-schema';
    if (obj.quizId !== quizId) return 'quiz-mismatch';
    if (!Array.isArray(obj.sessions) || !obj.sessions.every(validSession)) return 'invalid-session';
    return null;
  }
  const emptyHistory = quizId => ({ schemaVersion: SCHEMA_VERSION, quizId, sessions: [] });

  // ===================== 保存（localStorage） =====================
  function getStorage(storage) {
    if (storage) return storage;
    try { return root.localStorage || null; } catch (e) { return null; }
  }

  // 戻り値: {ok, history, error}。破損・未知のスキーマは ok:false で返し、呼び出し側で上書きしない。
  function loadHistory(quizId, storage) {
    const st = getStorage(storage);
    if (!st) return { ok: false, history: emptyHistory(quizId), error: 'unavailable' };
    let raw;
    try { raw = st.getItem(storageKey(quizId)); } catch (e) { return { ok: false, history: emptyHistory(quizId), error: 'unavailable' }; }
    if (raw === null || raw === undefined) return { ok: true, history: emptyHistory(quizId), error: null };
    let obj;
    try { obj = JSON.parse(raw); } catch (e) { return { ok: false, history: emptyHistory(quizId), error: 'corrupt' }; }
    const err = validateHistory(obj, quizId);
    if (err) return { ok: false, history: emptyHistory(quizId), error: err === 'unknown-schema' ? 'unknown-schema' : 'corrupt' };
    return { ok: true, history: obj, error: null };
  }

  const byteLength = str => (typeof TextEncoder !== 'undefined') ? new TextEncoder().encode(str).length : unescape(encodeURIComponent(str)).length;

  // 古いセッションから削除して上限に収める。削除した件数を返す。
  function trimHistory(history, maxSessions, maxBytes) {
    let removed = 0;
    history.sessions.sort((a, b) => Date.parse(a.completedAt) - Date.parse(b.completedAt));
    while (history.sessions.length > maxSessions) { history.sessions.shift(); removed++; }
    while (history.sessions.length > 1 && byteLength(JSON.stringify(history)) > maxBytes) { history.sessions.shift(); removed++; }
    return removed;
  }

  // 確定済みセッションを重複なく保存する。
  // 戻り値: {saved, duplicate, trimmed, error, history}。保存できなくても history（当回を含む）は返す。
  function recordCompletedSession(session, storage, opts) {
    const o = Object.assign({}, SETTINGS, opts || {});
    if (!validSession(session) || !session.quizId) return { saved: false, duplicate: false, trimmed: 0, error: 'invalid-session', history: null };
    const quizId = session.quizId;
    const { quizId: _q, ...stored } = session;
    const loaded = loadHistory(quizId, storage); // 保存の直前に最新を読む（複数タブ対策）
    const memoryOnly = h => { h.sessions.push(stored); return h; };
    if (!loaded.ok) {
      // 破損・未知スキーマ・保存不可: 既存データを上書きせず、当回分だけメモリで返す
      return { saved: false, duplicate: false, trimmed: 0, error: loaded.error, history: memoryOnly(emptyHistory(quizId)) };
    }
    const history = loaded.history;
    if (history.sessions.some(s => s.sessionId === stored.sessionId)) {
      return { saved: true, duplicate: true, trimmed: 0, error: null, history };
    }
    history.sessions.push(stored);
    let trimmed = trimHistory(history, o.maxSessions, o.maxBytes);
    const st = getStorage(storage);
    try {
      st.setItem(storageKey(quizId), JSON.stringify(history));
      return { saved: true, duplicate: false, trimmed, error: null, history };
    } catch (e) {
      // 容量超過: さらに古い半分を削除して1回だけ再試行
      const drop = Math.max(1, Math.floor((history.sessions.length - 1) / 2));
      history.sessions.splice(0, Math.min(drop, history.sessions.length - 1));
      trimmed += drop;
      try {
        st.setItem(storageKey(quizId), JSON.stringify(history));
        return { saved: true, duplicate: false, trimmed, error: null, history };
      } catch (e2) {
        return { saved: false, duplicate: false, trimmed: 0, error: 'quota', history: memoryOnly(emptyHistory(quizId)) };
      }
    }
  }

  // 他の端末（クラウド）の確定済みセッションを取り込む。同じ sessionId は取り込まない（セッションは確定後に変わらないため和集合で足りる）。
  // 戻り値: {added, saved, trimmed, error, history}。既存の履歴が読めないときは上書きしない。
  function mergeSessions(quizId, sessions, storage, opts) {
    const o = Object.assign({}, SETTINGS, opts || {});
    const loaded = loadHistory(quizId, storage);
    if (!loaded.ok) return { added: 0, saved: false, trimmed: 0, error: loaded.error, history: loaded.history };
    const history = loaded.history;
    const have = new Set(history.sessions.map(s => s.sessionId));
    let added = 0, invalid = 0;
    (sessions || []).forEach(s => {
      if (!s || have.has(s.sessionId)) return;
      const { quizId: _q, ...stored } = s;
      if (!validSession(stored)) { invalid++; return; }
      history.sessions.push(stored); have.add(stored.sessionId); added++;
    });
    if (added === 0) return { added: 0, saved: true, trimmed: 0, error: null, invalid, history };
    const trimmed = trimHistory(history, o.maxSessions, o.maxBytes);
    try {
      getStorage(storage).setItem(storageKey(quizId), JSON.stringify(history));
      return { added, saved: true, trimmed, error: null, invalid, history };
    } catch (e) {
      return { added, saved: false, trimmed, error: 'quota', invalid, history };
    }
  }

  function clearHistory(quizId, storage) {
    const st = getStorage(storage);
    if (!st) return false;
    try { st.removeItem(storageKey(quizId)); return true; } catch (e) { return false; }
  }

  function exportHistory(history) {
    return JSON.stringify({ schemaVersion: history.schemaVersion, quizId: history.quizId, exportedAt: new Date().toISOString(), sessions: history.sessions }, null, 2);
  }

  // エンジンの確定値からセッションを組み立てる（採点は既存エンジンと同じ集合比較）
  function buildSession({ quizId, sessionId, mode, completedAt, questions, answers, durationSec }) {
    const session = {
      quizId, sessionId, mode,
      completedAt: completedAt || new Date().toISOString(),
      answers: questions.map((q, i) => {
        const selectedIds = (answers[i] || []).slice().sort();
        return {
          qid: q.qid, revision: q.revision,
          selectedIds, correctIds: q.correct.slice().sort(),
          status: judgeAnswer(selectedIds, q.correct),
          elapsedMs: null, confidence: null, hintUsed: false,
        };
      }),
    };
    // 所要時間（秒）。古い履歴には無いので、表示側は無いものとして扱う
    if (Number.isInteger(durationSec) && durationSec >= 0) session.durationSec = durationSec;
    return session;
  }

  // ===================== 振り返り =====================
  // 1回分の集計（正解・不正解・未回答の数）
  function sessionSummary(session) {
    const r = { n: 0, correct: 0, incorrect: 0, unanswered: 0 };
    (session && session.answers || []).forEach(a => { r.n++; if (r[a.status] !== undefined) r[a.status]++; });
    r.rate = r.n ? Math.round(100 * r.correct / r.n) : null;
    return r;
  }
  // 新しい回から順に並べた一覧
  function listSessions(history) {
    return (history && history.sessions || []).slice().sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt));
  }
  // 1つの問題の回答の推移（古い順）。版の違う回答も含め、currentRevision と違うものは oldRevision:true
  function questionTimeline(history, qid, currentRevision) {
    const out = [];
    (history && history.sessions || []).forEach(s => s.answers.forEach(a => {
      if (a.qid !== qid) return;
      out.push({ sessionId: s.sessionId, mode: s.mode, completedAt: s.completedAt, status: a.status, selectedIds: a.selectedIds, revision: a.revision, oldRevision: currentRevision !== undefined && a.revision !== currentRevision });
    }));
    return out.sort((x, y) => Date.parse(x.completedAt) - Date.parse(y.completedAt));
  }

  // ===================== 誤答信号 =====================
  // 誤答1件から、選んだ誤答と選び忘れた正解に対応する概念を取り出す（同一概念は1件に集約）。
  function wrongSignals(answer, question, meta) {
    if (answer.status !== 'incorrect' || answer.hintUsed || !meta) return [];
    const correct = answer.correctIds;
    const wrongSelected = answer.selectedIds.filter(x => !correct.includes(x));
    const missedCorrect = question && question.type === 'multi' ? correct.filter(x => !answer.selectedIds.includes(x)) : [];
    const out = [];
    wrongSelected.forEach(id => { const m = (meta.wrongOptions || {})[id]; if (m) out.push({ kind: 'wrong', optionId: id, conceptIds: m.conceptIds || [], message: m.message || '' }); });
    missedCorrect.forEach(id => { const m = (meta.missedCorrectOptions || {})[id]; if (m) out.push({ kind: 'missed', optionId: id, conceptIds: m.conceptIds || [], message: m.message || '' }); });
    return out;
  }

  // ===================== 分析 =====================
  // filter: {scope:'session', sessionId} | {scope:'recent', count} | {scope:'all'}、modes: 集計するモード（既定 ['normal']）
  function selectSessions(history, filter) {
    const f = Object.assign({ scope: 'recent', count: SETTINGS.recentSessionCount, modes: ['normal'] }, filter || {});
    let sessions = (history && history.sessions || []).filter(s => f.modes.includes(s.mode))
      .slice().sort((a, b) => Date.parse(a.completedAt) - Date.parse(b.completedAt));
    if (f.scope === 'session') sessions = sessions.filter(s => s.sessionId === f.sessionId);
    else if (f.scope === 'recent') sessions = sessions.slice(-f.count);
    return sessions;
  }

  function classify(n, rate) {
    if (n === 0) return 'unseen';
    if (n < SETTINGS.minQuestionsForJudge) return 'insufficient';
    if (rate < SETTINGS.priorityBelow) return 'priority';
    if (rate < SETTINGS.goodFrom) return 'check';
    return 'good';
  }
  const LABELS = { unseen: '未出題', insufficient: '判定材料不足', priority: '優先復習候補', check: '要確認', good: '比較的良好' };

  function analyzeHistory(history, bank, metadata, filter) {
    const B = bankIndex(bank);
    const M = (metadata && metadata.meta) || {};
    const sessions = selectSessions(history, filter);
    const counts = { sessions: sessions.length, answers: 0, unanswered: 0, oldRevision: 0, untagged: 0, hintUsed: 0, unknownQuestion: 0 };
    const latest = {}; // qid -> {answer, at}
    sessions.forEach(s => s.answers.forEach(a => {
      counts.answers++;
      const q = B[a.qid];
      if (!q) { counts.unknownQuestion++; return; }
      if (a.revision !== q.revision) { counts.oldRevision++; return; }
      if (a.status === 'unanswered') { counts.unanswered++; return; }
      if (a.hintUsed) { counts.hintUsed++; return; }
      latest[a.qid] = { answer: a, at: s.completedAt }; // 時系列順なので後勝ち＝最新の自力解答
    }));

    const domains = {};
    let oc = 0, on = 0;
    const concepts = {}; const services = {};
    const C = id => (concepts[id] = concepts[id] || { id, n: 0, c: 0, signalQids: [], messages: [] });
    Object.entries(latest).forEach(([qid, { answer }]) => {
      const q = B[qid];
      const ok = answer.status === 'correct';
      on++; if (ok) oc++;
      const d = domains[q.d] = domains[q.d] || { n: 0, c: 0 }; d.n++; if (ok) d.c++;
      const meta = M[qid];
      if (!meta || meta.revision !== q.revision) { counts.untagged++; return; }
      uniq(meta.primaryConceptIds || []).forEach(cid => { const x = C(cid); x.n++; if (ok) x.c++; });
      uniq(meta.primaryServiceIds || []).forEach(sid => { const x = services[sid] = services[sid] || { id: sid, n: 0, c: 0 }; x.n++; if (ok) x.c++; });
      const sig = wrongSignals(answer, q, meta);
      const seen = new Set();
      sig.forEach(sg => sg.conceptIds.forEach(cid => {
        if (seen.has(cid)) return; seen.add(cid); // 1解答あたり同一概念は1信号
        const x = C(cid); x.signalQids.push(qid);
      }));
      sig.forEach(sg => sg.conceptIds.forEach(cid => {
        if (sg.message && !C(cid).messages.some(m => m.qid === qid && m.text === sg.message)) C(cid).messages.push({ qid, optionId: sg.optionId, kind: sg.kind, text: sg.message });
      }));
    });

    const list = Object.values(concepts).map(x => {
      const e = x.n - x.c;
      const rate = x.n > 0 ? Math.round(100 * x.c / x.n) : null;
      const status = classify(x.n, rate);
      const m = uniq(x.signalQids).length;
      let tier = 3;
      if (status === 'priority' || m >= 2) tier = 1;
      else if (status === 'check' || m === 1 || (status === 'insufficient' && e > 0)) tier = 2;
      const reasons = [];
      if (x.n > 0) reasons.push(`関連${x.n}問中${e}問誤答`);
      if (m >= 2) reasons.push(`異なる${m}問で同じ誤答傾向`);
      else if (m === 1) reasons.push('1問で誤答傾向（確認候補）');
      if (x.n > 0 && x.n < SETTINGS.minQuestionsForJudge) reasons.push('判定材料が少ない');
      if (x.n === 0) reasons.push('主に問う問題は未出題（誤答の選択肢から推定）');
      return { id: x.id, n: x.n, c: x.c, e, rate, status, label: x.n === 0 && m > 0 ? '誤答傾向のみ（正答率なし）' : LABELS[status], m, trend: m >= 2 ? '繰り返し見られる誤答傾向' : m === 1 ? '確認候補' : '', tier, reasons, messages: x.messages, confidentWrong: 0 };
    });
    const priorities = list.filter(x => x.tier <= 2).sort((a, b) =>
      a.tier - b.tier || b.m - a.m || b.e - a.e ||
      (a.rate === null ? 1 : 0) - (b.rate === null ? 1 : 0) || (a.rate || 0) - (b.rate || 0) ||
      b.confidentWrong - a.confidentWrong || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

    const svc = Object.values(services).map(x => ({ ...x, rate: x.n ? Math.round(100 * x.c / x.n) : null, label: LABELS[classify(x.n, x.n ? 100 * x.c / x.n : null)] }));
    return {
      counts, overall: { n: on, c: oc, rate: on ? Math.round(100 * oc / on) : null },
      domains, concepts: list.sort((a, b) => (a.id < b.id ? -1 : 1)), priorities, services: svc,
    };
  }

  // ===================== 教材 =====================
  const ALLOWED_HOSTS = [/^aws\.amazon\.com$/, /^([a-z0-9-]+\.)*aws\.amazon\.com$/, /^([a-z0-9-]+\.)*amazonaws\.com$/];
  function isSafeAwsUrl(url) {
    try { const u = new URL(url); return u.protocol === 'https:' && ALLOWED_HOSTS.some(r => r.test(u.hostname)); } catch (e) { return false; }
  }

  // 設問と選択内容に対応する学習教材を返す。誤答時は選択内容に対応する概念を先に並べる。
  function getLearningContent(questionId, selectedIds, data, bank) {
    const meta = data && data.meta && data.meta[questionId];
    const q = bankIndex(bank)[questionId];
    if (!meta || !q || meta.revision !== q.revision) return null;
    const status = judgeAnswer(selectedIds || [], q.correct);
    const answer = { qid: questionId, revision: q.revision, selectedIds: selectedIds || [], correctIds: q.correct, status, hintUsed: false };
    const signals = wrongSignals(answer, q, meta);
    const conceptOrder = uniq([...signals.flatMap(s => s.conceptIds), ...(meta.primaryConceptIds || [])]);
    return {
      status,
      primaryConceptIds: meta.primaryConceptIds || [],
      signals,
      concepts: conceptOrder.map(id => conceptView(id, data)),
      services: uniq(meta.relatedServiceIds || []).map(id => serviceView(id, data)),
    };
  }
  function conceptView(id, data) {
    const c = data && data.concepts && data.concepts[id];
    if (!c) return { id, missing: true, name: id };
    return { id, missing: false, ...c, verified: !!c.verifiedOn, sources: (c.sources || []).filter(isSafeAwsUrl) };
  }
  function serviceView(id, data) {
    const s = data && data.services && data.services[id];
    if (!s) return { id, missing: true, name: id };
    return { id, missing: false, ...s, verified: !!s.verifiedOn, sources: (s.sources || []).filter(isSafeAwsUrl) };
  }
  // 概念に関連する現行版の問題ID（主概念または誤答・選び忘れタグ）
  function questionsForConcepts(conceptIds, data, bank) {
    const B = bankIndex(bank); const M = (data && data.meta) || {};
    return Object.keys(M).filter(qid => {
      const m = M[qid]; const q = B[qid];
      if (!q || m.revision !== q.revision) return false;
      const tags = [...(m.primaryConceptIds || []),
        ...Object.values(m.wrongOptions || {}).flatMap(x => x.conceptIds || []),
        ...Object.values(m.missedCorrectOptions || {}).flatMap(x => x.conceptIds || [])];
      return tags.some(t => conceptIds.includes(t));
    });
  }

  // ===================== 復習出題 =====================
  // 未解答 → 直近の自力解答が誤答 → その他（前回解答日が古い順）。同順位はランダム。重複なし。
  function buildReviewSet(conceptIds, count, history, bank, data, rng) {
    const R = rng || Math.random;
    const B = bankIndex(bank);
    const candidates = questionsForConcepts(conceptIds, data, bank);
    const last = {};
    (history && history.sessions || []).slice().sort((a, b) => Date.parse(a.completedAt) - Date.parse(b.completedAt))
      .forEach(s => s.answers.forEach(a => {
        const q = B[a.qid];
        if (!q || a.revision !== q.revision || a.status === 'unanswered' || a.hintUsed) return;
        last[a.qid] = { status: a.status, at: Date.parse(s.completedAt) };
      }));
    const shuffled = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const g0 = shuffled(candidates.filter(q => !last[q]));
    const g1 = shuffled(candidates.filter(q => last[q] && last[q].status === 'incorrect'));
    const g2 = shuffled(candidates.filter(q => last[q] && last[q].status === 'correct')).sort((a, b) => last[a].at - last[b].at);
    const ordered = uniq([...g0, ...g1, ...g2]);
    const n = Math.max(0, count || SETTINGS.reviewDefaultCount);
    return { qids: ordered.slice(0, n), available: ordered.length, requested: n };
  }

  const api = {
    SCHEMA_VERSION, SETTINGS, LABELS, storageKey,
    judgeAnswer, validateHistory, validSession, loadHistory, recordCompletedSession, mergeSessions, clearHistory, exportHistory, buildSession,
    wrongSignals, analyzeHistory, getLearningContent, questionsForConcepts, buildReviewSet, isSafeAwsUrl,
    sessionSummary, listSessions, questionTimeline,
  };
  root.QuizLearning = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
