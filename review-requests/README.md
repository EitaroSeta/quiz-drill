# 他のAIへの検証依頼

`node scripts/export-review-requests.js` で生成した依頼ファイル（2026-12-02時点のデータ）。依頼ファイルは1つで完結しているので、そのまま他のAIに渡す。

| 依頼ファイル | 内容 | 結果のファイル名 |
|---|---|---|
| [unverified-materials.md](unverified-materials.md) | 未検証の教材（概念 18件、サービス 0件）の公式ドキュメントでの照合 | `unverified-materials.result.json` |
| [concept-hierarchy.md](concept-hierarchy.md) | 概念の階層（大分類 10、中分類 44）のレビュー | `concept-hierarchy.result.json` |

- 結果は `review-requests/results/` に置く。複数のAIに頼んだ場合は `unverified-materials.result.<モデル名>.json` のように分ける。
- 結果は受け取った側で、引用の原文照合（照合）と提案の取捨（階層）をしてから反映する。そのまま確認済みにはしない。
- 反映したら `learning-data-review-log.json` に工程を追記し、検証と一覧の再生成をする（手順は quiz-learning-data スキル）。
- 依頼後に学習データを変えた場合は、依頼ファイルを再生成して差分に注意する。
