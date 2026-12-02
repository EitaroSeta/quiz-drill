# 既存問題の課題一覧（学習データ作成中に発見）

学習支援機能の工程4（全問のタグ付け・独立レビュー・公式資料での確認）の過程で見つかった、問題本文・解説の課題と、その対応の記録。

- 確認日: 2026-12-01（根拠のURLはAWS公式ドキュメント。エージェントがWebFetchで取得して確認し、数値を書き換えるもの（S3のリクエストレート、Lambdaのタイムアウト上限、Lambdaの失敗時の記録の内容）は作成者側でも公式ページを取得して再確認した）
- **対応状況: 2026-12-01 に A〜C のすべてを修正済み**（機能拡張とは別のコミット）。正解・選択肢は変更していない（プログラムで前後比較して確認）。
- `revision`: 解説だけの修正は判断に影響しないため据え置き。Q073 は問題文の要件を変えたため 2 に上げた（仕様書5.1）。Q073 の過去の解答は旧版として現行の分析から外れる。
- Lambda のタイムアウト上限は、長く15分（900秒）で、SAA の参考書や問題も15分を前提にしていることが多い。2026年時点の公式ドキュメントでは30分（1,800秒）のため、Q093・Q123 はどちらの前提でも結論が変わらない書き方にした（「以前は15分、2026年時点の公式ドキュメントでは30分」）。

## A. 解説の記述が現在の仕様と異なる（修正を推奨）

| 問題 | 現在の記述 | 確認できた事実 | 修正案 | 根拠 |
|---|---|---|---|---|
| Q082 | 誤答Aの理由「ElastiCacheのAuto ScalingはValkeyやRedis OSSのクラスターが対象で、Memcachedのノード数の自動調整には対応していない」 | 2025年4月以降、Memcachedのクラスターもノード数をターゲット追跡とスケジュールで水平スケーリングできる | 誤答Aの理由を「Auto Scalingでノード数は自動調整できるが、ノードの種類の選定やスケーリングポリシーの設計が必要で、容量の管理を行いたくない要件に合わない」に変更 | https://docs.aws.amazon.com/autoscaling/application/userguide/services-that-can-integrate-elasticache.html |
| Q069 | 誤答Cの理由「クレジットを使い切ると性能が落ちる」 | RDSのdb.t3・db.t4gは既定で無制限モードで、クレジットを使い切っても性能は落ちず追加料金がかかる | 「RDSのT系は既定で無制限モードのため、クレジットを使い切ると追加料金がかかる」に変更（誤答の主因「アクセスのない時間帯の料金がなくならない」は維持） | https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.DBInstanceClass.Types.html |
| Q135 | 「コスト配分タグは有効化した後の費用にのみ適用される」 | 管理アカウントから最大12か月さかのぼって適用（バックフィル）を要求できる（2024年3月〜） | 「既定では有効化した後の費用から適用され、管理アカウントから最大12か月分のバックフィルを要求できる」に変更 | https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-allocation-backfill.html |
| Q093 | 誤答Aの理由「Lambdaは1回の実行が最大15分」 | 関数のタイムアウトの上限は現在1,800秒（30分） | 「最大30分」に変更（大量データの結合・変換に向かないという結論は維持） | https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html |
| Q123 | 誤答Cの理由「Lambdaの1回の実行時間の上限が15分のため、約35分かかる処理を…」 | 上限は現在30分。約35分の処理は30分も超えるため結論は変わらない | 「上限が30分のため」に変更 | 同上 |
| Q111 | 「5,500件以上のGET/HEAD」 | 現行のページでは、パーティション化されたプレフィックスごとに1秒あたり少なくとも11,000件のGET/HEAD | 数値を「11,000件以上」に変更（3,500件のPUT等は変わらず） | https://docs.aws.amazon.com/AmazonS3/latest/userguide/optimizing-performance.html |
| Q011 | 「2025年12月に…新しいAWS Security Hubが一般提供され、従来のSecurity HubはSecurity Hub CSPMに改称された」 | 新しいSecurity HubのGAは2025年12月2日。CSPMの名称は2025年6月のプレビュー発表時点で既に使われている（正確な改称日の公式記述は見つからず） | 「2025年6月に新しいAWS Security Hubが発表され、従来のSecurity HubはSecurity Hub CSPMとなった（新しいSecurity Hubは2025年12月に一般提供）」に変更 | https://aws.amazon.com/security-hub/faqs/ 、https://docs.aws.amazon.com/securityhub/latest/userguide/doc-history.html |
| Q076 | 誤答Bの理由「EC2のステータスチェックは…OSが動作しているアプリケーションの異常は検知できない」 | EC2には現在、オプトインのアプリケーションステータスチェック（HTTP/HTTPSの応答の監視）がある | 「既定のステータスチェック（システム・インスタンス）は…」と限定し、再起動・復旧ではAuto Scalingグループによる置き換えにならない点を理由の中心にする | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/monitoring-system-instance-status-check.html |

## B. 補足の追記を推奨（記述自体は誤りではない）

| 問題 | 内容 | 根拠 |
|---|---|---|
| Q026 | 誤答DのCloudTrail Lakeは、2026年5月31日に新規の顧客への提供を終了した（既存の顧客は継続利用可）。解説に一文追記 | https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-lake-service-availability-change.html |
| Q025 | 誤答CでCloudTrail Lakeを使っている。同上の補足を検討 | 同上 |
| Q094 | Performance Insightsは2026年7月31日に提供を終了し、Database Insightsに移行した。解説の「Performance Insightsの機能を含む」に補足 | 教材確認の結果（cloudwatch.database-insights） |
| Q008・Q036 | SRTの利用条件は公式ドキュメントでは現在も「Business SupportまたはEnterprise Support」。ただしサポートプランは再編中（旧Business Supportは2025年12月2日に新規受付終了、2027年1月1日に終了、後継はBusiness Support+）で、Business Support+がSRTの対象かは公式に明記されていない | https://docs.aws.amazon.com/waf/latest/developerguide/ddos-srt-support.html 、https://docs.aws.amazon.com/awssupport/latest/user/support-plans-eos.html |
| Q138 | 「キャパシティ予約は期間のコミットメントなしに…」は即時の予約に限る。将来日付の予約には最低14日（U・Xインスタンスは12週）のコミットメントがある | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/cr-concepts.html |

## C. 確認できず要確認だったもの

| 問題 | 内容 |
|---|---|
| Q073 | 解説は、Lambdaの非同期呼び出しの失敗時の送信先のレコードに「スタックトレース」が含まれるとしている。独立解答のエージェントはそう判断したが、教材の確認では公式ページに「stack trace」の明記を確認できなかった（関数の応答＝エラーの詳細が含まれることは確認）。→ 公式の記録例（invocation-async-retain-records.html）を作成者側で取得し、`requestContext.condition`（RetriesExhausted）は含まれるが、`responsePayload` にスタックトレースは含まれないことを確認。問題文の要件から「スタックトレース」を外し、解説も「エラーメッセージなどを含む関数の応答」に修正（revision 2）。デッドレターキューとの違い（失敗の条件の有無）は変わらないため正解は同じ |

## D. 確認の結果、問題なしと判断したもの

- Q099（FSx for Lustreのスクラッチでのデータリポジトリの関連付け）: 第1回のレビューで公式のAPIリファレンスにより確認済み
- Q122（Cost Anomaly Detectionで過去の増加を調査できない）: 公式ドキュメントでは、モニター作成後に「今後の」支出を評価するとされている
- Q127（Database Savings Plans）: 2025年12月2日に提供開始、RDS・Auroraも対象であることを確認
- Q030（誤答CのTrusted Advisorのセキュリティチェック）: 2026-12-02、別モデル（GPT-6.2）の照合で「Trusted AdvisorにはIAM Access Analyzer External Accessチェックがあるので、外部共有を分析しないとの断定は見直すべき」と指摘された。公式ページを作成者が確認したところ、このチェックはアカウントで外部アクセスのアナライザーが有効かどうかを判定するもの（Red: 有効でない／Green: 有効）で、共有そのものを分析するものではない。解説の「組織外アカウントへの共有を網羅的・継続的に分析するものではない」は正しいため変更しない（https://docs.aws.amazon.com/awssupport/latest/user/security-checks.html）

## E. 2026-12-02 の追加分（別モデルの照合の所見から作成者が確認）

| 問題 | 現在の記述 | 確認できた事実 | 対応 | 根拠 |
|---|---|---|---|---|
| Q120 | 誤答Cの理由「Trusted Advisorのチェックは使用率の低いリソースを検出するもので、最適なインスタンスタイプやメモリサイズの推奨事項は示さない。すべてのチェックを使うにはビジネス以上のサポートプランも必要」 | 選択肢Cの「使用率の低いEC2インスタンス」「十分に活用されていないEBSボリューム」のチェックは使用率の低さを検出するもの（前者は旧来のチェックとされている）。一方、新しいチェック「Amazon EC2 cost optimization recommendations for instances」はCost Optimization Hubの推奨アクションを表示する（Cost Optimization HubとCompute Optimizerへのオプトインが前提、詳細はCompute Optimizerで確認するよう案内）。Lambdaのメモリサイズのチェックもある。チェックの対象プランは現在Business Support+・Enterprise Support・Unified Operations | **2026-12-02 修正済み**（利用者の承認後、別コミット）。「Trusted Advisorは示さない」という断定をやめ、選択肢Cが挙げる2つのチェックに限定した理由に変更し、新しいチェックの前提とサポートプラン名を現在のものにした。正解（B）と選択肢は変えていない。解説だけの修正のため revision は据え置き | https://docs.aws.amazon.com/awssupport/latest/user/cost-optimization-checks.html 、https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html |
