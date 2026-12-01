// ブラウザでの受入・回帰テスト（Playwright）。npmで依存を追加しないため、既存のPlaywrightを指定して実行する。
//   改修前のファイルを用意:  mkdir -p /tmp/qd-old && git show <比較するコミット>:quiz-app.html > /tmp/qd-old/quiz-app.html && git show <同>:quiz-data.js > /tmp/qd-old/quiz-data.js
//   実行: PLAYWRIGHT_MODULE=<playwrightのパス> node tests/e2e-learning.js . /tmp/qd-old <スクリーンショット出力先>
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const path = require('path');
const [NEW, OLD, OUT] = process.argv.slice(2).map(p => path.resolve(p));
const url = d => 'file:///' + path.join(d, 'quiz-app.html').replace(/\\/g, '/');
const results = []; const ok = (name, cond, info = '') => { results.push([cond ? 'PASS' : 'FAIL', name, info]); };
const SEED = `(()=>{let s=12345;Math.random=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};})();`;
const KEY = 'quiz-drill:learning:v1:aws-saa-c03';

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const newPage = async (ctx, dir) => { const p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/tailwind|ERR_FAILED/i.test(m.text())) errors.push(m.text()); }); await p.goto(url(dir)); await p.waitForFunction(() => typeof startExam === 'function'); return p; };

  // ---- AT-01: 改修前後で採点結果が一致 ----
  const runExam = async dir => {
    const ctx = await browser.newContext(); await ctx.addInitScript(SEED);
    await ctx.route(/tailwindcss/, r => r.abort()); // CDNがMath.randomを消費するため比較時は遮断
    const p = await newPage(ctx, dir);
    await p.evaluate(() => { startExam(); clearInterval(S.timer); S.qs.forEach((q, i) => { S.ans[i] = i % 3 ? q.correct.slice() : [q.opts[0].id]; }); submitExam(); });
    const r = await p.evaluate(() => ({ qs: S.qs.map(q => q.t.slice(0, 20)).join('|'), correct: document.getElementById('res-correct').textContent, score: document.getElementById('result-score').textContent, title: document.getElementById('result-title').textContent, dom: document.getElementById('domain-breakdown').innerText }));
    await ctx.close(); return r;
  };
  const a = await runExam(OLD), b = await runExam(NEW);
  ok('AT-01 同一条件で改修前後の出題・正解数・分野別が一致', a.qs === b.qs && a.correct === b.correct && a.dom === b.dom, `${a.correct} / ${b.correct}`);
  const [c0, t0] = a.correct.split(' / ').map(Number);
  ok('正答率表示: 改修前の換算スコアと同じ正解数から正答率を表示', a.score === String(Math.round(c0 / t0 * 900 + 100)) && b.score === `${Math.round(c0 / t0 * 100)}%` && /目標ライン/.test(b.title), `${a.score} → ${b.score} ${b.title}`);

  // ---- 通常出題: 代表問題で解答して提出 ----
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const p = await newPage(ctx, NEW);
  ok('SCR-01 履歴なしの案内', (await p.textContent('#learning-entry-note')).includes('問題を解くと学習傾向が表示されます'));
  await p.evaluate(() => {
    startExam(); clearInterval(S.timer);
    const by = Object.fromEntries(QUESTION_BANK.map(q => [q.qid, q]));
    delete LDATA.meta.Q003; // 学習データ未登録の問題として扱う
    S.qs = ['Q001', 'Q009', 'Q064', 'Q072', 'Q078', 'Q002', 'Q003'].map(id => by[id]); TOTAL = S.qs.length; S.ans = {}; buildNavGrid(); S.cur = 0; renderQuestion();
  });
  const clickOpts = async ids => { for (const id of ids) { const n = await p.evaluate(id => S.qs[S.cur].opts.findIndex(o => o.id === id), id); await p.locator('#q-options > div').nth(n).click(); } };
  const plan = [['D'], ['A', 'B', 'E'], ['A'], ['C'], ['A', 'E', 'F'], [], ['A']]; // Q002は未回答
  for (let i = 0; i < plan.length; i++) {
    await p.evaluate(i => goTo(i), i);
    await clickOpts(plan[i]);
  }
  const examText = await p.locator('#screen-exam').innerText();
  ok('AT-20 試験中に学習教材・確認ポイントを表示しない', !/関連知識|確認ポイント|必要な知識/.test(examText));
  await p.click('#screen-exam header button'); await p.click('#screen-review >> text=提出する');
  await p.waitForSelector('#learning-analysis:not([hidden])');
  const la = await p.locator('#learning-analysis').innerText();
  ok('SCR-03 今回の学習分析を表示', la.includes('今回の学習分析') && la.includes('推薦理由'), la.slice(0, 120).replace(/\n/g, ' '));
  ok('SCR-03 未回答・未登録を分母から除外と表示', la.includes('未回答 1問') && la.includes('学習データ未登録'), la.slice(-260).replace(/\n/g, ' '));
  const stored = await p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
  const ans = stored && stored.sessions[0].answers;
  ok('FR-02 確定セッションを保存', stored && stored.sessions.length === 1 && ans.length === 7 && stored.sessions[0].mode === 'normal');
  ok('AT-02 Q001のDは誤答として保存', ans[0].qid === 'Q001' && ans[0].status === 'incorrect' && ans[0].selectedIds.join() === 'D');
  ok('AT-04 Q009 A/B/Eは誤答', ans[1].status === 'incorrect' && ans[1].selectedIds.join() === 'A,B,E');
  ok('AT-06 未回答はunanswered', ans[5].status === 'unanswered');
  ok('AT-05 Q078（順不同の複数選択）は正解', ans[4].status === 'correct');
  await p.screenshot({ path: path.join(OUT, 'results.png'), fullPage: true });

  // 解答レビュー
  await p.click('text=解答を確認する');
  const ar1 = await p.locator('#ar-container').innerText();
  ok('AT-02 解答レビューに確認ポイント（選択したD）と必要な知識', ar1.includes('選択した D') && ar1.includes('最小権限の原則') && ar1.includes('VPCエンドポイントポリシー'));
  await p.click('text=次の問題 →');
  const ar2 = await p.locator('#ar-container').innerText();
  ok('AT-04 Bの誤選択とDの選び忘れを別々に表示', ar2.includes('選択した B') && ar2.includes('選ばなかった正解 D'));
  await p.screenshot({ path: path.join(OUT, 'answer-review.png'), fullPage: true });
  await p.locator('#ar-container button', { hasText: 'S3オブジェクトロックの保持モード' }).first().click();
  const lr = await p.locator('#learn-container').innerText();
  ok('SCR-05 教材画面（判断のポイント・確認状況の表示・公式リンク・関連問題）', lr.includes('判断のポイント') && /未検証|公式資料で確認済み/.test(lr) && lr.includes('docs.aws.amazon.com') && lr.includes('関連問題を解く'));
  const links = await p.$$eval('#learn-container a', as => as.map(a => [a.href, a.target, a.rel]));
  ok('NFR-06 外部リンクはhttpsのAWS公式＋noopener', links.length > 0 && links.every(([h, t, r]) => h.startsWith('https://') && /amazon\.com/.test(h) && t === '_blank' && r.includes('noopener')));
  await p.click('#screen-learn >> text=← 戻る');
  ok('教材から解答レビューに戻る', !(await p.locator('#screen-answers').isHidden()) && (await p.textContent('#ar-cur')) === '2');

  // 学習カルテ
  await p.reload(); await p.waitForFunction(() => typeof startExam === 'function');
  ok('AT-14 再読込後も履歴を認識', (await p.textContent('#learning-entry-note')).includes('通常出題 1回分'));
  await p.click('text=📊 学習カルテ');
  const k1 = await p.locator('#karte-container').innerText();
  ok('SCR-04 学習カルテ（全体・分野・概念・サービス参考・削除）', k1.includes('全体：') && k1.includes('Domain 1') && k1.includes('概念ごとの正答数') && k1.includes('サービス別（参考）') && k1.includes('この教材の履歴を削除'), k1.slice(0, 80).replace(/\n/g, ' '));
  await p.screenshot({ path: path.join(OUT, 'karte.png'), fullPage: true });
  await p.click('#screen-karte >> text=← 戻る');

  // 復習
  await p.click('text=🔁 苦手分野を復習');
  await p.waitForSelector('#screen-exam:not([hidden])');
  const toast = await p.textContent('#toast');
  ok('FR-06 苦手分野の復習を開始（件数を通知）', /復習モード/.test(toast), toast);
  const rq = await p.evaluate(() => S.qs.map(q => q.qid));
  ok('AT-18 復習問題に重複なし', new Set(rq).size === rq.length, rq.join(','));
  await p.evaluate(() => { clearInterval(S.timer); S.qs.forEach((q, i) => { S.ans[i] = q.correct.slice(); }); submitExam(); });
  ok('復習の結果は別表示', (await p.textContent('#result-title')) === '復習の結果' && (await p.textContent('#pass-line-display')).includes('復習時の正答率'));
  const st2 = await p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
  ok('復習をmode=reviewで保存', st2.sessions.length === 2 && st2.sessions[1].mode === 'review');
  await p.click('text=📊 学習カルテ').catch(() => {});
  await p.evaluate(() => openKarte());
  const k2 = await p.locator('#karte-container').innerText();
  ok('AT-19 復習結果は別集計で表示', k2.includes('復習時の正答率：') && k2.includes('通常出題 1回'));

  // 削除（キャンセル→確定）
  await p.evaluate(() => localStorage.setItem('other-key', 'keep'));
  p.once('dialog', d => d.dismiss());
  await p.click('text=この教材の履歴を削除');
  ok('AT-21 キャンセル時は履歴を維持', (await p.evaluate(k => localStorage.getItem(k), KEY)) !== null);
  p.once('dialog', d => d.accept());
  await p.click('text=この教材の履歴を削除');
  ok('AT-21 確定時は対象教材のみ削除', (await p.evaluate(k => localStorage.getItem(k), KEY)) === null && (await p.evaluate(() => localStorage.getItem('other-key'))) === 'keep');

  // AT-17 破損データ
  await p.evaluate(k => localStorage.setItem(k, '{broken'), KEY);
  await p.reload(); await p.waitForFunction(() => typeof startExam === 'function');
  await p.evaluate(() => { document.getElementById('q-count-slider').value = 5; updateStartInfo(); startExam(); clearInterval(S.timer); S.qs.forEach((q, i) => { S.ans[i] = q.correct.slice(); }); submitExam(); });
  const la3 = await p.locator('#learning-analysis').innerText();
  ok('AT-17 破損時も採点と当回分析を表示し、警告する', (await p.textContent('#res-correct')) === '5 / 5' && la3.includes('上書きせず'));
  ok('AT-17 破損データを上書きしない', (await p.evaluate(k => localStorage.getItem(k), KEY)) === '{broken');
  await ctx.close();

  // AT-23 スマホ幅
  const m = await browser.newContext({ viewport: { width: 375, height: 800 }, isMobile: true });
  const mp = await newPage(m, NEW);
  const noHScroll = () => mp.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
  await mp.evaluate(() => { startExam(); clearInterval(S.timer); const by = Object.fromEntries(QUESTION_BANK.map(q => [q.qid, q])); S.qs = ['Q001', 'Q009', 'Q014', 'Q033', 'Q055', 'Q061', 'Q063', 'Q064', 'Q072', 'Q078'].map(id => by[id]); TOTAL = 10; S.qs.forEach((q, i) => { S.ans[i] = i % 2 ? q.correct.slice() : [q.opts.find(o => !q.correct.includes(o.id)).id]; }); submitExam(); });
  const r1 = await noHScroll(); await mp.screenshot({ path: path.join(OUT, 'mobile-results.png'), fullPage: true });
  await mp.evaluate(() => { reviewAnswers(); });
  const r2 = await noHScroll();
  await mp.evaluate(() => openKarte()); const r3 = await noHScroll(); await mp.screenshot({ path: path.join(OUT, 'mobile-karte.png'), fullPage: true });
  await mp.evaluate(() => openLearn('org.scp-scope')); const r4 = await noHScroll(); await mp.screenshot({ path: path.join(OUT, 'mobile-learn.png'), fullPage: true });
  ok('AT-23 スマホ幅（375px）で結果・解答レビュー・カルテ・教材に横スクロールなし', r1 && r2 && r3 && r4, [r1, r2, r3, r4].join());
  // キーボード操作: 展開ボタン（details/summary）とボタンにフォーカスできる
  await mp.evaluate(() => openKarte());
  const focusable = await mp.evaluate(() => [...document.querySelectorAll('#karte-container button, #karte-container select, #karte-container summary')].length);
  ok('AT-23 カルテの操作要素がキーボードで操作可能な要素（button/select/summary）', focusable > 3, String(focusable));
  await m.close();

  ok('ページのJavaScriptエラーなし', errors.length === 0, errors.join(' | '));
  await browser.close();
  results.forEach(r => console.log(r.join('\t')));
  console.log(`${results.filter(r => r[0] === 'PASS').length}/${results.length} PASS`);
})().catch(e => { console.error(e); process.exit(1); });
process.on('exit', () => { if (results.some(r => r[0] === 'FAIL')) process.exitCode = 1; });
