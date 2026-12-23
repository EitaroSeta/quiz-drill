# 学習データ レビュー記録

`quiz-learning-data.js`・`quiz-learning-hierarchy.js` の内容と、`learning-data-review-log.json` の作業記録を一覧にしたもの（`node scripts/learning-data-review.js` で生成。手で編集しない）。

- 登録済みの問題: 154 / 154問
- 概念: 254件（公式資料で確認済み 236件）
- サービス: 90件（公式資料で確認済み 90件）
- 「確認日」は、教材の記述（summary・判断のポイント・比較の事実部分）を、記載のAWS公式ページと照合した日付。記述の一部でもページで直接確認できなかったもの（推論や否定の主張を含む）は未確認とし、理由を `verificationNote` に記録している。未確認の教材は画面に「未検証」と表示される。
- 弱点判定の基準: 異なる3問以上（`quiz-learning.js` の `SETTINGS.minQuestionsForJudge`）。ここでの「主問題数」は、その概念（分類では配下の概念のいずれか）を主概念に登録した問題の数で、1問が同じ分類の概念を複数もっていても1回と数える。

## 1. 作業実績

15工程、AIエージェントの延べ数 20、修正 123件、最終作業日 2026-12-24。

| 日付 | 工程 | 実施者 | AIエージェント数 | 対象の問題数 | 修正件数 | 内容 |
|---|---|---|---|---|---|---|
| 2026-11-25 | 代表10問のタグと教材の作成 | 作成者（AI） | 0 | 10 | — | 代表10問の主概念・主要サービス・誤答の対応と教材を作成 |
| 2026-11-30 | 残りの問題のタグの下書き | AIエージェント | 7 | 134 | — | 約20問ずつ並行して下書き。新規の概念232件・サービス71件を提案 |
| 2026-11-30 | 概念・サービスのIDの正規化と統合 | 作成者（AI） | 0 | — | — | バッチ間で重複したIDを別名表で統合し、概念247件・サービス89件にした |
| 2026-11-30 | 独立レビュー | AIエージェント（作成に関わっていないもの） | 4 | 144 | 24件（誤答の対応（タグの取り違え） 6、誤答の対応（不足していた概念の追加） 1、教材の要約 7、教材の判断のポイント 9、教材の確認日 1） | 全144問のタグと選択肢の対応、教材の技術的な正しさを点検 |
| 2026-12-01 | AWS公式ドキュメントとの照合 | AIエージェント | 8 | — | 36件（照合で記述を修正して確認済みにしたもの 36） | 全教材をWebFetchで取得した公式ページと照合。記述の一部でも直接確認できないものは未確認とする基準で判定し、基準より緩く判定されていた11件は作成者が未確認に戻した（未確認に戻した件数 11） |
| 2026-12-02 | 概念の階層化（大分類・中分類） | 作成者（AI） | 0 | — | — | 詳細概念を中分類にまとめた（quiz-learning-hierarchy.js）。独立レビューは未実施 |
| 2026-12-02 | 未確認の教材の別モデルによる照合 | 別モデル（GPT-6.2）が照合し、作成者（AI）が引用を確認 | 0 | — | 24件（照合で記述を修正して確認済みにしたもの 24） | 未確認の教材44件（概念37・サービス7）を依頼ファイル（review-requests/unverified-materials.md）で別モデルに照合させた。結果は修正24件・確認1件・未確認19件。確認済み・修正とされた25件の根拠の引用（46ページ）は、作成者がページを取得して全件が本文に存在することを確かめた（1件は本文中のタグで文字列一致しなかったため原文を目視で確認）。未確認の19件は従来の理由に照合者の所見を追記した。反映記録は review-requests/results/unverified-materials.applied.json |
| 2026-12-02 | 概念の階層の別モデルによるレビュー | 別モデル（GPT-6.2）が提案し、作成者（AI）が採否を判断 | 0 | — | 33件（概念の移動 13、分類の新設 4、分類の分割 1、分類の名称変更 15） | 49分類の評価（妥当31・問題あり18）と、移動14・名称変更15・分割1・新設5の提案を受けた。採用30・変更して採用3・不採用2。フローログとミラーリングは提案の新分類ではなく、CloudTrailとの比較概念がある記録の分類へ移した。分割は、作成者が主問題数のために統合していたイベント配送とワークフローを元に戻すもの。中分類は39→44件、判定に必要な主問題数がある中分類は32/39→30/44。採否と理由は review-requests/results/concept-hierarchy.decisions.json |
| 2026-12-02 | 別モデルの所見の追加確認（Trusted Advisor） | 作成者（AI） | 0 | — | 2件（教材の比較を修正して確認済みにしたもの 1、教材の未確認理由の追記 1） | 別モデルが未確認の理由に書いた「既存の否定の記述が誤っている可能性」2件を作成者が公式ページで確認。cost.rightsizing-recommendation-tools は比較を改めて全記述を確認済みにした。trusted-advisor.security-checks は指摘が当たらない（チェックはアナライザーの有効化の有無を見るだけ）ことを確認し、理由を追記。問題本文の対応（Q120の解説修正、Q030は変更なし）は QUESTION_ISSUES.md のE節・D節と別コミット |
| 2026-12-16 | 新しい問題10問（Q145〜Q154）の学習データ | 作成者（AI） | 1 | — | 0件（） | 既存の問題で正解として問われていない論点（AssumeRole、インターフェイスエンドポイント、Control Tower、Direct ConnectのVPNバックアップ、Gateway Load Balancer、ステップスケーリング、EFA、Transit Gateway、Budgetsの予算アクション、リージョン間の転送費用）の10問を追加し、学習データを付けた。新しい概念7件・サービス1件。問題と教材の根拠は、照合エージェント1つと作成者が公式ページを取得して確かめた。確認できなかった記述（比較の推論、料金ページの原文、VPNの費用、LAG）を含む概念5件は未確認のまま。独立レビューはしていない |
| 2026-12-16 | Q145〜Q154で未確認だった概念5件の公式資料照合 | 作成者（AI） | 0 | — | 4件（記述を確認できる範囲に修正 4） | 未確認だった5件（Control Tower、Direct ConnectのVPNバックアップ、Gateway Load Balancer、EFA、リージョン間の転送費用）を、作成者が公式ページ（ドキュメントの.md版、S3料金ページのHTML、Direct ConnectのFAQ）を取得して照合した。推論だった比較の記述4件を公式の記載に沿って書き換え（StackSetsの比較→Organizationsとの関係、LAGは同じエンドポイントで終端、Network Firewallはマネージド型、EFAはクラスター配置グループでの起動が推奨で必須ではない）、5件とも確認済みにした。 |
| 2026-12-23 | 概念の図（試作4件） | 作成者（AI） | 0 | — | 0件（） | 経路の理解が要る4概念（ゲートウェイ/インターフェースエンドポイント、Direct ConnectとVPNのバックアップ、Gateway Load Balancer、RDSのマルチAZとリードレプリカ）に図を付けた。図の各要素（料金の有無、ENI、BGPルートの優先、GENEVE 6081とルートテーブルによる経路の順序、同期/非同期レプリケーションとスタンバイの読み取り不可）は、作成者が公式ページ（.md版）を取得して確認した。独立レビューはしていない |
| 2026-12-23 | 概念の図の追加（12件、計16件） | 作成者（AI） | 0 | — | 0件（） | 問題数と誤答の多い概念から、構成や流れの理解が要る12概念（S3ライフサイクル、クロスアカウントアクセス、SCPの範囲、セキュリティグループとネットワークACL、OAC、SQSのデッドレターキュー、災害対策の戦略、Auroraグローバルデータベース、イベントソースマッピング、Cognito、TLS終端、VPCピアリングとTransit Gateway）に図を付けた。図には確認済みの教材の記述と、作成者が公式ページ（.md版）で確認した事実（ピアリングは推移しない、パイロットライトとウォームスタンバイの違い、maxReceiveCount、イベントポーラー、IDプールのトークン交換、SCPがメンバーのルートユーザーにも効くこと、NLBのTCPリスナーでのパススルー、OACとバケットポリシー）だけを描いた。独立レビューはしていない |
| 2026-12-24 | 概念の図の追加（39件、計55件） | 作成者（AI） | 0 | — | 0件（） | 公式資料で確認済みの概念のうち、経路・構成・流れ・比較を図にすると理解しやすい39概念（NAT Gateway、PrivateLink、Route 53のルーティング、オリジンフェイルオーバー、ルートテーブル、ALBのリスナールール、クロスゾーン負荷分散、Global Accelerator、エンドポイントの範囲とプライベートDNS、ファンアウト、SNSとSQS、可視性タイムアウト、Lambdaの失敗時の送信先、タスクトークン、DAX、グローバルテーブル、Streams、KinesisとFirehose、キャッシュ戦略、RDS Proxy、Auroraのエンドポイント、Glue、EC2のロール、組織の証跡、アクセス許可の境界、配置グループ、ライフサイクルフック、Storage Gateway、VPCの共有、マルチパートアップロードなど）に図を付けた。図には確認済みの教材の記述と、作成者が公式ページ（.md版）で確認した事実（NAT Gatewayはパブリックサブネットに置く、境界とポリシーの共通部分、Pending:Wait/Proceed、SendTaskSuccess、可視性タイムアウトの既定値、組織の証跡の対象）だけを描いた。未確認の概念には図を付けていない。独立レビューはしていない |
| 2026-12-24 | 概念の比較表（48件） | 作成者（AI） | 0 | — | 0件（） | 種類や方式を比べる48概念（S3ストレージクラス・Glacierの取り出し階層・暗号化方式、EBS・EFS、購入オプションとSavings Plans、Auto Scaling、DynamoDB、RDS、Secrets ManagerとParameter Store、KMS、Shield、ログの記録先、コスト管理ツール、ECSとEKS、災害対策の戦略、セキュリティグループとネットワークACLなど）に比較表を付けた。表は公式資料で確認済みの教材の記述（summary・decisionPoints・comparisons）だけから作り、教材に書かれていない項目は「—」とした。公式ページの再取得はしていないため、確認日は元の教材の確認日を引き継いだ。独立レビューはしていない |

限界: 別のモデルによる確認は 未確認の教材の別モデルによる照合（GPT-6.2、2026-12-02）、概念の階層の別モデルによるレビュー（GPT-6.2、2026-12-02） だけで、それ以外の工程は同系統のAIモデルによる。別モデルの結果も作成者（AI）が引用の確認・採否の判断をしてから反映しており、人による確認はしていない。教材は試験対策の要約で、AWSの仕様・料金・名称は変わるため、確認日以降に古くなる可能性がある。

不採用にした提案: 概念の階層の別モデルによるレビュー 2件。

## 2. 概念の階層と弱点判定の可否

詳細概念の多くは1〜2問にしか主概念として登録されておらず、単独では弱点判定の基準（異なる3問）に届かない。中分類・大分類にまとめると判定できる範囲が広がる。

| 単位 | 判定に必要な主問題数がある割合 |
|---|---|
| 大分類 | 10/10（100%） |
| 中分類 | 30/44（68%） |
| 詳細概念 | 5/254（2%） |

- 誤答分析専用の概念（主概念として登録された問題がなく、誤答・選び忘れのメッセージからだけ参照される）: 65件。主問題数は0だが、誤答の傾向から復習を勧める教材として使う。

### 2.1 分類ごとの主問題数

| 大分類 | 中分類 | 詳細概念数 | 主問題数 | 判定 |
|---|---|---|---|---|
| **セキュリティとID**（security） | （大分類の合計） | 53 | 35 | 判定可 |
| セキュリティとID | IAMとアクセス制御（security-iam） | 8 | 6 | 判定可 |
| セキュリティとID | 利用者の認証（Cognito・IAM Identity Center）（security-user-auth） | 5 | 3 | 判定可 |
| セキュリティとID | アカウント統制と設定の評価・修復（security-multi-account） | 6 | 4 | 判定可 |
| セキュリティとID | データ暗号化・鍵管理・TLS（security-encryption） | 10 | 8 | 判定可 |
| セキュリティとID | セキュリティ評価・脅威検出・調査（security-threat-detection） | 11 | 6 | 判定可 |
| セキュリティとID | 境界の防御（WAF・Shield・Network Firewall）（security-edge-protection） | 7 | 5 | 判定可 |
| セキュリティとID | 認証情報・設定値の保管と更新（security-secrets） | 3 | 2 | 判定材料不足 |
| セキュリティとID | コンテンツのアクセス認可（S3・CloudFront）（security-content-access） | 3 | 2 | 判定材料不足 |
| **ネットワークとコンテンツ配信**（networking） | （大分類の合計） | 33 | 21 | 判定可 |
| ネットワークとコンテンツ配信 | VPCの経路とトラフィックの制御（networking-vpc） | 4 | 2 | 判定材料不足 |
| ネットワークとコンテンツ配信 | VPCエンドポイントとプライベート接続（networking-private-access） | 6 | 4 | 判定可 |
| ネットワークとコンテンツ配信 | VPC共有・VPC間接続・ハイブリッド接続（networking-interconnect） | 5 | 5 | 判定可 |
| ネットワークとコンテンツ配信 | ロードバランシング（networking-load-balancing） | 10 | 5 | 判定可 |
| ネットワークとコンテンツ配信 | DNSとルーティング（Route 53）（networking-dns） | 3 | 3 | 判定可 |
| ネットワークとコンテンツ配信 | エッジ配信・キャッシュ・高速化（networking-edge-delivery） | 5 | 3 | 判定可 |
| **コンピューティング**（compute） | （大分類の合計） | 29 | 22 | 判定可 |
| コンピューティング | EC2の選定・配置・容量確保・状態監視（compute-ec2） | 6 | 4 | 判定可 |
| コンピューティング | Auto Scaling（compute-auto-scaling） | 10 | 8 | 判定可 |
| コンピューティング | Lambdaの実行モデルと失敗時の扱い（compute-lambda） | 8 | 7 | 判定可 |
| コンピューティング | コンテナとバッチ処理（compute-containers-batch） | 5 | 3 | 判定可 |
| **ストレージ**（storage） | （大分類の合計） | 22 | 22 | 判定可 |
| ストレージ | S3ストレージクラス・ライフサイクル・使用状況（storage-s3-classes） | 6 | 9 | 判定可 |
| ストレージ | S3のデータ保護とレプリケーション（storage-s3-protection） | 5 | 6 | 判定可 |
| ストレージ | S3の性能とデータ転送（storage-s3-performance） | 4 | 2 | 判定材料不足 |
| ストレージ | ブロック・ファイルストレージの選定と性能（storage-block-file） | 6 | 5 | 判定可 |
| ストレージ | ハイブリッドストレージ（Storage Gateway）（storage-hybrid） | 1 | 1 | 判定材料不足 |
| **データベース**（database） | （大分類の合計） | 33 | 24 | 判定可 |
| データベース | RDSの可用性・負荷分散・接続管理（database-rds-ha） | 5 | 3 | 判定可 |
| データベース | RDSの運用（復旧・監視・停止）（database-rds-operations） | 5 | 2 | 判定材料不足 |
| データベース | Aurora（database-aurora） | 6 | 5 | 判定可 |
| データベース | DynamoDB（database-dynamodb） | 9 | 8 | 判定可 |
| データベース | キャッシュとインメモリデータ活用（ElastiCache）（database-caching） | 6 | 4 | 判定可 |
| データベース | データベースの選定（database-selection） | 2 | 2 | 判定材料不足 |
| **アプリケーションの統合**（integration） | （大分類の合計） | 23 | 10 | 判定可 |
| アプリケーションの統合 | キュー（SQS）と冪等性（integration-queues） | 8 | 5 | 判定可 |
| アプリケーションの統合 | イベント通知・配送（SNS・EventBridge）（integration-event-routing） | 6 | 2 | 判定材料不足 |
| アプリケーションの統合 | ワークフロー・状態管理（Step Functions）（integration-workflow） | 4 | 1 | 判定材料不足 |
| アプリケーションの統合 | API Gateway（integration-api） | 5 | 3 | 判定可 |
| **分析と機械学習**（analytics） | （大分類の合計） | 18 | 10 | 判定可 |
| 分析と機械学習 | ストリーミング（Kinesis・Firehose）（analytics-streaming） | 7 | 3 | 判定可 |
| 分析と機械学習 | SQL分析・データウェアハウス・検索（analytics-query） | 6 | 4 | 判定可 |
| 分析と機械学習 | データ変換・分散処理（Glue・EMR）（analytics-processing） | 4 | 2 | 判定材料不足 |
| 分析と機械学習 | 機械学習モデルの推論方式（analytics-ml） | 1 | 1 | 判定材料不足 |
| **監視・記録・運用**（operations） | （大分類の合計） | 13 | 4 | 判定可 |
| 監視・記録・運用 | 操作・通信の記録とログの管理・保管（operations-audit-logging） | 9 | 3 | 判定可 |
| 監視・記録・運用 | 運用の効率化（Systems Manager・Trusted Advisor）（operations-management） | 4 | 1 | 判定材料不足 |
| **コスト管理**（cost） | （大分類の合計） | 19 | 15 | 判定可 |
| コスト管理 | 購入オプションとコミットメント（cost-purchasing） | 8 | 6 | 判定可 |
| コスト管理 | コスト可視化・管理・最適化ツール（cost-visibility） | 9 | 7 | 判定可 |
| コスト管理 | 使い方による費用の削減（cost-architecture） | 2 | 2 | 判定材料不足 |
| **移行・バックアップ・災害対策**（resilience） | （大分類の合計） | 11 | 5 | 判定可 |
| 移行・バックアップ・災害対策 | バックアップと災害対策（resilience-backup-dr） | 6 | 4 | 判定可 |
| 移行・バックアップ・災害対策 | データの移行と転送（resilience-migration） | 5 | 1 | 判定材料不足 |

### 2.2 大分類・中分類・詳細概念の対応表

「主問題数」は詳細概念ごとの数（0は誤答分析専用）。「誤答で参照」は誤答・選び忘れのメッセージから参照している問題の数。

| 大分類 | 中分類 | 詳細概念 | 名称 | 主問題数 | 誤答で参照 | 確認日 |
|---|---|---|---|---|---|---|
| セキュリティとID | IAMとアクセス制御 | iam.access-analyzer-external-access | IAM Access Analyzerの外部アクセス分析 | 1 | 1 | 2026-12-01 |
| セキュリティとID | IAMとアクセス制御 | iam.access-analyzer-policy-generation | IAM Access Analyzerのポリシー生成 | 0 | 1 | 2026-12-01 |
| セキュリティとID | IAMとアクセス制御 | iam.cross-account-access | クロスアカウントアクセスの方式 | 3 | 3 | 2026-12-01 |
| セキュリティとID | IAMとアクセス制御 | iam.ec2-role | EC2のIAMロールとインスタンスプロファイル | 1 | 0 | 2026-12-01 |
| セキュリティとID | IAMとアクセス制御 | iam.least-privilege | 最小権限の原則 | 1 | 3 | 2026-12-01 |
| セキュリティとID | IAMとアクセス制御 | iam.permissions-boundary | アクセス許可の境界 | 1 | 3 | 2026-12-01 |
| セキュリティとID | IAMとアクセス制御 | iam.temporary-credentials | 一時的な認証情報と長期的な認証情報 | 0 | 5 | 未確認 |
| セキュリティとID | IAMとアクセス制御 | iam.workload-identity | ワークロードの場所に応じた認証方式 | 0 | 1 | 2026-12-01 |
| セキュリティとID | 利用者の認証（Cognito・IAM Identity Center） | cognito.identity-pool-policy-variables | IDプールのロールとポリシー変数による利用者ごとの制限 | 1 | 0 | 2026-12-02 |
| セキュリティとID | 利用者の認証（Cognito・IAM Identity Center） | cognito.user-pool-vs-identity-pool | CognitoユーザープールとIDプールの違い | 2 | 2 | 2026-12-01 |
| セキュリティとID | 利用者の認証（Cognito・IAM Identity Center） | cognito.user-pools | Cognitoユーザープールの用途 | 0 | 1 | 2026-12-01 |
| セキュリティとID | 利用者の認証（Cognito・IAM Identity Center） | identity-center.identity-source | IAM Identity Centerと外部IDソース | 1 | 1 | 2026-12-01 |
| セキュリティとID | 利用者の認証（Cognito・IAM Identity Center） | identity-center.workforce-access | IAM Identity Centerの用途（従業員向けアクセス管理） | 0 | 1 | 2026-12-01 |
| セキュリティとID | アカウント統制と設定の評価・修復 | org.scp-scope | SCPの適用範囲 | 2 | 5 | 2026-11-25 |
| セキュリティとID | アカウント統制と設定の評価・修復 | org.region-restriction | aws:RequestedRegionによるリージョン制限とグローバルサービス | 1 | 0 | 2026-11-25 |
| セキュリティとID | アカウント統制と設定の評価・修復 | controltower.landing-zone | AWS Control Towerのランディングゾーンとコントロール | 1 | 1 | 2026-12-16 |
| セキュリティとID | アカウント統制と設定の評価・修復 | governance.preventive-vs-detective | 予防的な統制と発見的な統制 | 1 | 7 | 2026-12-01 |
| セキュリティとID | アカウント統制と設定の評価・修復 | config.managed-rules | AWS Configのマネージドルール | 0 | 3 | 2026-12-01 |
| セキュリティとID | アカウント統制と設定の評価・修復 | config.rules-remediation | Configルールによる検出と自動修復 | 1 | 1 | 未確認 |
| セキュリティとID | データ暗号化・鍵管理・TLS | kms.aws-managed-vs-customer-managed | カスタマーマネージドキーとAWSマネージドキー | 2 | 2 | 2026-12-01 |
| セキュリティとID | データ暗号化・鍵管理・TLS | kms.key-material-origin | KMSキーのキーマテリアルの出所（インポート・カスタムキーストア） | 0 | 1 | 2026-12-01 |
| セキュリティとID | データ暗号化・鍵管理・TLS | kms.key-rotation | KMSキーの自動ローテーション | 1 | 2 | 2026-12-01 |
| セキュリティとID | データ暗号化・鍵管理・TLS | s3.encryption-options | S3のサーバー側暗号化の方式（SSE-S3・SSE-KMS・SSE-C） | 2 | 2 | 2026-12-01 |
| セキュリティとID | データ暗号化・鍵管理・TLS | s3.encryption-enforcement | S3の暗号化方式の強制 | 1 | 1 | 2026-12-01 |
| セキュリティとID | データ暗号化・鍵管理・TLS | s3.bucket-keys | S3バケットキー | 0 | 1 | 2026-12-01 |
| セキュリティとID | データ暗号化・鍵管理・TLS | s3.secure-transport | aws:SecureTransportによるHTTPS強制 | 1 | 0 | 2026-12-01 |
| セキュリティとID | データ暗号化・鍵管理・TLS | ebs.default-encryption | EBSのデフォルト暗号化 | 1 | 2 | 未確認 |
| セキュリティとID | データ暗号化・鍵管理・TLS | rds.encrypt-existing-instance | 暗号化されていないRDSインスタンスの暗号化 | 1 | 1 | 2026-12-01 |
| セキュリティとID | データ暗号化・鍵管理・TLS | acm.certificate-types-renewal | ACMの証明書の種類と自動更新 | 1 | 1 | 2026-12-01 |
| セキュリティとID | セキュリティ評価・脅威検出・調査 | guardduty.protection-plans | GuardDutyの保護プラン | 1 | 1 | 2026-12-01 |
| セキュリティとID | セキュリティ評価・脅威検出・調査 | guardduty.threat-detection | GuardDutyによる脅威検出 | 1 | 5 | 2026-12-01 |
| セキュリティとID | セキュリティ評価・脅威検出・調査 | inspector.vulnerability-scanning | Inspectorによる脆弱性とネットワーク到達性の評価 | 1 | 3 | 2026-12-01 |
| セキュリティとID | セキュリティ評価・脅威検出・調査 | detective.behavior-graph | Detectiveの行動グラフによる調査 | 1 | 1 | 2026-12-01 |
| セキュリティとID | セキュリティ評価・脅威検出・調査 | macie.custom-data-identifiers | Macieのカスタムデータ識別子 | 1 | 1 | 2026-12-01 |
| セキュリティとID | セキュリティ評価・脅威検出・調査 | macie.discovery-methods | Macieの自動化された機密データ検出と検出ジョブ | 1 | 1 | 2026-12-02 |
| セキュリティとID | セキュリティ評価・脅威検出・調査 | securityhub.cross-region-aggregation | Security Hub CSPMのクロスリージョン集約 | 1 | 2 | 2026-12-01 |
| セキュリティとID | セキュリティ評価・脅威検出・調査 | securityhub.insights | Security Hub CSPMのインサイト | 0 | 1 | 2026-12-01 |
| セキュリティとID | セキュリティ評価・脅威検出・調査 | securityhub.security-standards | Security Hub CSPMのセキュリティ標準と検出結果の集約 | 1 | 2 | 2026-12-01 |
| セキュリティとID | セキュリティ評価・脅威検出・調査 | security.automated-response | 検出結果をきっかけにした自動対応 | 1 | 0 | 2026-12-01 |
| セキュリティとID | セキュリティ評価・脅威検出・調査 | trusted-advisor.security-checks | Trusted Advisorのセキュリティチェック | 0 | 1 | 未確認 |
| セキュリティとID | 境界の防御（WAF・Shield・Network Firewall） | waf.managed-rule-groups | WAFのAWSマネージドルールグループの選択 | 2 | 2 | 2026-12-01 |
| セキュリティとID | 境界の防御（WAF・Shield・Network Firewall） | waf.protected-resources | WAFが保護する対象 | 0 | 2 | 2026-12-01 |
| セキュリティとID | 境界の防御（WAF・Shield・Network Firewall） | waf.rate-based-rules | WAFのレートベースルール | 0 | 3 | 2026-12-01 |
| セキュリティとID | 境界の防御（WAF・Shield・Network Firewall） | shield.standard-vs-advanced | Shield StandardとShield Advanced | 2 | 2 | 2026-12-01 |
| セキュリティとID | 境界の防御（WAF・Shield・Network Firewall） | fms.prerequisites | Firewall Managerの前提条件 | 1 | 1 | 2026-12-01 |
| セキュリティとID | 境界の防御（WAF・Shield・Network Firewall） | network-firewall.use-cases | AWS Network Firewallの用途 | 1 | 3 | 2026-12-01 |
| セキュリティとID | 境界の防御（WAF・Shield・Network Firewall） | route53.dns-firewall | Route 53 Resolver DNS Firewall | 0 | 1 | 2026-12-01 |
| セキュリティとID | 認証情報・設定値の保管と更新 | secretsmanager.rotation-strategies | Secrets Managerのローテーション戦略（単一ユーザーと交代ユーザー） | 1 | 1 | 2026-12-02 |
| セキュリティとID | 認証情報・設定値の保管と更新 | secretsmanager.vs-parameter-store | Secrets ManagerとParameter Storeの使い分け | 1 | 2 | 2026-12-01 |
| セキュリティとID | 認証情報・設定値の保管と更新 | systems-manager.parameter-store-tiers | Parameter Storeの標準パラメータとアドバンスドパラメータ | 1 | 1 | 2026-12-01 |
| セキュリティとID | コンテンツのアクセス認可（S3・CloudFront） | cloudfront.origin-access-control | CloudFrontのオリジンアクセスコントロール（OAC） | 2 | 1 | 2026-12-01 |
| セキュリティとID | コンテンツのアクセス認可（S3・CloudFront） | cloudfront.signed-urls-vs-cookies | CloudFrontの署名付きURLと署名付きCookie | 1 | 1 | 2026-12-02 |
| セキュリティとID | コンテンツのアクセス認可（S3・CloudFront） | s3.presigned-urls | S3の署名付きURL | 0 | 2 | 2026-12-01 |
| ネットワークとコンテンツ配信 | VPCの経路とトラフィックの制御 | vpc.route-table-longest-prefix | VPCルートテーブルの最長プレフィックス一致 | 1 | 1 | 2026-12-02 |
| ネットワークとコンテンツ配信 | VPCの経路とトラフィックの制御 | vpc.security-group-references | セキュリティグループの参照 | 1 | 1 | 2026-12-01 |
| ネットワークとコンテンツ配信 | VPCの経路とトラフィックの制御 | vpc.security-group-vs-nacl | セキュリティグループとネットワークACLの違い | 1 | 1 | 2026-12-01 |
| ネットワークとコンテンツ配信 | VPCの経路とトラフィックの制御 | vpc.nat-gateway-vs-nat-instance | NAT GatewayとNATインスタンス | 0 | 2 | 2026-12-01 |
| ネットワークとコンテンツ配信 | VPCエンドポイントとプライベート接続 | vpc.endpoint-policy | VPCエンドポイントポリシーの効果範囲 | 1 | 2 | 2026-12-01 |
| ネットワークとコンテンツ配信 | VPCエンドポイントとプライベート接続 | vpc.gateway-endpoint-scope | ゲートウェイエンドポイントを利用できる範囲 | 0 | 2 | 2026-12-01 |
| ネットワークとコンテンツ配信 | VPCエンドポイントとプライベート接続 | vpc.gateway-vs-interface-endpoint | ゲートウェイエンドポイントとインターフェースエンドポイント | 2 | 2 | 2026-12-01 |
| ネットワークとコンテンツ配信 | VPCエンドポイントとプライベート接続 | vpc.interface-endpoint-private-dns | インターフェイスエンドポイントのプライベートDNS | 1 | 1 | 2026-12-16 |
| ネットワークとコンテンツ配信 | VPCエンドポイントとプライベート接続 | privatelink.endpoint-services | VPCエンドポイントサービス（PrivateLink）による提供 | 1 | 4 | 2026-12-02 |
| ネットワークとコンテンツ配信 | VPCエンドポイントとプライベート接続 | s3.source-vpce-condition | aws:SourceVpceによるアクセス元VPCエンドポイントの制限 | 1 | 0 | 2026-12-01 |
| ネットワークとコンテンツ配信 | VPC共有・VPC間接続・ハイブリッド接続 | vpc.peering-vs-transit-gateway | VPCピアリングとTransit Gatewayの使い分け | 1 | 2 | 2026-12-01 |
| ネットワークとコンテンツ配信 | VPC共有・VPC間接続・ハイブリッド接続 | transit-gateway.use-cases | Transit Gatewayの用途と制約 | 1 | 3 | 2026-12-02 |
| ネットワークとコンテンツ配信 | VPC共有・VPC間接続・ハイブリッド接続 | vpc.sharing | VPCの共有（AWS RAM） | 1 | 1 | 2026-12-01 |
| ネットワークとコンテンツ配信 | VPC共有・VPC間接続・ハイブリッド接続 | direct-connect.vs-vpn | Direct ConnectとSite-to-Site VPNの使い分け | 1 | 1 | 未確認 |
| ネットワークとコンテンツ配信 | VPC共有・VPC間接続・ハイブリッド接続 | direct-connect.vpn-backup | Direct ConnectのバックアップとしてのSite-to-Site VPN | 1 | 1 | 2026-12-16 |
| ネットワークとコンテンツ配信 | ロードバランシング | elb.alb-vs-nlb | ALBとNLBの使い分け | 1 | 1 | 未確認 |
| ネットワークとコンテンツ配信 | ロードバランシング | elb.cross-zone-load-balancing | クロスゾーン負荷分散 | 0 | 1 | 2026-12-01 |
| ネットワークとコンテンツ配信 | ロードバランシング | elb.deregistration-delay | ターゲットグループの登録解除の遅延（Connection Draining） | 1 | 0 | 2026-12-01 |
| ネットワークとコンテンツ配信 | ロードバランシング | elb.idle-timeout | ロードバランサーの接続アイドルタイムアウト | 0 | 1 | 2026-12-01 |
| ネットワークとコンテンツ配信 | ロードバランシング | elb.listener-rules | ALBのリスナールール（パス・ホストベースのルーティング） | 1 | 2 | 2026-12-01 |
| ネットワークとコンテンツ配信 | ロードバランシング | elb.load-balancer-types | ALB・NLB・GWLBの使い分け | 1 | 2 | 未確認 |
| ネットワークとコンテンツ配信 | ロードバランシング | elb.gateway-load-balancer | Gateway Load Balancerによる仮想アプライアンスの挿入 | 1 | 1 | 2026-12-16 |
| ネットワークとコンテンツ配信 | ロードバランシング | elb.sticky-sessions | ロードバランサーのスティッキーセッション | 0 | 2 | 2026-12-01 |
| ネットワークとコンテンツ配信 | ロードバランシング | elb.tls-termination | ロードバランサーでのTLS終端とパススルー | 1 | 1 | 2026-12-01 |
| ネットワークとコンテンツ配信 | ロードバランシング | elb.weighted-target-groups | ALBの加重ターゲットグループ | 1 | 1 | 2026-12-02 |
| ネットワークとコンテンツ配信 | DNSとルーティング（Route 53） | route53.alias-records | Route 53のエイリアスレコード | 1 | 1 | 2026-12-01 |
| ネットワークとコンテンツ配信 | DNSとルーティング（Route 53） | route53.evaluate-target-health | Route 53のヘルスチェックとターゲットのヘルスの評価 | 2 | 1 | 2026-12-01 |
| ネットワークとコンテンツ配信 | DNSとルーティング（Route 53） | route53.routing-policies | Route 53のルーティングポリシーの使い分け | 2 | 7 | 2026-12-01 |
| ネットワークとコンテンツ配信 | エッジ配信・キャッシュ・高速化 | cloudfront.data-transfer-cost | CloudFrontによるデータ転送費用の削減 | 1 | 1 | 2026-12-01 |
| ネットワークとコンテンツ配信 | エッジ配信・キャッシュ・高速化 | cloudfront.dynamic-content-caching | CloudFrontでキャッシュできるコンテンツ | 0 | 1 | 2026-12-01 |
| ネットワークとコンテンツ配信 | エッジ配信・キャッシュ・高速化 | cloudfront.origin-failover | CloudFrontのオリジンフェイルオーバー | 1 | 1 | 2026-12-01 |
| ネットワークとコンテンツ配信 | エッジ配信・キャッシュ・高速化 | cloudfront.origin-shield | CloudFrontのOrigin Shield | 0 | 1 | 2026-12-01 |
| ネットワークとコンテンツ配信 | エッジ配信・キャッシュ・高速化 | global-accelerator.vs-cloudfront | Global AcceleratorとCloudFrontの使い分け | 1 | 2 | 2026-12-01 |
| コンピューティング | EC2の選定・配置・容量確保・状態監視 | ec2.burstable-instances | バースト可能なインスタンス | 0 | 2 | 2026-12-01 |
| コンピューティング | EC2の選定・配置・容量確保・状態監視 | ec2.placement-groups | EC2の配置グループ（クラスター・スプレッド・パーティション） | 1 | 2 | 2026-12-01 |
| コンピューティング | EC2の選定・配置・容量確保・状態監視 | ec2.efa | Elastic Fabric Adapter（EFA） | 1 | 1 | 2026-12-16 |
| コンピューティング | EC2の選定・配置・容量確保・状態監視 | ec2.rightsizing-instance-selection | 使用率に基づくインスタンスタイプの選定 | 1 | 1 | 2026-12-01 |
| コンピューティング | EC2の選定・配置・容量確保・状態監視 | ec2.status-checks | EC2のステータスチェック | 0 | 1 | 2026-12-01 |
| コンピューティング | EC2の選定・配置・容量確保・状態監視 | ec2.capacity-reservations | EC2オンデマンドキャパシティ予約 | 1 | 1 | 2026-12-01 |
| コンピューティング | Auto Scaling | autoscaling.cooldown | Auto Scalingのクールダウン期間 | 0 | 2 | 2026-12-01 |
| コンピューティング | Auto Scaling | autoscaling.grace-period-vs-warmup | ヘルスチェックの猶予期間とインスタンスウォームアップ | 0 | 1 | 2026-12-01 |
| コンピューティング | Auto Scaling | autoscaling.health-checks | Auto Scalingグループのヘルスチェックの種類と猶予期間 | 1 | 2 | 2026-12-01 |
| コンピューティング | Auto Scaling | autoscaling.lifecycle-hooks | Auto Scalingのライフサイクルフック | 2 | 2 | 2026-12-02 |
| コンピューティング | Auto Scaling | autoscaling.mixed-instances-policy | Auto Scalingの混合インスタンスポリシー | 1 | 1 | 2026-12-01 |
| コンピューティング | Auto Scaling | autoscaling.predictive-scaling | Auto Scalingの予測スケーリング | 1 | 1 | 2026-12-01 |
| コンピューティング | Auto Scaling | autoscaling.queue-backlog-scaling | SQSのバックログに基づくAuto Scaling | 1 | 1 | 2026-12-01 |
| コンピューティング | Auto Scaling | autoscaling.scaling-policies | Auto Scalingのスケーリングポリシーの種類 | 2 | 2 | 2026-12-01 |
| コンピューティング | Auto Scaling | autoscaling.scheduled-actions | スケジュールされたスケーリングとターゲット追跡 | 0 | 3 | 2026-12-01 |
| コンピューティング | Auto Scaling | autoscaling.warm-pools | Auto Scalingのウォームプール | 1 | 1 | 2026-12-01 |
| コンピューティング | Lambdaの実行モデルと失敗時の扱い | lambda.execution-limits | Lambdaの実行時間とリソースの上限 | 1 | 2 | 2026-12-01 |
| コンピューティング | Lambdaの実行モデルと失敗時の扱い | lambda.provisioned-concurrency | Lambdaのプロビジョニングされた同時実行数 | 2 | 3 | 2026-12-01 |
| コンピューティング | Lambdaの実行モデルと失敗時の扱い | lambda.reserved-concurrency | Lambdaの予約された同時実行数 | 1 | 5 | 2026-12-01 |
| コンピューティング | Lambdaの実行モデルと失敗時の扱い | lambda.snapstart | Lambda SnapStart | 1 | 1 | 2026-12-01 |
| コンピューティング | Lambdaの実行モデルと失敗時の扱い | lambda.event-source-mapping | Lambdaのイベントソースマッピング | 2 | 2 | 2026-12-01 |
| コンピューティング | Lambdaの実行モデルと失敗時の扱い | lambda.partial-batch-response | 部分的なバッチレスポンス | 1 | 1 | 2026-12-01 |
| コンピューティング | Lambdaの実行モデルと失敗時の扱い | lambda.failure-handling | Lambdaの失敗時の扱い（呼び出し方式ごと） | 2 | 2 | 未確認 |
| コンピューティング | Lambdaの実行モデルと失敗時の扱い | lambda.destinations-vs-dlq | Lambdaの非同期呼び出しの送信先とデッドレターキュー | 1 | 1 | 2026-12-01 |
| コンピューティング | コンテナとバッチ処理 | containers.ecs-vs-eks | ECSとEKSの使い分け | 1 | 2 | 2026-12-01 |
| コンピューティング | コンテナとバッチ処理 | ecs.launch-types | ECSのFargateとEC2起動タイプ | 1 | 1 | 未確認 |
| コンピューティング | コンテナとバッチ処理 | ecs.service-auto-scaling | ECSサービスのAuto Scaling | 0 | 1 | 2026-12-02 |
| コンピューティング | コンテナとバッチ処理 | eks.compute-options | EKSのノードの選択肢（マネージド型ノードグループ・セルフマネージド型・Fargate） | 1 | 1 | 2026-12-01 |
| コンピューティング | コンテナとバッチ処理 | batch.compute-environments | AWS Batchのコンピューティング環境 | 1 | 0 | 2026-12-01 |
| ストレージ | S3ストレージクラス・ライフサイクル・使用状況 | s3.storage-classes | S3ストレージクラスの選択 | 4 | 7 | 2026-12-01 |
| ストレージ | S3ストレージクラス・ライフサイクル・使用状況 | s3.intelligent-tiering | S3 Intelligent-Tiering | 1 | 3 | 2026-12-01 |
| ストレージ | S3ストレージクラス・ライフサイクル・使用状況 | s3.lifecycle-rules | S3ライフサイクルルール | 5 | 6 | 2026-12-01 |
| ストレージ | S3ストレージクラス・ライフサイクル・使用状況 | s3.glacier-retrieval-tiers | S3 Glacierの取り出し階層 | 1 | 1 | 2026-12-01 |
| ストレージ | S3ストレージクラス・ライフサイクル・使用状況 | s3.incomplete-multipart-upload | 未完了のマルチパートアップロードの削除 | 1 | 1 | 2026-12-02 |
| ストレージ | S3ストレージクラス・ライフサイクル・使用状況 | s3.storage-lens | S3 Storage Lensによる使用状況の可視化 | 1 | 2 | 未確認 |
| ストレージ | S3のデータ保護とレプリケーション | s3.versioning | S3のバージョニング | 1 | 2 | 2026-12-01 |
| ストレージ | S3のデータ保護とレプリケーション | s3.mfa-delete | S3のMFA Delete | 1 | 3 | 2026-12-01 |
| ストレージ | S3のデータ保護とレプリケーション | s3.object-lock-modes | S3オブジェクトロックの保持モード | 2 | 4 | 2026-12-01 |
| ストレージ | S3のデータ保護とレプリケーション | s3.replication-rtc | S3レプリケーションとS3 RTC | 2 | 5 | 未確認 |
| ストレージ | S3のデータ保護とレプリケーション | s3.delete-marker-replication | 削除マーカーのレプリケーション | 1 | 1 | 2026-12-01 |
| ストレージ | S3の性能とデータ転送 | s3.multipart-upload | S3のマルチパートアップロード | 1 | 0 | 2026-12-01 |
| ストレージ | S3の性能とデータ転送 | s3.byte-range-fetches | S3のバイト範囲指定GET | 1 | 0 | 2026-12-01 |
| ストレージ | S3の性能とデータ転送 | s3.prefix-request-rate | S3のプレフィックスごとのリクエストレート | 1 | 1 | 2026-12-01 |
| ストレージ | S3の性能とデータ転送 | s3.transfer-acceleration | S3 Transfer Acceleration | 1 | 6 | 2026-12-01 |
| ストレージ | ブロック・ファイルストレージの選定と性能 | ebs.volume-types | EBSボリュームタイプの選定 | 1 | 2 | 2026-12-01 |
| ストレージ | ブロック・ファイルストレージの選定と性能 | ebs.multi-attach | EBSマルチアタッチ | 0 | 1 | 2026-12-01 |
| ストレージ | ブロック・ファイルストレージの選定と性能 | efs.performance-modes | EFSのパフォーマンスモード | 0 | 1 | 2026-12-01 |
| ストレージ | ブロック・ファイルストレージの選定と性能 | efs.throughput-modes | EFSのスループットモード | 1 | 1 | 2026-12-01 |
| ストレージ | ブロック・ファイルストレージの選定と性能 | fsx.lustre-s3-integration | FSx for LustreとS3の連携（データリポジトリの関連付け） | 1 | 0 | 2026-12-01 |
| ストレージ | ブロック・ファイルストレージの選定と性能 | storage.efs-vs-fsx-vs-ebs | 共有ファイルストレージの選定（EFS・FSx・EBS・S3） | 3 | 4 | 2026-12-01 |
| ストレージ | ハイブリッドストレージ（Storage Gateway） | storage-gateway.gateway-types | Storage Gatewayの種類の使い分け | 1 | 1 | 2026-12-01 |
| データベース | RDSの可用性・負荷分散・接続管理 | rds.read-replica-vs-multi-az | RDSのリードレプリカとマルチAZの使い分け | 2 | 2 | 2026-12-01 |
| データベース | RDSの可用性・負荷分散・接続管理 | rds.multi-az-instance-vs-cluster | マルチAZ DBインスタンス配置とマルチAZ DBクラスター配置 | 1 | 1 | 2026-12-01 |
| データベース | RDSの可用性・負荷分散・接続管理 | rds.cross-region-read-replica | クロスリージョンリードレプリカ | 0 | 4 | 2026-12-01 |
| データベース | RDSの可用性・負荷分散・接続管理 | rds.vertical-vs-horizontal-scaling | データベースの垂直スケーリングと読み取りの水平分散 | 0 | 1 | 2026-12-01 |
| データベース | RDSの可用性・負荷分散・接続管理 | rds.proxy-connection-pooling | RDS Proxyによる接続プーリング | 1 | 2 | 2026-12-01 |
| データベース | RDSの運用（復旧・監視・停止） | rds.snapshot-sharing | RDSスナップショットのアカウント間共有 | 1 | 1 | 2026-12-01 |
| データベース | RDSの運用（復旧・監視・停止） | rds.point-in-time-recovery | RDSのポイントインタイムリカバリ | 0 | 1 | 2026-12-01 |
| データベース | RDSの運用（復旧・監視・停止） | rds.stop-start | RDSのDBインスタンスの停止と起動 | 0 | 1 | 2026-12-01 |
| データベース | RDSの運用（復旧・監視・停止） | rds.monitoring-options | RDSのモニタリング手段の使い分け | 1 | 1 | 2026-12-01 |
| データベース | RDSの運用（復旧・監視・停止） | cloudwatch.database-insights | CloudWatch Database Insights（Performance Insights） | 1 | 0 | 2026-12-01 |
| データベース | Aurora | aurora.cloning | Auroraのクローン | 0 | 1 | 2026-12-01 |
| データベース | Aurora | aurora.custom-endpoints | Auroraのエンドポイントの種類（カスタムエンドポイント） | 1 | 1 | 2026-12-01 |
| データベース | Aurora | aurora.failover-priority | Auroraのフェイルオーバーの優先度（昇格の階層） | 1 | 1 | 2026-12-01 |
| データベース | Aurora | aurora.global-database | Auroraグローバルデータベース | 2 | 2 | 2026-12-01 |
| データベース | Aurora | aurora.replica-auto-scaling | Aurora Auto Scaling（レプリカ数の自動増減） | 1 | 1 | 2026-12-01 |
| データベース | Aurora | aurora.serverless-v2-capacity | Aurora Serverless v2の容量設定と自動一時停止 | 1 | 3 | 2026-12-01 |
| データベース | DynamoDB | dynamodb.capacity-modes | DynamoDBのキャパシティモード | 3 | 3 | 2026-12-01 |
| データベース | DynamoDB | dynamodb.dax | DynamoDB Accelerator（DAX） | 1 | 5 | 2026-12-01 |
| データベース | DynamoDB | dynamodb.global-tables | DynamoDBグローバルテーブル | 2 | 3 | 2026-12-01 |
| データベース | DynamoDB | dynamodb.point-in-time-recovery | DynamoDBのポイントインタイムリカバリ | 1 | 1 | 2026-12-01 |
| データベース | DynamoDB | dynamodb.query-vs-scan | DynamoDBのQueryとScan | 1 | 1 | 2026-12-01 |
| データベース | DynamoDB | dynamodb.secondary-indexes | DynamoDBのGSIとLSI | 1 | 2 | 2026-12-01 |
| データベース | DynamoDB | dynamodb.streams | DynamoDB Streams | 0 | 2 | 2026-12-01 |
| データベース | DynamoDB | dynamodb.table-classes | DynamoDBのテーブルクラス | 0 | 1 | 2026-12-01 |
| データベース | DynamoDB | dynamodb.ttl | DynamoDBのTTL（有効期限） | 1 | 0 | 未確認 |
| データベース | キャッシュとインメモリデータ活用（ElastiCache） | elasticache.async-replication | ElastiCacheのレプリケーションと耐久性 | 0 | 1 | 2026-12-01 |
| データベース | キャッシュとインメモリデータ活用（ElastiCache） | elasticache.caching-strategies | キャッシュの戦略とデータの鮮度 | 1 | 3 | 2026-12-01 |
| データベース | キャッシュとインメモリデータ活用（ElastiCache） | elasticache.cluster-mode | ElastiCache（Redis OSS/Valkey）のクラスターモード | 1 | 1 | 2026-12-01 |
| データベース | キャッシュとインメモリデータ活用（ElastiCache） | elasticache.global-datastore | ElastiCacheのグローバルデータストア | 0 | 1 | 2026-12-01 |
| データベース | キャッシュとインメモリデータ活用（ElastiCache） | elasticache.serverless-vs-node-based | ElastiCache Serverlessとノードベースのクラスター | 1 | 1 | 2026-12-01 |
| データベース | キャッシュとインメモリデータ活用（ElastiCache） | elasticache.sorted-set-leaderboard | Redis OSS/Valkeyのソート済みセットによるランキング | 1 | 1 | 未確認 |
| データベース | データベースの選定 | database.purpose-built-selection | 目的別データベースの選定 | 1 | 2 | 2026-12-01 |
| データベース | データベースの選定 | documentdb.mongodb-compatibility | DocumentDBのMongoDB互換性 | 1 | 1 | 2026-12-01 |
| アプリケーションの統合 | キュー（SQS）と冪等性 | sqs.dead-letter-queue | SQSのデッドレターキューとリドライブ | 1 | 3 | 2026-12-01 |
| アプリケーションの統合 | キュー（SQS）と冪等性 | sqs.decoupling-buffer | SQSによる疎結合とバッファリング | 1 | 1 | 2026-12-01 |
| アプリケーションの統合 | キュー（SQS）と冪等性 | sqs.fifo-dedup | SQS FIFOキューの重複排除 | 1 | 2 | 2026-11-25 |
| アプリケーションの統合 | キュー（SQS）と冪等性 | sqs.fifo-ordering | SQS FIFOキューのメッセージグループ | 1 | 1 | 2026-12-02 |
| アプリケーションの統合 | キュー（SQS）と冪等性 | sqs.message-retention | SQSのメッセージ保持期間 | 1 | 0 | 2026-12-01 |
| アプリケーションの統合 | キュー（SQS）と冪等性 | sqs.polling | SQSのショートポーリングとロングポーリング | 0 | 1 | 2026-12-01 |
| アプリケーションの統合 | キュー（SQS）と冪等性 | sqs.visibility-timeout | SQSの可視性タイムアウト | 1 | 1 | 2026-11-25 |
| アプリケーションの統合 | キュー（SQS）と冪等性 | messaging.idempotency | コンシューマー側の冪等性 | 1 | 1 | 2026-11-25 |
| アプリケーションの統合 | イベント通知・配送（SNS・EventBridge） | messaging.fanout-pattern | SNSとSQSによるファンアウト | 1 | 3 | 2026-12-01 |
| アプリケーションの統合 | イベント通知・配送（SNS・EventBridge） | messaging.sns-vs-sqs | SNSとSQSの違い（プッシュとプル） | 0 | 1 | 2026-12-01 |
| アプリケーションの統合 | イベント通知・配送（SNS・EventBridge） | sns.message-filtering | SNSのメッセージフィルタリング | 0 | 1 | 2026-12-01 |
| アプリケーションの統合 | イベント通知・配送（SNS・EventBridge） | eventbridge.archive-replay | EventBridgeのアーカイブとリプレイ | 1 | 1 | 2026-12-01 |
| アプリケーションの統合 | イベント通知・配送（SNS・EventBridge） | eventbridge.event-patterns | EventBridgeのルールとイベントパターン | 1 | 0 | 2026-12-01 |
| アプリケーションの統合 | イベント通知・配送（SNS・EventBridge） | eventbridge.retry-policy | EventBridgeのターゲットへの再試行とデッドレターキュー | 0 | 1 | 2026-12-01 |
| アプリケーションの統合 | ワークフロー・状態管理（Step Functions） | stepfunctions.callback-task-token | Step Functionsのタスクトークンによるコールバック | 1 | 0 | 2026-12-01 |
| アプリケーションの統合 | ワークフロー・状態管理（Step Functions） | stepfunctions.error-handling | Step FunctionsのRetryとCatch | 1 | 0 | 2026-12-01 |
| アプリケーションの統合 | ワークフロー・状態管理（Step Functions） | stepfunctions.orchestration-vs-choreography | オーケストレーションとイベント駆動（コレオグラフィ）の使い分け | 0 | 2 | 未確認 |
| アプリケーションの統合 | ワークフロー・状態管理（Step Functions） | stepfunctions.standard-vs-express | Step Functionsの標準ワークフローとExpressワークフロー | 1 | 1 | 2026-12-01 |
| アプリケーションの統合 | API Gateway | apigw.authorizers | API Gatewayのオーソライザーの種類 | 1 | 0 | 2026-12-01 |
| アプリケーションの統合 | API Gateway | apigw.caching | API Gatewayのキャッシュ | 1 | 1 | 2026-12-01 |
| アプリケーションの統合 | API Gateway | apigw.throttling | API Gatewayのスロットリング | 0 | 1 | 2026-12-01 |
| アプリケーションの統合 | API Gateway | apigw.usage-plans | API Gatewayの使用量プラン | 1 | 1 | 2026-11-25 |
| アプリケーションの統合 | API Gateway | apigw.websocket-api | API GatewayのWebSocket APIの制約 | 0 | 1 | 2026-12-01 |
| 分析と機械学習 | ストリーミング（Kinesis・Firehose） | kinesis.capacity-modes | Kinesis Data Streamsのキャパシティモード | 1 | 0 | 2026-12-01 |
| 分析と機械学習 | ストリーミング（Kinesis・Firehose） | kinesis.data-retention | Kinesis Data Streamsのデータ保持と再処理 | 0 | 3 | 2026-12-01 |
| 分析と機械学習 | ストリーミング（Kinesis・Firehose） | kinesis.enhanced-fan-out | Kinesis Data Streamsの拡張ファンアウト | 1 | 2 | 2026-12-01 |
| 分析と機械学習 | ストリーミング（Kinesis・Firehose） | kinesis.partition-key | Kinesis Data Streamsのパーティションキー | 1 | 2 | 2026-12-01 |
| 分析と機械学習 | ストリーミング（Kinesis・Firehose） | kinesis.streams-vs-firehose | Kinesis Data StreamsとData Firehoseの違い | 0 | 1 | 2026-12-01 |
| 分析と機械学習 | ストリーミング（Kinesis・Firehose） | firehose.delivery-and-transform | Firehoseのバッファリング・変換・配信 | 1 | 1 | 2026-12-01 |
| 分析と機械学習 | ストリーミング（Kinesis・Firehose） | messaging.kinesis-vs-sqs | Kinesis Data StreamsとSQSの使い分け | 0 | 1 | 2026-12-01 |
| 分析と機械学習 | SQL分析・データウェアハウス・検索 | athena.partitioning | Athenaのパーティションと列指向形式によるスキャン量の削減 | 1 | 0 | 2026-12-01 |
| 分析と機械学習 | SQL分析・データウェアハウス・検索 | athena.serverless-s3-query | AthenaによるS3上のログ分析 | 2 | 2 | 2026-12-01 |
| 分析と機械学習 | SQL分析・データウェアハウス・検索 | redshift.data-loading | Redshiftへのデータロード（COPYコマンド） | 0 | 1 | 2026-12-01 |
| 分析と機械学習 | SQL分析・データウェアハウス・検索 | redshift.olap-vs-oltp | データウェアハウス（OLAP）とトランザクション処理（OLTP） | 1 | 1 | 未確認 |
| 分析と機械学習 | SQL分析・データウェアハウス・検索 | opensearch.log-analytics | OpenSearch Serviceによるログの全文検索と可視化 | 1 | 1 | 2026-12-01 |
| 分析と機械学習 | SQL分析・データウェアハウス・検索 | analytics.service-selection | 分析・検索サービスの選定 | 0 | 3 | 未確認 |
| 分析と機械学習 | データ変換・分散処理（Glue・EMR） | glue.crawler-data-catalog | GlueクローラーとData Catalog | 1 | 1 | 2026-12-01 |
| 分析と機械学習 | データ変換・分散処理（Glue・EMR） | glue.serverless-etl | GlueのサーバーレスETLジョブ | 1 | 1 | 2026-12-01 |
| 分析と機械学習 | データ変換・分散処理（Glue・EMR） | emr.instance-fleets | EMRのインスタンスフリートと割り当て戦略 | 1 | 1 | 2026-12-01 |
| 分析と機械学習 | データ変換・分散処理（Glue・EMR） | emr.node-types-spot | EMRのノードの種類とスポットインスタンスの使い分け | 1 | 1 | 2026-12-01 |
| 分析と機械学習 | 機械学習モデルの推論方式 | sagemaker.inference-options | SageMakerの推論方式の選択 | 1 | 1 | 2026-12-01 |
| 監視・記録・運用 | 操作・通信の記録とログの管理・保管 | cloudtrail.cross-account-delivery | 別アカウントのバケットへのログ配信 | 1 | 1 | 2026-12-01 |
| 監視・記録・運用 | 操作・通信の記録とログの管理・保管 | cloudtrail.lake | CloudTrail Lake | 0 | 1 | 2026-12-01 |
| 監視・記録・運用 | 操作・通信の記録とログの管理・保管 | cloudtrail.organization-trail | CloudTrailの組織の証跡 | 1 | 1 | 2026-12-01 |
| 監視・記録・運用 | 操作・通信の記録とログの管理・保管 | logging.cloudtrail-vs-config | CloudTrailとAWS Configの記録の違い | 0 | 1 | 2026-12-01 |
| 監視・記録・運用 | 操作・通信の記録とログの管理・保管 | logging.cloudtrail-vs-flow-logs | CloudTrailとVPCフローログの記録の違い | 0 | 1 | 2026-12-01 |
| 監視・記録・運用 | 操作・通信の記録とログの管理・保管 | cloudwatch-logs.log-classes | CloudWatch Logsのログクラス | 0 | 1 | 2026-12-01 |
| 監視・記録・運用 | 操作・通信の記録とログの管理・保管 | cloudwatch-logs.retention | CloudWatch Logsの保持期間と長期保管 | 1 | 1 | 2026-12-02 |
| 監視・記録・運用 | 操作・通信の記録とログの管理・保管 | vpc.flow-logs | VPCフローログの記録内容 | 1 | 0 | 2026-12-01 |
| 監視・記録・運用 | 操作・通信の記録とログの管理・保管 | vpc.traffic-mirroring | VPCトラフィックミラーリング | 0 | 1 | 2026-12-02 |
| 監視・記録・運用 | 運用の効率化（Systems Manager・Trusted Advisor） | systems-manager.session-manager | Session Managerによるインスタンス接続 | 1 | 1 | 未確認 |
| 監視・記録・運用 | 運用の効率化（Systems Manager・Trusted Advisor） | ec2.instance-connect | EC2 Instance ConnectとInstance Connectエンドポイント | 0 | 1 | 2026-12-01 |
| 監視・記録・運用 | 運用の効率化（Systems Manager・Trusted Advisor） | trusted-advisor.checks | Trusted Advisorのチェックの範囲 | 0 | 2 | 2026-12-01 |
| 監視・記録・運用 | 運用の効率化（Systems Manager・Trusted Advisor） | architecture.managed-services | マネージドサービスによる運用負荷の削減 | 0 | 2 | 2026-12-01 |
| コスト管理 | 購入オプションとコミットメント | ec2.purchasing-options | EC2の購入オプションの使い分け | 0 | 2 | 2026-12-01 |
| コスト管理 | 購入オプションとコミットメント | ec2.reserved-instance-types | スタンダードとコンバーティブルのリザーブドインスタンス | 1 | 3 | 2026-12-01 |
| コスト管理 | 購入オプションとコミットメント | ec2.spot-instances | EC2スポットインスタンス | 1 | 2 | 2026-12-01 |
| コスト管理 | 購入オプションとコミットメント | ec2.spot-allocation-strategies | スポットインスタンスの割り当て戦略 | 1 | 1 | 2026-12-01 |
| コスト管理 | 購入オプションとコミットメント | rds.reserved-db-instances | リザーブドDBインスタンス | 1 | 1 | 2026-12-01 |
| コスト管理 | 購入オプションとコミットメント | cost.savings-plans-types | Savings Plansの種類と適用範囲 | 2 | 6 | 2026-12-01 |
| コスト管理 | 購入オプションとコミットメント | cost.commitment-utilization | コミットメントの使用率と実質的な削減 | 0 | 2 | 2026-12-01 |
| コスト管理 | 購入オプションとコミットメント | org.consolidated-billing-discount-sharing | 一括請求とRI・Savings Plansの割引の共有 | 1 | 1 | 2026-12-01 |
| コスト管理 | コスト可視化・管理・最適化ツール | cost-explorer.granularity-and-grouping | Cost Explorerの粒度・グループ化・予測 | 1 | 1 | 2026-12-02 |
| コスト管理 | コスト可視化・管理・最適化ツール | cost.allocation-tags | コスト配分タグ | 1 | 1 | 2026-12-01 |
| コスト管理 | コスト可視化・管理・最適化ツール | cost.anomaly-detection | AWS Cost Anomaly Detectionによるコスト異常検知 | 1 | 2 | 2026-12-02 |
| コスト管理 | コスト可視化・管理・最適化ツール | cost.budgets-and-billing-alarms | AWS BudgetsとCloudWatch請求アラーム | 0 | 3 | 2026-12-01 |
| コスト管理 | コスト可視化・管理・最適化ツール | cost.budgets-actions | AWS Budgetsの予算アクション | 1 | 1 | 2026-12-16 |
| コスト管理 | コスト可視化・管理・最適化ツール | cost.cost-tool-selection | コスト管理ツールの使い分け | 1 | 3 | 2026-12-01 |
| コスト管理 | コスト可視化・管理・最適化ツール | cost.inter-region-data-transfer | リージョン間のデータ転送の費用 | 1 | 0 | 2026-12-16 |
| コスト管理 | コスト可視化・管理・最適化ツール | cost.rightsizing-recommendation-tools | ライトサイジングの推奨事項を得るツール | 1 | 1 | 2026-12-02 |
| コスト管理 | コスト可視化・管理・最適化ツール | trusted-advisor.cost-optimization-checks | Trusted Advisorのコスト最適化チェック | 1 | 2 | 未確認 |
| コスト管理 | 使い方による費用の削減 | cost.serverless-vs-always-on | 常時稼働のサーバーとサーバーレスの費用比較 | 1 | 1 | 2026-12-01 |
| コスト管理 | 使い方による費用の削減 | ec2.scheduled-stop-start | 使わない時間帯のインスタンスの自動停止 | 1 | 1 | 2026-12-01 |
| 移行・バックアップ・災害対策 | バックアップと災害対策 | backup.backup-plans | AWS Backupのバックアッププランによる一元管理 | 0 | 1 | 2026-12-01 |
| 移行・バックアップ・災害対策 | バックアップと災害対策 | backup.cross-account-copy | AWS Backupのクロスアカウントコピー | 2 | 1 | 2026-12-02 |
| 移行・バックアップ・災害対策 | バックアップと災害対策 | backup.vault-lock-modes | AWS Backup Vault Lockのモード | 1 | 1 | 2026-12-01 |
| 移行・バックアップ・災害対策 | バックアップと災害対策 | dr.strategies | 災害対策の4つの戦略 | 1 | 1 | 2026-12-01 |
| 移行・バックアップ・災害対策 | バックアップと災害対策 | ebs.snapshot-archive | EBSスナップショットのアーカイブ階層 | 1 | 1 | 2026-12-01 |
| 移行・バックアップ・災害対策 | バックアップと災害対策 | ebs.dlm-snapshot-policies | Data Lifecycle Managerのスナップショットポリシー | 1 | 1 | 2026-12-01 |
| 移行・バックアップ・災害対策 | データの移行と転送 | datasync.online-transfer | DataSyncによるオンラインのデータ転送 | 1 | 2 | 2026-12-01 |
| 移行・バックアップ・災害対策 | データの移行と転送 | datasync.verification-incremental | DataSyncの転送データ検証と差分転送 | 1 | 1 | 2026-12-01 |
| 移行・バックアップ・災害対策 | データの移行と転送 | dms.ongoing-replication | DMSによる継続的なレプリケーション | 0 | 1 | 2026-12-02 |
| 移行・バックアップ・災害対策 | データの移行と転送 | migration.online-vs-offline | オンライン転送とオフライン転送（Snowファミリー）の選択 | 0 | 1 | 2026-12-01 |
| 移行・バックアップ・災害対策 | データの移行と転送 | snowball.offline-transfer | オフラインのデータ転送（Snowball Edge） | 0 | 2 | 2026-12-01 |

## 3. 設問別のタグ

| 問題 | 形式 | 正解 | 主概念 | 主要サービス | 誤答・選び忘れ → 概念 |
|---|---|---|---|---|---|
| Q001 | 4択1答 | C | iam.ec2-role<br>iam.least-privilege | iam | 誤A→iam.temporary-credentials<br>誤B→iam.workload-identity<br>誤D→iam.least-privilege・vpc.endpoint-policy |
| Q002 | 4択1答 | D | s3.encryption-enforcement<br>s3.secure-transport<br>iam.cross-account-access | s3, kms | 誤A→iam.cross-account-access<br>誤B→s3.encryption-enforcement・s3.bucket-keys<br>誤C→governance.preventive-vs-detective |
| Q003 | 4択1答 | D | vpc.gateway-vs-interface-endpoint<br>s3.source-vpce-condition | vpc-endpoint, s3 | 誤A→vpc.gateway-vs-interface-endpoint<br>誤B→vpc.nat-gateway-vs-nat-instance<br>誤C→s3.transfer-acceleration |
| Q004 | 4択1答 | C | guardduty.threat-detection<br>security.automated-response | guardduty, eventbridge, lambda | 誤A→securityhub.security-standards<br>誤B→inspector.vulnerability-scanning・guardduty.threat-detection<br>誤D→guardduty.threat-detection |
| Q005 | 4択1答 | D | s3.encryption-options<br>kms.aws-managed-vs-customer-managed | s3, kms | 誤A→s3.encryption-options<br>誤B→kms.aws-managed-vs-customer-managed<br>誤C→s3.encryption-options |
| Q006 | 4択1答 | B | secretsmanager.rotation-strategies | secrets-manager, rds | 誤A→secretsmanager.vs-parameter-store<br>誤C→secretsmanager.rotation-strategies<br>誤D→iam.least-privilege・secretsmanager.rotation-strategies |
| Q007 | 5択2答 | C,E | waf.managed-rule-groups | waf | 誤A→waf.managed-rule-groups<br>誤B→waf.managed-rule-groups<br>誤D→waf.managed-rule-groups<br>漏C→waf.managed-rule-groups<br>漏E→waf.managed-rule-groups |
| Q008 | 4択1答 | A | shield.standard-vs-advanced | shield | 誤B→shield.standard-vs-advanced<br>誤C→network-firewall.use-cases・shield.standard-vs-advanced<br>誤D→waf.rate-based-rules・shield.standard-vs-advanced |
| Q009 | 6択3答 | A,D,E | cloudtrail.organization-trail<br>s3.object-lock-modes<br>cloudtrail.cross-account-delivery | cloudtrail, s3 | 誤B→s3.object-lock-modes・org.scp-scope<br>誤C→logging.cloudtrail-vs-config<br>誤F→cloudtrail.organization-trail<br>漏A→cloudtrail.cross-account-delivery<br>漏D→s3.object-lock-modes<br>漏E→cloudtrail.organization-trail |
| Q010 | 4択1答 | D | config.rules-remediation | config, systems-manager | 誤A→governance.preventive-vs-detective<br>誤B→config.rules-remediation<br>誤C→trusted-advisor.checks |
| Q011 | 4択1答 | B | securityhub.cross-region-aggregation<br>securityhub.security-standards | security-hub | 誤A→securityhub.cross-region-aggregation<br>誤C→securityhub.security-standards<br>誤D→securityhub.security-standards |
| Q012 | 4択1答 | A | inspector.vulnerability-scanning | inspector | 誤B→trusted-advisor.checks<br>誤C→inspector.vulnerability-scanning<br>誤D→guardduty.threat-detection・inspector.vulnerability-scanning |
| Q013 | 4択1答 | B | macie.discovery-methods<br>macie.custom-data-identifiers | macie | 誤A→macie.discovery-methods<br>誤C→macie.custom-data-identifiers<br>誤D→macie.discovery-methods |
| Q014 | 4択1答 | D | org.scp-scope<br>org.region-restriction | organizations | 誤A→org.scp-scope<br>誤B→iam.permissions-boundary・org.scp-scope<br>誤C→governance.preventive-vs-detective |
| Q015 | 4択1答 | A | iam.permissions-boundary | iam | 誤B→governance.preventive-vs-detective<br>誤C→iam.access-analyzer-policy-generation<br>誤D→org.scp-scope・iam.permissions-boundary |
| Q016 | 4択1答 | D | vpc.sharing | ram, vpc | 誤A→vpc.sharing<br>誤B→vpc.sharing・transit-gateway.use-cases<br>誤C→vpc.sharing |
| Q017 | 5択2答 | B,E | vpc.security-group-vs-nacl<br>vpc.security-group-references | vpc | 誤A→vpc.security-group-vs-nacl<br>誤C→vpc.security-group-vs-nacl<br>誤D→vpc.security-group-vs-nacl<br>漏B→vpc.security-group-vs-nacl<br>漏E→vpc.security-group-references |
| Q018 | 4択1答 | A | acm.certificate-types-renewal | acm, elb | 誤B→acm.certificate-types-renewal<br>誤C→acm.certificate-types-renewal<br>誤D→acm.certificate-types-renewal |
| Q019 | 4択1答 | A | identity-center.identity-source | iam-identity-center, directory-service | 誤B→cognito.user-pools<br>誤C→identity-center.identity-source<br>誤D→iam.temporary-credentials |
| Q020 | 4択1答 | D | iam.cross-account-access | iam, s3 | 誤A→iam.temporary-credentials<br>誤B→iam.cross-account-access<br>誤C→iam.cross-account-access |
| Q021 | 4択1答 | D | privatelink.endpoint-services | vpc-endpoint, elb | 誤A→transit-gateway.use-cases<br>誤B→privatelink.endpoint-services<br>誤C→privatelink.endpoint-services |
| Q022 | 4択1答 | C | kms.key-rotation | kms | 誤A→kms.key-rotation<br>誤B→kms.key-rotation<br>誤D→kms.key-rotation |
| Q023 | 4択1答 | D | s3.object-lock-modes | s3 | 誤A→s3.object-lock-modes<br>誤B→s3.object-lock-modes<br>誤C→s3.mfa-delete |
| Q024 | 5択2答 | D,E | s3.mfa-delete | s3 | 誤A→s3.mfa-delete・s3.object-lock-modes<br>誤B→s3.mfa-delete<br>誤C→config.managed-rules<br>漏D→s3.mfa-delete<br>漏E→s3.mfa-delete |
| Q025 | 4択1答 | B | vpc.flow-logs<br>athena.serverless-s3-query | vpc, athena | 誤A→vpc.traffic-mirroring<br>誤C→logging.cloudtrail-vs-flow-logs<br>誤D→guardduty.threat-detection |
| Q026 | 4択1答 | A | detective.behavior-graph | detective | 誤B→athena.serverless-s3-query・detective.behavior-graph<br>誤C→securityhub.insights<br>誤D→cloudtrail.lake |
| Q027 | 4択1答 | C | network-firewall.use-cases | network-firewall | 誤A→waf.protected-resources<br>誤B→route53.dns-firewall・network-firewall.use-cases<br>誤D→guardduty.threat-detection・governance.preventive-vs-detective |
| Q028 | 4択1答 | C | cognito.user-pool-vs-identity-pool<br>apigw.authorizers | cognito, api-gateway | 誤A→identity-center.workforce-access<br>誤B→cognito.user-pool-vs-identity-pool<br>誤D→architecture.managed-services |
| Q029 | 4択1答 | B | secretsmanager.vs-parameter-store<br>systems-manager.parameter-store-tiers | secrets-manager, systems-manager | 誤A→secretsmanager.vs-parameter-store<br>誤C→secretsmanager.vs-parameter-store<br>誤D→systems-manager.parameter-store-tiers・secretsmanager.vs-parameter-store |
| Q030 | 4択1答 | B | iam.access-analyzer-external-access | iam-access-analyzer | 誤A→config.managed-rules<br>誤C→trusted-advisor.security-checks<br>誤D→iam.access-analyzer-external-access |
| Q031 | 4択1答 | B | elb.alb-vs-nlb<br>elb.tls-termination | elb | 誤A→elb.tls-termination・elb.alb-vs-nlb<br>誤C→elb.tls-termination<br>誤D→elb.tls-termination |
| Q032 | 4択1答 | A | systems-manager.session-manager | systems-manager | 誤B→systems-manager.session-manager<br>誤C→ec2.instance-connect<br>誤D→ec2.instance-connect・systems-manager.session-manager |
| Q033 | 6択3答 | C,E,F | fms.prerequisites | firewall-manager | 誤A→fms.prerequisites<br>誤B→fms.prerequisites<br>誤D→fms.prerequisites<br>漏C→fms.prerequisites<br>漏E→fms.prerequisites<br>漏F→fms.prerequisites |
| Q034 | 4択1答 | D | s3.encryption-options | s3 | 誤A→kms.key-material-origin<br>誤B→kms.key-material-origin・s3.encryption-options<br>誤C→s3.encryption-options |
| Q035 | 5択2答 | A,C | guardduty.protection-plans | guardduty | 誤B→guardduty.protection-plans<br>誤D→guardduty.protection-plans<br>誤E→guardduty.protection-plans<br>漏A→guardduty.protection-plans<br>漏C→guardduty.protection-plans |
| Q036 | 5択2答 | A,B | waf.managed-rule-groups<br>shield.standard-vs-advanced | waf, shield, cloudfront | 誤C→guardduty.threat-detection<br>誤D→network-firewall.use-cases<br>誤E→inspector.vulnerability-scanning<br>漏A→waf.managed-rule-groups<br>漏B→shield.standard-vs-advanced |
| Q037 | 4択1答 | B | cloudfront.signed-urls-vs-cookies<br>cloudfront.origin-access-control | cloudfront, s3 | 誤A→cloudfront.signed-urls-vs-cookies<br>誤C→cloudfront.signed-urls-vs-cookies<br>誤D→s3.presigned-urls・cloudfront.signed-urls-vs-cookies |
| Q038 | 4択1答 | D | cognito.identity-pool-policy-variables<br>cognito.user-pool-vs-identity-pool | cognito, s3, iam | 誤A→s3.presigned-urls<br>誤B→cognito.user-pool-vs-identity-pool<br>誤C→iam.temporary-credentials |
| Q039 | 4択1答 | B | rds.encrypt-existing-instance | rds, kms | 誤A→rds.encrypt-existing-instance<br>誤C→ebs.default-encryption<br>誤D→rds.encrypt-existing-instance |
| Q040 | 4択1答 | A | org.scp-scope<br>governance.preventive-vs-detective | organizations | 誤B→org.scp-scope・iam.permissions-boundary<br>誤C→governance.preventive-vs-detective<br>誤D→governance.preventive-vs-detective |
| Q041 | 4択1答 | C | ebs.default-encryption | ebs, kms | 誤A→kms.key-rotation<br>誤B→config.managed-rules・governance.preventive-vs-detective<br>誤D→ebs.default-encryption |
| Q042 | 4択1答 | A | vpc.endpoint-policy | vpc-endpoint, dynamodb | 誤B→vpc.endpoint-policy<br>誤C→vpc.endpoint-policy<br>誤D→vpc.endpoint-policy・iam.least-privilege |
| Q043 | 5択2答 | A,C | rds.snapshot-sharing<br>kms.aws-managed-vs-customer-managed | rds, kms | 誤B→rds.snapshot-sharing<br>誤D→kms.aws-managed-vs-customer-managed<br>誤E→rds.snapshot-sharing・kms.aws-managed-vs-customer-managed<br>漏A→kms.aws-managed-vs-customer-managed・rds.snapshot-sharing<br>漏C→rds.snapshot-sharing |
| Q044 | 4択1答 | B | autoscaling.scaling-policies | ec2-auto-scaling | 誤A→autoscaling.scaling-policies<br>誤C→autoscaling.scaling-policies<br>誤D→autoscaling.scaling-policies |
| Q045 | 4択1答 | C | elb.load-balancer-types<br>elb.listener-rules | elb | 誤A→elb.load-balancer-types<br>誤B→elb.load-balancer-types<br>誤D→elb.load-balancer-types・elb.listener-rules |
| Q046 | 4択1答 | A | route53.routing-policies<br>route53.evaluate-target-health | route53 | 誤B→route53.routing-policies<br>誤C→route53.routing-policies<br>誤D→route53.routing-policies |
| Q047 | 5択2答 | B,D | rds.read-replica-vs-multi-az<br>rds.multi-az-instance-vs-cluster | rds | 誤A→rds.multi-az-instance-vs-cluster<br>誤C→rds.cross-region-read-replica<br>誤E→rds.point-in-time-recovery<br>漏B→rds.read-replica-vs-multi-az<br>漏D→rds.read-replica-vs-multi-az |
| Q048 | 4択1答 | A | aurora.global-database | aurora | 誤B→rds.cross-region-read-replica・aurora.global-database<br>誤C→dynamodb.global-tables<br>誤D→dms.ongoing-replication |
| Q049 | 4択1答 | A | dynamodb.global-tables | dynamodb | 誤B→aurora.global-database<br>誤C→elasticache.global-datastore<br>誤D→rds.cross-region-read-replica |
| Q050 | 4択1答 | C | dynamodb.ttl<br>dynamodb.capacity-modes | dynamodb | 誤A→elasticache.async-replication<br>誤B→dynamodb.dax・dynamodb.capacity-modes<br>誤D→elb.sticky-sessions |
| Q051 | 4択1答 | C | sqs.decoupling-buffer<br>autoscaling.queue-backlog-scaling | sqs, ec2-auto-scaling | 誤A→apigw.throttling<br>誤B→sqs.decoupling-buffer<br>誤D→messaging.sns-vs-sqs |
| Q052 | 4択1答 | C | lambda.reserved-concurrency<br>lambda.provisioned-concurrency | lambda | 誤A→lambda.reserved-concurrency<br>誤B→lambda.reserved-concurrency<br>誤D→lambda.provisioned-concurrency |
| Q053 | 4択1答 | D | ecs.launch-types<br>containers.ecs-vs-eks | ecs, fargate | 誤A→ecs.launch-types<br>誤B→apigw.websocket-api<br>誤C→containers.ecs-vs-eks |
| Q054 | 5択2答 | C,E | cloudfront.origin-failover<br>s3.replication-rtc | cloudfront, s3 | 誤A→cloudfront.origin-shield<br>誤B→cloudfront.origin-failover<br>誤D→cloudfront.origin-failover・route53.routing-policies<br>漏C→cloudfront.origin-failover<br>漏E→s3.replication-rtc |
| Q055 | 4択1答 | D | s3.replication-rtc<br>s3.delete-marker-replication | s3 | 誤A→s3.delete-marker-replication<br>誤B→s3.replication-rtc<br>誤C→s3.replication-rtc |
| Q056 | 4択1答 | B | rds.read-replica-vs-multi-az | rds | 誤A→rds.read-replica-vs-multi-az<br>誤C→elasticache.caching-strategies<br>誤D→rds.vertical-vs-horizontal-scaling |
| Q057 | 4択1答 | C | kinesis.enhanced-fan-out<br>kinesis.partition-key | kinesis | 誤A→kinesis.enhanced-fan-out<br>誤B→kinesis.partition-key<br>誤D→kinesis.data-retention・messaging.fanout-pattern |
| Q058 | 4択1答 | C | eventbridge.event-patterns<br>eventbridge.archive-replay | eventbridge | 誤A→stepfunctions.orchestration-vs-choreography<br>誤B→messaging.fanout-pattern<br>誤D→sns.message-filtering・eventbridge.archive-replay |
| Q059 | 4択1答 | D | stepfunctions.standard-vs-express<br>stepfunctions.callback-task-token<br>stepfunctions.error-handling | step-functions | 誤A→stepfunctions.orchestration-vs-choreography<br>誤B→stepfunctions.standard-vs-express<br>誤C→stepfunctions.orchestration-vs-choreography |
| Q060 | 4択1答 | B | messaging.fanout-pattern<br>sqs.message-retention | sns, sqs | 誤A→kinesis.data-retention<br>誤C→messaging.fanout-pattern<br>誤D→eventbridge.retry-policy |
| Q061 | 4択1答 | B | apigw.usage-plans | api-gateway | 誤A→lambda.reserved-concurrency<br>誤C→waf.rate-based-rules<br>誤D→apigw.usage-plans |
| Q062 | 4択1答 | A | eks.compute-options | eks | 誤B→eks.compute-options<br>誤C→eks.compute-options<br>誤D→eks.compute-options・containers.ecs-vs-eks |
| Q063 | 4択1答 | B | lambda.event-source-mapping<br>lambda.failure-handling | lambda, dynamodb | 誤A→dynamodb.streams<br>誤C→lambda.event-source-mapping<br>誤D→lambda.failure-handling |
| Q064 | 4択1答 | C | sqs.visibility-timeout | sqs | 誤A→sqs.fifo-dedup<br>誤B→sqs.polling<br>誤D→sqs.dead-letter-queue |
| Q065 | 4択1答 | A | autoscaling.lifecycle-hooks | ec2-auto-scaling | 誤B→autoscaling.grace-period-vs-warmup<br>誤C→autoscaling.lifecycle-hooks<br>誤D→autoscaling.grace-period-vs-warmup |
| Q066 | 5択2答 | B,C | route53.routing-policies<br>dynamodb.global-tables<br>route53.evaluate-target-health | route53, dynamodb | 誤A→s3.replication-rtc<br>誤D→rds.cross-region-read-replica<br>誤E→route53.routing-policies<br>漏B→dynamodb.global-tables<br>漏C→route53.routing-policies・route53.evaluate-target-health |
| Q067 | 4択1答 | C | elb.deregistration-delay | elb | 誤A→elb.idle-timeout<br>誤B→elb.sticky-sessions<br>誤D→elb.cross-zone-load-balancing |
| Q068 | 4択1答 | C | elb.weighted-target-groups | elb | 誤A→elb.listener-rules<br>誤B→route53.routing-policies・elb.weighted-target-groups<br>誤D→route53.routing-policies |
| Q069 | 4択1答 | B | aurora.serverless-v2-capacity | aurora | 誤A→rds.stop-start<br>誤C→ec2.burstable-instances<br>誤D→aurora.serverless-v2-capacity |
| Q070 | 5択2答 | A,C | s3.versioning<br>s3.lifecycle-rules | s3 | 誤B→s3.versioning<br>誤D→s3.mfa-delete<br>誤E→s3.object-lock-modes<br>漏A→s3.versioning<br>漏C→s3.lifecycle-rules |
| Q071 | 4択1答 | D | dr.strategies<br>aurora.global-database | aurora, ec2-auto-scaling, elb | 誤A→dr.strategies<br>誤B→dr.strategies<br>誤C→dr.strategies |
| Q072 | 4択1答 | B | sqs.fifo-ordering<br>sqs.fifo-dedup<br>messaging.idempotency | sqs | 誤A→sqs.fifo-ordering・messaging.idempotency<br>誤C→messaging.idempotency・sqs.fifo-dedup<br>誤D→kinesis.partition-key |
| Q073 | 4択1答 | C | lambda.destinations-vs-dlq<br>lambda.failure-handling | lambda | 誤A→lambda.destinations-vs-dlq<br>誤B→lambda.event-source-mapping・sqs.dead-letter-queue<br>誤D→lambda.destinations-vs-dlq |
| Q074 | 5択2答 | B,E | autoscaling.warm-pools<br>autoscaling.lifecycle-hooks | ec2-auto-scaling | 誤A→autoscaling.warm-pools<br>誤C→autoscaling.cooldown<br>誤D→autoscaling.health-checks<br>漏B→autoscaling.lifecycle-hooks<br>漏E→autoscaling.warm-pools |
| Q075 | 4択1答 | C | backup.cross-account-copy<br>backup.vault-lock-modes | backup, organizations | 誤A→backup.backup-plans<br>誤B→backup.vault-lock-modes・backup.cross-account-copy<br>誤D→backup.cross-account-copy |
| Q076 | 4択1答 | A | autoscaling.health-checks | ec2-auto-scaling, elb | 誤B→ec2.status-checks<br>誤C→autoscaling.health-checks<br>誤D→autoscaling.health-checks |
| Q077 | 4択1答 | B | route53.alias-records | route53 | 誤A→route53.alias-records<br>誤C→route53.alias-records<br>誤D→route53.alias-records |
| Q078 | 6択3答 | A,E,F | sqs.dead-letter-queue<br>lambda.partial-batch-response | sqs, lambda | 誤B→lambda.partial-batch-response<br>誤C→sqs.visibility-timeout<br>誤D→lambda.failure-handling<br>漏A→sqs.dead-letter-queue<br>漏E→lambda.partial-batch-response<br>漏F→sqs.dead-letter-queue |
| Q079 | 4択1答 | C | dynamodb.point-in-time-recovery<br>backup.cross-account-copy | dynamodb, backup | 誤A→dynamodb.point-in-time-recovery<br>誤B→dynamodb.streams<br>誤D→dynamodb.point-in-time-recovery |
| Q080 | 4択1答 | C | dynamodb.capacity-modes | dynamodb, api-gateway, lambda | 誤A→aurora.serverless-v2-capacity・dynamodb.capacity-modes<br>誤B→dynamodb.capacity-modes<br>誤D→ecs.service-auto-scaling |
| Q081 | 4択1答 | B | cloudfront.origin-access-control | cloudfront, s3 | 誤A→global-accelerator.vs-cloudfront<br>誤C→cloudfront.origin-access-control・s3.replication-rtc<br>誤D→s3.transfer-acceleration |
| Q082 | 4択1答 | B | elasticache.serverless-vs-node-based | elasticache | 誤A→elasticache.serverless-vs-node-based<br>誤C→elasticache.serverless-vs-node-based<br>誤D→dynamodb.dax |
| Q083 | 4択1答 | A | dynamodb.dax | dynamodb | 誤B→dynamodb.global-tables<br>誤C→elasticache.caching-strategies<br>誤D→dynamodb.dax |
| Q084 | 4択1答 | C | global-accelerator.vs-cloudfront | global-accelerator | 誤A→global-accelerator.vs-cloudfront<br>誤B→global-accelerator.vs-cloudfront<br>誤D→route53.routing-policies |
| Q085 | 4択1答 | D | direct-connect.vs-vpn | direct-connect | 誤A→snowball.offline-transfer<br>誤B→direct-connect.vs-vpn<br>誤C→s3.transfer-acceleration |
| Q086 | 5択2答 | A,D | ebs.volume-types | ebs | 誤B→ebs.volume-types<br>誤C→ebs.volume-types<br>誤E→ebs.volume-types<br>漏A→ebs.volume-types<br>漏D→ebs.volume-types |
| Q087 | 4択1答 | C | storage.efs-vs-fsx-vs-ebs | efs | 誤A→ebs.multi-attach<br>誤B→storage.efs-vs-fsx-vs-ebs<br>誤D→storage.efs-vs-fsx-vs-ebs |
| Q088 | 4択1答 | A | storage.efs-vs-fsx-vs-ebs | fsx | 誤B→storage.efs-vs-fsx-vs-ebs<br>誤C→storage.efs-vs-fsx-vs-ebs<br>誤D→storage.efs-vs-fsx-vs-ebs |
| Q089 | 4択1答 | A | s3.transfer-acceleration<br>s3.multipart-upload | s3 | 誤B→s3.replication-rtc<br>誤C→snowball.offline-transfer<br>誤D→vpc.gateway-endpoint-scope |
| Q090 | 4択1答 | B | redshift.olap-vs-oltp | redshift | 誤A→redshift.olap-vs-oltp<br>誤C→redshift.olap-vs-oltp<br>誤D→redshift.olap-vs-oltp |
| Q091 | 4択1答 | C | athena.serverless-s3-query<br>athena.partitioning | athena, glue | 誤A→analytics.service-selection<br>誤B→athena.serverless-s3-query<br>誤D→analytics.service-selection |
| Q092 | 5択2答 | B,D | emr.node-types-spot<br>emr.instance-fleets | emr, ec2 | 誤A→emr.instance-fleets<br>誤C→emr.node-types-spot<br>誤E→emr.node-types-spot<br>漏B→emr.instance-fleets<br>漏D→emr.node-types-spot |
| Q093 | 4択1答 | B | glue.crawler-data-catalog<br>glue.serverless-etl | glue | 誤A→lambda.execution-limits<br>誤C→glue.serverless-etl<br>誤D→glue.serverless-etl・glue.crawler-data-catalog |
| Q094 | 4択1答 | B | cloudwatch.database-insights<br>rds.monitoring-options | cloudwatch, rds | 誤A→rds.monitoring-options<br>誤C→rds.monitoring-options<br>誤D→rds.monitoring-options |
| Q095 | 4択1答 | B | aurora.custom-endpoints<br>aurora.failover-priority | aurora | 誤A→aurora.cloning<br>誤C→aurora.custom-endpoints<br>誤D→aurora.failover-priority・aurora.custom-endpoints |
| Q096 | 4択1答 | C | firehose.delivery-and-transform | firehose, redshift | 誤A→firehose.delivery-and-transform<br>誤B→kinesis.streams-vs-firehose<br>誤D→redshift.data-loading |
| Q097 | 5択2答 | B,C | datasync.online-transfer<br>datasync.verification-incremental | datasync, efs | 誤A→datasync.online-transfer<br>誤D→migration.online-vs-offline<br>誤E→datasync.online-transfer<br>漏B→datasync.verification-incremental<br>漏C→datasync.online-transfer |
| Q098 | 4択1答 | B | storage-gateway.gateway-types | storage-gateway, s3 | 誤A→storage-gateway.gateway-types<br>誤C→datasync.online-transfer<br>誤D→storage-gateway.gateway-types |
| Q099 | 4択1答 | D | fsx.lustre-s3-integration<br>storage.efs-vs-fsx-vs-ebs | fsx, s3 | 誤A→storage.efs-vs-fsx-vs-ebs<br>誤B→storage.efs-vs-fsx-vs-ebs<br>誤C→storage.efs-vs-fsx-vs-ebs |
| Q100 | 5択2答 | B,E | ec2.placement-groups | ec2 | 誤A→ec2.placement-groups<br>誤C→ec2.placement-groups<br>誤D→ec2.placement-groups<br>漏B→ec2.placement-groups<br>漏E→ec2.placement-groups |
| Q101 | 4択1答 | D | database.purpose-built-selection | neptune | 誤A→database.purpose-built-selection<br>誤B→database.purpose-built-selection<br>誤C→database.purpose-built-selection |
| Q102 | 4択1答 | D | opensearch.log-analytics | opensearch | 誤A→opensearch.log-analytics<br>誤B→analytics.service-selection<br>誤C→analytics.service-selection |
| Q103 | 4択1答 | D | documentdb.mongodb-compatibility | documentdb | 誤A→database.purpose-built-selection<br>誤B→documentdb.mongodb-compatibility<br>誤C→documentdb.mongodb-compatibility |
| Q104 | 4択1答 | A | rds.proxy-connection-pooling | rds, lambda | 誤B→rds.proxy-connection-pooling<br>誤C→rds.proxy-connection-pooling<br>誤D→lambda.reserved-concurrency |
| Q105 | 4択1答 | A | elasticache.sorted-set-leaderboard | elasticache | 誤B→analytics.service-selection<br>誤C→elasticache.sorted-set-leaderboard<br>誤D→dynamodb.secondary-indexes・elasticache.sorted-set-leaderboard |
| Q106 | 4択1答 | B | lambda.snapstart | lambda | 誤A→lambda.provisioned-concurrency<br>誤C→lambda.snapstart<br>誤D→lambda.snapstart |
| Q107 | 4択1答 | D | apigw.caching | api-gateway | 誤A→waf.rate-based-rules<br>誤B→apigw.caching<br>誤C→lambda.reserved-concurrency |
| Q108 | 4択1答 | B | sagemaker.inference-options | sagemaker | 誤A→sagemaker.inference-options<br>誤C→sagemaker.inference-options<br>誤D→sagemaker.inference-options |
| Q109 | 5択2答 | A,E | elasticache.cluster-mode | elasticache | 誤B→elasticache.cluster-mode<br>誤C→elasticache.cluster-mode<br>誤D→elasticache.cluster-mode<br>漏A→elasticache.cluster-mode<br>漏E→elasticache.cluster-mode |
| Q110 | 4択1答 | A | dynamodb.secondary-indexes<br>dynamodb.query-vs-scan | dynamodb | 誤B→dynamodb.secondary-indexes<br>誤C→dynamodb.dax・dynamodb.query-vs-scan<br>誤D→dynamodb.secondary-indexes |
| Q111 | 4択1答 | B | s3.prefix-request-rate<br>s3.byte-range-fetches | s3 | 誤A→s3.transfer-acceleration<br>誤C→s3.storage-classes<br>誤D→s3.versioning・s3.prefix-request-rate |
| Q112 | 4択1答 | B | kinesis.capacity-modes | kinesis | 誤A→kinesis.data-retention<br>誤C→kinesis.enhanced-fan-out<br>誤D→messaging.kinesis-vs-sqs |
| Q113 | 4択1答 | D | aurora.replica-auto-scaling | aurora | 誤A→autoscaling.scheduled-actions<br>誤B→rds.proxy-connection-pooling<br>誤C→aurora.replica-auto-scaling |
| Q114 | 4択1答 | A | elasticache.caching-strategies | elasticache | 誤B→elasticache.caching-strategies<br>誤C→elasticache.caching-strategies<br>誤D→elasticache.caching-strategies |
| Q115 | 4択1答 | C | efs.throughput-modes | efs | 誤A→efs.performance-modes<br>誤B→efs.throughput-modes<br>誤D→efs.throughput-modes |
| Q116 | 4択1答 | A | cost.savings-plans-types<br>ec2.reserved-instance-types | savings-plans, ec2 | 誤B→cost.savings-plans-types<br>誤C→ec2.reserved-instance-types<br>誤D→ec2.reserved-instance-types |
| Q117 | 4択1答 | B | ec2.spot-instances<br>batch.compute-environments | ec2, batch | 誤A→ec2.burstable-instances<br>誤C→cost.commitment-utilization<br>誤D→cost.savings-plans-types・ec2.spot-instances |
| Q118 | 4択1答 | D | s3.intelligent-tiering | s3 | 誤A→s3.storage-classes<br>誤B→s3.storage-classes<br>誤C→s3.lifecycle-rules・s3.intelligent-tiering |
| Q119 | 4択1答 | D | s3.lifecycle-rules<br>s3.storage-classes | s3 | 誤A→s3.intelligent-tiering<br>誤B→s3.storage-classes<br>誤C→s3.storage-classes・s3.lifecycle-rules |
| Q120 | 4択1答 | B | cost.rightsizing-recommendation-tools | compute-optimizer | 誤A→cost.rightsizing-recommendation-tools<br>誤C→trusted-advisor.cost-optimization-checks<br>誤D→cost.rightsizing-recommendation-tools |
| Q121 | 4択1答 | C | trusted-advisor.cost-optimization-checks | trusted-advisor | 誤A→trusted-advisor.cost-optimization-checks<br>誤B→cost.cost-tool-selection<br>誤D→trusted-advisor.cost-optimization-checks |
| Q122 | 4択1答 | D | cost-explorer.granularity-and-grouping<br>cost.cost-tool-selection | cost-explorer | 誤A→cost.cost-tool-selection<br>誤B→cost.cost-tool-selection<br>誤C→cost-explorer.granularity-and-grouping |
| Q123 | 4択1答 | D | lambda.execution-limits<br>lambda.event-source-mapping<br>cost.serverless-vs-always-on | lambda, sqs, eventbridge | 誤A→cost.serverless-vs-always-on<br>誤B→ec2.spot-instances・cost.serverless-vs-always-on<br>誤C→lambda.execution-limits |
| Q124 | 4択1答 | A | s3.storage-classes<br>s3.lifecycle-rules | s3 | 誤B→s3.storage-classes<br>誤C→s3.storage-classes<br>誤D→s3.lifecycle-rules |
| Q125 | 5択2答 | A,D | vpc.peering-vs-transit-gateway<br>vpc.route-table-longest-prefix | vpc, transit-gateway | 誤B→privatelink.endpoint-services<br>誤C→vpc.peering-vs-transit-gateway<br>誤E→vpc.route-table-longest-prefix<br>漏A→vpc.peering-vs-transit-gateway<br>漏D→vpc.route-table-longest-prefix |
| Q126 | 4択1答 | A | cloudfront.data-transfer-cost | cloudfront, s3 | 誤B→s3.transfer-acceleration<br>誤C→s3.storage-classes<br>誤D→cloudfront.data-transfer-cost |
| Q127 | 4択1答 | A | rds.reserved-db-instances | aurora | 誤B→rds.reserved-db-instances<br>誤C→aurora.serverless-v2-capacity<br>誤D→cost.savings-plans-types |
| Q128 | 4択1答 | C | ec2.rightsizing-instance-selection | ec2 | 誤A→ec2.rightsizing-instance-selection<br>誤B→ec2.rightsizing-instance-selection<br>誤D→ec2.rightsizing-instance-selection |
| Q129 | 4択1答 | B | org.consolidated-billing-discount-sharing | organizations | 誤A→ec2.reserved-instance-types<br>誤C→org.consolidated-billing-discount-sharing<br>誤D→cost.commitment-utilization |
| Q130 | 5択2答 | A,E | ebs.snapshot-archive<br>ebs.dlm-snapshot-policies | ebs, dlm | 誤B→ebs.volume-types<br>誤C→ebs.snapshot-archive<br>誤D→ebs.dlm-snapshot-policies<br>漏A→ebs.snapshot-archive<br>漏E→ebs.dlm-snapshot-policies |
| Q131 | 4択1答 | D | autoscaling.predictive-scaling | ec2-auto-scaling | 誤A→autoscaling.scheduled-actions・autoscaling.predictive-scaling<br>誤B→autoscaling.predictive-scaling<br>誤C→cloudfront.dynamic-content-caching |
| Q132 | 4択1答 | B | ec2.spot-allocation-strategies<br>autoscaling.mixed-instances-policy | ec2, ec2-auto-scaling | 誤A→autoscaling.mixed-instances-policy・ec2.spot-allocation-strategies<br>誤C→ec2.purchasing-options<br>誤D→ec2.spot-allocation-strategies |
| Q133 | 4択1答 | C | cost.savings-plans-types | savings-plans | 誤A→ec2.reserved-instance-types・cost.savings-plans-types<br>誤B→ec2.reserved-instance-types・cost.savings-plans-types<br>誤D→cost.savings-plans-types |
| Q134 | 4択1答 | C | s3.incomplete-multipart-upload<br>s3.lifecycle-rules | s3 | 誤A→s3.incomplete-multipart-upload<br>誤B→s3.incomplete-multipart-upload<br>誤D→s3.storage-lens・s3.incomplete-multipart-upload |
| Q135 | 4択1答 | D | cost.allocation-tags | cost-explorer | 誤A→cost.allocation-tags<br>誤B→cost.allocation-tags<br>誤C→cost.allocation-tags |
| Q136 | 5択2答 | B,D | lambda.provisioned-concurrency | lambda | 誤A→lambda.provisioned-concurrency<br>誤C→lambda.reserved-concurrency・lambda.provisioned-concurrency<br>誤E→lambda.provisioned-concurrency<br>漏B→lambda.provisioned-concurrency<br>漏D→lambda.provisioned-concurrency |
| Q137 | 4択1答 | A | s3.storage-lens | s3-storage-lens | 誤B→s3.storage-lens<br>誤C→s3.storage-lens<br>誤D→s3.storage-lens |
| Q138 | 5択2答 | B,C | ec2.capacity-reservations | ec2 | 誤A→ec2.capacity-reservations<br>誤D→ec2.capacity-reservations・cost.savings-plans-types<br>誤E→ec2.capacity-reservations<br>漏B→ec2.capacity-reservations・cost.savings-plans-types<br>漏C→ec2.capacity-reservations |
| Q139 | 4択1答 | A | cost.anomaly-detection | cost-anomaly-detection | 誤B→cost.budgets-and-billing-alarms・cost.anomaly-detection<br>誤C→cost.anomaly-detection<br>誤D→cost.budgets-and-billing-alarms |
| Q140 | 4択1答 | C | cloudwatch-logs.retention<br>s3.storage-classes | cloudwatch-logs, s3, firehose | 誤A→cloudwatch-logs.log-classes<br>誤B→cloudwatch-logs.retention・s3.storage-classes<br>誤D→s3.storage-classes・s3.lifecycle-rules |
| Q141 | 4択1答 | C | dynamodb.capacity-modes | dynamodb | 誤A→dynamodb.capacity-modes<br>誤B→dynamodb.table-classes<br>誤D→dynamodb.dax・dynamodb.capacity-modes |
| Q142 | 4択1答 | C | s3.storage-classes<br>s3.lifecycle-rules | s3 | 誤A→s3.storage-classes<br>誤B→s3.storage-classes<br>誤D→s3.storage-classes |
| Q143 | 4択1答 | C | s3.glacier-retrieval-tiers | s3 | 誤A→s3.lifecycle-rules<br>誤B→s3.glacier-retrieval-tiers<br>誤D→s3.glacier-retrieval-tiers |
| Q144 | 4択1答 | A | ec2.scheduled-stop-start | ec2, rds | 誤B→cost.savings-plans-types・ec2.scheduled-stop-start<br>誤C→ec2.purchasing-options<br>誤D→cost.budgets-and-billing-alarms・ec2.scheduled-stop-start |
| Q145 | 4択1答 | A | iam.cross-account-access | iam, sts | 誤B→iam.temporary-credentials<br>誤C→iam.cross-account-access<br>誤D→org.scp-scope |
| Q146 | 4択1答 | B | vpc.interface-endpoint-private-dns<br>vpc.gateway-vs-interface-endpoint | vpc-endpoint, privatelink | 誤A→vpc.gateway-vs-interface-endpoint<br>誤C→vpc.nat-gateway-vs-nat-instance・vpc.interface-endpoint-private-dns<br>誤D→privatelink.endpoint-services |
| Q147 | 4択1答 | B | controltower.landing-zone | control-tower | 誤A→controltower.landing-zone・architecture.managed-services<br>誤C→controltower.landing-zone<br>誤D→securityhub.cross-region-aggregation・controltower.landing-zone |
| Q148 | 4択1答 | B | direct-connect.vpn-backup | direct-connect, site-to-site-vpn | 誤A→direct-connect.vpn-backup<br>誤C→direct-connect.vpn-backup<br>誤D→route53.routing-policies・direct-connect.vpn-backup |
| Q149 | 4択1答 | B | elb.gateway-load-balancer | elb | 誤A→elb.load-balancer-types・elb.gateway-load-balancer<br>誤C→route53.routing-policies・elb.gateway-load-balancer<br>誤D→waf.protected-resources |
| Q150 | 4択1答 | B | autoscaling.scaling-policies | ec2-auto-scaling | 誤A→autoscaling.scaling-policies・autoscaling.cooldown<br>誤C→autoscaling.scheduled-actions<br>誤D→autoscaling.queue-backlog-scaling |
| Q151 | 4択1答 | A | ec2.efa | ec2 | 誤B→ec2.placement-groups<br>誤C→ec2.efa<br>誤D→ec2.efa・storage.efs-vs-fsx-vs-ebs |
| Q152 | 4択1答 | A | transit-gateway.use-cases | transit-gateway | 誤B→vpc.peering-vs-transit-gateway<br>誤C→privatelink.endpoint-services<br>誤D→transit-gateway.use-cases |
| Q153 | 4択1答 | A | cost.budgets-actions | budgets | 誤B→cost.cost-tool-selection<br>誤C→cost.anomaly-detection<br>誤D→cost.budgets-and-billing-alarms・cost.budgets-actions |
| Q154 | 4択1答 | A | cost.inter-region-data-transfer | s3, ec2 | 誤B→s3.transfer-acceleration<br>誤C→s3.intelligent-tiering<br>誤D→vpc.gateway-endpoint-scope |

## 4. 概念

| ID | 名称 | 確認日 | 根拠 |
|---|---|---|---|
| acm.certificate-types-renewal | ACMの証明書の種類と自動更新 | 2026-12-01 | https://docs.aws.amazon.com/acm/latest/userguide/managed-renewal.html<br>https://docs.aws.amazon.com/acm/latest/userguide/dns-renewal-validation.html<br>https://docs.aws.amazon.com/acm/latest/userguide/acm-certificate.html |
| analytics.service-selection | 分析・検索サービスの選定 | 未確認 | https://docs.aws.amazon.com/athena/latest/ug/what-is.html<br>https://docs.aws.amazon.com/redshift/latest/dg/c_redshift_system_overview.html<br>https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html |
| apigw.authorizers | API Gatewayのオーソライザーの種類 | 2026-12-01 | https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-control-access-to-api.html<br>https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-integrate-with-cognito.html |
| apigw.caching | API Gatewayのキャッシュ | 2026-12-01 | https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-caching.html<br>https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-use-lambda-authorizer.html |
| apigw.throttling | API Gatewayのスロットリング | 2026-12-01 | https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html<br>https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html |
| apigw.usage-plans | API Gatewayの使用量プラン | 2026-11-25 | https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-api-usage-plans.html |
| apigw.websocket-api | API GatewayのWebSocket APIの制約 | 2026-12-01 | https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-websocket-api.html<br>https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-execution-service-websocket-limits-table.html |
| architecture.managed-services | マネージドサービスによる運用負荷の削減 | 2026-12-01 | https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html<br>https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html<br>https://aws.amazon.com/cognito/ |
| athena.partitioning | Athenaのパーティションと列指向形式によるスキャン量の削減 | 2026-12-01 | https://docs.aws.amazon.com/athena/latest/ug/partitions.html<br>https://docs.aws.amazon.com/athena/latest/ug/columnar-storage.html |
| athena.serverless-s3-query | AthenaによるS3上のログ分析 | 2026-12-01 | https://docs.aws.amazon.com/athena/latest/ug/what-is.html<br>https://docs.aws.amazon.com/athena/latest/ug/partitions.html<br>https://docs.aws.amazon.com/detective/latest/userguide/detective-investigation-about.html |
| aurora.cloning | Auroraのクローン | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Managing.Clone.html |
| aurora.custom-endpoints | Auroraのエンドポイントの種類（カスタムエンドポイント） | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.Endpoints.html |
| aurora.failover-priority | Auroraのフェイルオーバーの優先度（昇格の階層） | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Concepts.AuroraHighAvailability.html |
| aurora.global-database | Auroraグローバルデータベース | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database-disaster-recovery.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html |
| aurora.replica-auto-scaling | Aurora Auto Scaling（レプリカ数の自動増減） | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Integrating.AutoScaling.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Integrating.AutoScaling.Add.html |
| aurora.serverless-v2-capacity | Aurora Serverless v2の容量設定と自動一時停止 | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2-auto-pause.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_StopInstance.html |
| autoscaling.cooldown | Auto Scalingのクールダウン期間 | 2026-12-01 | https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-scaling-cooldowns.html<br>https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-warm-pools.html |
| autoscaling.grace-period-vs-warmup | ヘルスチェックの猶予期間とインスタンスウォームアップ | 2026-12-01 | https://docs.aws.amazon.com/autoscaling/ec2/userguide/health-check-grace-period.html<br>https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-default-instance-warmup.html |
| autoscaling.health-checks | Auto Scalingグループのヘルスチェックの種類と猶予期間 | 2026-12-01 | https://docs.aws.amazon.com/autoscaling/ec2/userguide/health-checks-overview.html<br>https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-health-checks.html |
| autoscaling.lifecycle-hooks | Auto Scalingのライフサイクルフック | 2026-12-02 | https://docs.aws.amazon.com/autoscaling/ec2/userguide/lifecycle-hooks-overview.html |
| autoscaling.mixed-instances-policy | Auto Scalingの混合インスタンスポリシー | 2026-12-01 | https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-mixed-instances-groups.html<br>https://docs.aws.amazon.com/autoscaling/ec2/userguide/allocation-strategies.html<br>https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-capacity-rebalancing.html |
| autoscaling.predictive-scaling | Auto Scalingの予測スケーリング | 2026-12-01 | https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-predictive-scaling.html<br>https://docs.aws.amazon.com/autoscaling/ec2/userguide/predictive-scaling-policy-overview.html |
| autoscaling.queue-backlog-scaling | SQSのバックログに基づくAuto Scaling | 2026-12-01 | https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-using-sqs-queue.html |
| autoscaling.scaling-policies | Auto Scalingのスケーリングポリシーの種類 | 2026-12-01 | https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html<br>https://docs.aws.amazon.com/autoscaling/ec2/userguide/simple-scaling-policies.html<br>https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-predictive-scaling.html |
| autoscaling.scheduled-actions | スケジュールされたスケーリングとターゲット追跡 | 2026-12-01 | https://docs.aws.amazon.com/autoscaling/application/userguide/what-is-application-auto-scaling.html<br>https://docs.aws.amazon.com/autoscaling/application/userguide/application-auto-scaling-scheduled-scaling.html |
| autoscaling.warm-pools | Auto Scalingのウォームプール | 2026-12-01 | https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-warm-pools.html |
| backup.backup-plans | AWS Backupのバックアッププランによる一元管理 | 2026-12-01 | https://docs.aws.amazon.com/aws-backup/latest/devguide/whatisbackup.html<br>https://docs.aws.amazon.com/ebs/latest/userguide/snapshot-lifecycle.html |
| backup.cross-account-copy | AWS Backupのクロスアカウントコピー | 2026-12-02 | https://docs.aws.amazon.com/aws-backup/latest/devguide/create-cross-account-backup.html |
| backup.vault-lock-modes | AWS Backup Vault Lockのモード | 2026-12-01 | https://docs.aws.amazon.com/aws-backup/latest/devguide/vault-lock.html |
| batch.compute-environments | AWS Batchのコンピューティング環境 | 2026-12-01 | https://docs.aws.amazon.com/batch/latest/userguide/managed_compute_environments.html<br>https://docs.aws.amazon.com/batch/latest/userguide/job_retries.html |
| cloudfront.data-transfer-cost | CloudFrontによるデータ転送費用の削減 | 2026-12-01 | https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/transfer-acceleration.html |
| cloudfront.dynamic-content-caching | CloudFrontでキャッシュできるコンテンツ | 2026-12-01 | https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/ConfiguringCaching.html<br>https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cache-hit-ratio.html |
| cloudfront.origin-access-control | CloudFrontのオリジンアクセスコントロール（OAC） | 2026-12-01 | https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html |
| cloudfront.origin-failover | CloudFrontのオリジンフェイルオーバー | 2026-12-01 | https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/high_availability_origin_failover.html |
| cloudfront.origin-shield | CloudFrontのOrigin Shield | 2026-12-01 | https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/origin-shield.html |
| cloudfront.signed-urls-vs-cookies | CloudFrontの署名付きURLと署名付きCookie | 2026-12-02 | https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-choosing-signed-urls-cookies.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html |
| cloudtrail.cross-account-delivery | 別アカウントのバケットへのログ配信 | 2026-12-01 | https://docs.aws.amazon.com/awscloudtrail/latest/userguide/create-s3-bucket-policy-for-cloudtrail.html<br>https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-receive-logs-from-multiple-accounts.html |
| cloudtrail.lake | CloudTrail Lake | 2026-12-01 | https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-lake.html<br>https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-copy-trail-to-lake-eds.html<br>https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-lake-service-availability-change.html |
| cloudtrail.organization-trail | CloudTrailの組織の証跡 | 2026-12-01 | https://docs.aws.amazon.com/awscloudtrail/latest/userguide/creating-trail-organization.html |
| cloudwatch-logs.log-classes | CloudWatch Logsのログクラス | 2026-12-01 | https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatch_Logs_Log_Classes.html |
| cloudwatch-logs.retention | CloudWatch Logsの保持期間と長期保管 | 2026-12-02 | https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Working-with-log-groups-and-streams.html<br>https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/S3Export.html |
| cloudwatch.database-insights | CloudWatch Database Insights（Performance Insights） | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PerfInsights.html<br>https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Database-Insights.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_Monitoring.OS.html |
| cognito.identity-pool-policy-variables | IDプールのロールとポリシー変数による利用者ごとの制限 | 2026-12-02 | https://docs.aws.amazon.com/cognito/latest/developerguide/iam-roles.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html<br>https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp.html |
| cognito.user-pool-vs-identity-pool | CognitoユーザープールとIDプールの違い | 2026-12-01 | https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html<br>https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html |
| cognito.user-pools | Cognitoユーザープールの用途 | 2026-12-01 | https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools.html<br>https://docs.aws.amazon.com/singlesignon/latest/userguide/manage-your-identity-source-ad.html |
| config.managed-rules | AWS Configのマネージドルール | 2026-12-01 | https://docs.aws.amazon.com/config/latest/developerguide/evaluate-config_use-managed-rules.html<br>https://docs.aws.amazon.com/config/latest/developerguide/evaluate-config-rules.html<br>https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html |
| config.rules-remediation | Configルールによる検出と自動修復 | 未確認 | https://docs.aws.amazon.com/config/latest/developerguide/remediation.html<br>https://docs.aws.amazon.com/athena/latest/ug/what-is.html |
| containers.ecs-vs-eks | ECSとEKSの使い分け | 2026-12-01 | https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html<br>https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html<br>https://aws.amazon.com/eks/pricing/ |
| cost-explorer.granularity-and-grouping | Cost Explorerの粒度・グループ化・予測 | 2026-12-02 | https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html<br>https://docs.aws.amazon.com/cost-management/latest/userguide/ce-modify.html |
| cost.allocation-tags | コスト配分タグ | 2026-12-01 | https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html |
| cost.anomaly-detection | AWS Cost Anomaly Detectionによるコスト異常検知 | 2026-12-02 | https://docs.aws.amazon.com/cost-management/latest/userguide/manage-ad.html<br>https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html<br>https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/monitor_estimated_charges_with_cloudwatch.html |
| cost.budgets-and-billing-alarms | AWS BudgetsとCloudWatch請求アラーム | 2026-12-01 | https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html<br>https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/monitor_estimated_charges_with_cloudwatch.html<br>https://docs.aws.amazon.com/cost-management/latest/userguide/manage-ad.html |
| cost.commitment-utilization | コミットメントの使用率と実質的な削減 | 2026-12-01 | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-reserved-instances.html<br>https://docs.aws.amazon.com/savingsplans/latest/userguide/sp-applying.html<br>https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-mixed-instances-groups.html |
| cost.cost-tool-selection | コスト管理ツールの使い分け | 2026-12-01 | https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html<br>https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html<br>https://docs.aws.amazon.com/cost-management/latest/userguide/manage-ad.html |
| cost.rightsizing-recommendation-tools | ライトサイジングの推奨事項を得るツール | 2026-12-02 | https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html<br>https://docs.aws.amazon.com/compute-optimizer/latest/ug/viewing-dashboard.html<br>https://docs.aws.amazon.com/cost-management/latest/userguide/ce-rightsizing.html<br>https://docs.aws.amazon.com/awssupport/latest/user/cost-optimization-checks.html |
| cost.savings-plans-types | Savings Plansの種類と適用範囲 | 2026-12-01 | https://docs.aws.amazon.com/savingsplans/latest/userguide/plan-types.html<br>https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html |
| cost.serverless-vs-always-on | 常時稼働のサーバーとサーバーレスの費用比較 | 2026-12-01 | https://docs.aws.amazon.com/lambda/latest/dg/welcome.html |
| database.purpose-built-selection | 目的別データベースの選定 | 2026-12-01 | https://docs.aws.amazon.com/neptune/latest/userguide/intro.html<br>https://docs.aws.amazon.com/documentdb/latest/developerguide/what-is.html<br>https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html |
| datasync.online-transfer | DataSyncによるオンラインのデータ転送 | 2026-12-01 | https://docs.aws.amazon.com/datasync/latest/userguide/what-is-datasync.html<br>https://docs.aws.amazon.com/datasync/latest/userguide/how-datasync-transfer-works.html<br>https://docs.aws.amazon.com/filegateway/latest/files3/what-is-file-s3.html |
| datasync.verification-incremental | DataSyncの転送データ検証と差分転送 | 2026-12-01 | https://docs.aws.amazon.com/datasync/latest/userguide/configure-data-verification-options.html<br>https://docs.aws.amazon.com/datasync/latest/userguide/how-datasync-transfer-works.html |
| detective.behavior-graph | Detectiveの行動グラフによる調査 | 2026-12-01 | https://docs.aws.amazon.com/detective/latest/userguide/what-is-detective.html<br>https://docs.aws.amazon.com/detective/latest/userguide/detective-source-data-about.html |
| direct-connect.vs-vpn | Direct ConnectとSite-to-Site VPNの使い分け | 未確認 | https://docs.aws.amazon.com/vpn/latest/s2svpn/VPC_VPN.html<br>https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html |
| dms.ongoing-replication | DMSによる継続的なレプリケーション | 2026-12-02 | https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Task.CDC.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html |
| documentdb.mongodb-compatibility | DocumentDBのMongoDB互換性 | 2026-12-01 | https://docs.aws.amazon.com/documentdb/latest/developerguide/what-is.html<br>https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html |
| dr.strategies | 災害対策の4つの戦略 | 2026-12-01 | https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html |
| dynamodb.capacity-modes | DynamoDBのキャパシティモード | 2026-12-01 | https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/capacity-mode.html<br>https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/provisioned-capacity-mode.html<br>https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html |
| dynamodb.dax | DynamoDB Accelerator（DAX） | 2026-12-01 | https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.html<br>https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.consistency.html<br>https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html |
| dynamodb.global-tables | DynamoDBグローバルテーブル | 2026-12-01 | https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GlobalTables.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html |
| dynamodb.point-in-time-recovery | DynamoDBのポイントインタイムリカバリ | 2026-12-01 | https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/PointInTimeRecovery.html<br>https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/PointInTimeRecovery_Howitworks.html<br>https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/backuprestore_HowItWorksAWS.html |
| dynamodb.query-vs-scan | DynamoDBのQueryとScan | 2026-12-01 | https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-query-scan.html |
| dynamodb.secondary-indexes | DynamoDBのGSIとLSI | 2026-12-01 | https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/SecondaryIndexes.html |
| dynamodb.streams | DynamoDB Streams | 2026-12-01 | https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html<br>https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/logging-using-cloudtrail.html |
| dynamodb.table-classes | DynamoDBのテーブルクラス | 2026-12-01 | https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.TableClasses.html<br>https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/WorkingWithTables.tableclasses.html |
| dynamodb.ttl | DynamoDBのTTL（有効期限） | 未確認 | https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html |
| ebs.default-encryption | EBSのデフォルト暗号化 | 未確認 | https://docs.aws.amazon.com/ebs/latest/userguide/encryption-by-default.html |
| ebs.dlm-snapshot-policies | Data Lifecycle Managerのスナップショットポリシー | 2026-12-01 | https://docs.aws.amazon.com/ebs/latest/userguide/snapshot-ami-policy.html<br>https://docs.aws.amazon.com/ebs/latest/userguide/snapshot-lifecycle.html |
| ebs.multi-attach | EBSマルチアタッチ | 2026-12-01 | https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volumes-multi.html<br>https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html |
| ebs.snapshot-archive | EBSスナップショットのアーカイブ階層 | 2026-12-01 | https://docs.aws.amazon.com/ebs/latest/userguide/snapshot-archive.html<br>https://docs.aws.amazon.com/ebs/latest/userguide/snapshot-archive-considerations.html |
| ebs.volume-types | EBSボリュームタイプの選定 | 2026-12-01 | https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volume-types.html |
| ec2.burstable-instances | バースト可能なインスタンス | 2026-12-01 | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/burstable-performance-instances.html<br>https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/burstable-performance-instances-standard-mode.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2-auto-pause.html |
| ec2.capacity-reservations | EC2オンデマンドキャパシティ予約 | 2026-12-01 | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-capacity-reservations.html<br>https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/capacity-reservations-pricing-billing.html |
| ec2.instance-connect | EC2 Instance ConnectとInstance Connectエンドポイント | 2026-12-01 | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/connect-linux-inst-eic.html<br>https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/connect-with-ec2-instance-connect-endpoint.html<br>https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html |
| ec2.placement-groups | EC2の配置グループ（クラスター・スプレッド・パーティション） | 2026-12-01 | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/placement-strategies.html |
| ec2.purchasing-options | EC2の購入オプションの使い分け | 2026-12-01 | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-purchasing-options.html<br>https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-spot-instances.html<br>https://aws.amazon.com/ec2/spot/ |
| ec2.reserved-instance-types | スタンダードとコンバーティブルのリザーブドインスタンス | 2026-12-01 | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-reserved-instances.html<br>https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/apply_ri.html<br>https://docs.aws.amazon.com/savingsplans/latest/userguide/plan-types.html |
| ec2.rightsizing-instance-selection | 使用率に基づくインスタンスタイプの選定 | 2026-12-01 | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-types.html<br>https://aws.amazon.com/ec2/graviton/getting-started/ |
| ec2.scheduled-stop-start | 使わない時間帯のインスタンスの自動停止 | 2026-12-01 | https://docs.aws.amazon.com/solutions/latest/instance-scheduler-on-aws/solution-overview.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_StopInstance.html<br>https://docs.aws.amazon.com/savingsplans/latest/userguide/plan-types.html |
| ec2.spot-allocation-strategies | スポットインスタンスの割り当て戦略 | 2026-12-01 | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-fleet-allocation-strategy.html |
| ec2.spot-instances | EC2スポットインスタンス | 2026-12-01 | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-spot-instances.html<br>https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-best-practices.html<br>https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html |
| ec2.status-checks | EC2のステータスチェック | 2026-12-01 | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/monitoring-system-instance-status-check.html |
| ecs.launch-types | ECSのFargateとEC2起動タイプ | 未確認 | https://docs.aws.amazon.com/eks/latest/userguide/eks-add-ons.html |
| ecs.service-auto-scaling | ECSサービスのAuto Scaling | 2026-12-02 | https://docs.aws.amazon.com/AmazonECS/latest/developerguide/service-auto-scaling.html<br>https://docs.aws.amazon.com/decision-guides/latest/decision-guides/choosing-aws-serverless-service.html |
| efs.performance-modes | EFSのパフォーマンスモード | 2026-12-01 | https://docs.aws.amazon.com/efs/latest/ug/performance.html<br>https://docs.aws.amazon.com/efs/latest/ug/creating-using-create-fs.html |
| efs.throughput-modes | EFSのスループットモード | 2026-12-01 | https://docs.aws.amazon.com/efs/latest/ug/performance.html |
| eks.compute-options | EKSのノードの選択肢（マネージド型ノードグループ・セルフマネージド型・Fargate） | 2026-12-01 | https://docs.aws.amazon.com/eks/latest/userguide/managed-node-groups.html<br>https://docs.aws.amazon.com/eks/latest/userguide/fargate.html<br>https://docs.aws.amazon.com/eks/latest/userguide/worker.html |
| elasticache.async-replication | ElastiCacheのレプリケーションと耐久性 | 2026-12-01 | https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/AutoFailover.html<br>https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html<br>https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html |
| elasticache.caching-strategies | キャッシュの戦略とデータの鮮度 | 2026-12-01 | https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html |
| elasticache.cluster-mode | ElastiCache（Redis OSS/Valkey）のクラスターモード | 2026-12-01 | https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Replication.Redis-RedisCluster.html<br>https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Shards.html<br>https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Endpoints.html |
| elasticache.global-datastore | ElastiCacheのグローバルデータストア | 2026-12-01 | https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Redis-Global-Datastore.html<br>https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GlobalTables.html |
| elasticache.serverless-vs-node-based | ElastiCache Serverlessとノードベースのクラスター | 2026-12-01 | https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html<br>https://docs.aws.amazon.com/autoscaling/application/userguide/services-that-can-integrate-elasticache.html<br>https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/AutoScaling.html |
| elasticache.sorted-set-leaderboard | Redis OSS/Valkeyのソート済みセットによるランキング | 未確認 | https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/elasticache-use-cases.html |
| elb.alb-vs-nlb | ALBとNLBの使い分け | 未確認 | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html<br>https://docs.aws.amazon.com/elasticloadbalancing/latest/network/introduction.html |
| elb.cross-zone-load-balancing | クロスゾーン負荷分散 | 2026-12-01 | https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html |
| elb.deregistration-delay | ターゲットグループの登録解除の遅延（Connection Draining） | 2026-12-01 | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html |
| elb.idle-timeout | ロードバランサーの接続アイドルタイムアウト | 2026-12-01 | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-load-balancer-attributes.html<br>https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html |
| elb.listener-rules | ALBのリスナールール（パス・ホストベースのルーティング） | 2026-12-01 | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/rule-condition-types.html<br>https://docs.aws.amazon.com/elasticloadbalancing/latest/application/rule-action-types.html |
| elb.load-balancer-types | ALB・NLB・GWLBの使い分け | 未確認 | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html<br>https://docs.aws.amazon.com/elasticloadbalancing/latest/network/introduction.html<br>https://docs.aws.amazon.com/elasticloadbalancing/latest/gateway/introduction.html |
| elb.sticky-sessions | ロードバランサーのスティッキーセッション | 2026-12-01 | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/sticky-sessions.html |
| elb.tls-termination | ロードバランサーでのTLS終端とパススルー | 2026-12-01 | https://docs.aws.amazon.com/elasticloadbalancing/latest/network/load-balancer-listeners.html<br>https://docs.aws.amazon.com/elasticloadbalancing/latest/application/create-https-listener.html |
| elb.weighted-target-groups | ALBの加重ターゲットグループ | 2026-12-02 | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/rule-action-types.html<br>https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-weighted.html |
| emr.instance-fleets | EMRのインスタンスフリートと割り当て戦略 | 2026-12-01 | https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-instance-fleet.html<br>https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-plan-instances-guidelines.html |
| emr.node-types-spot | EMRのノードの種類とスポットインスタンスの使い分け | 2026-12-01 | https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-master-core-task-nodes.html |
| eventbridge.archive-replay | EventBridgeのアーカイブとリプレイ | 2026-12-01 | https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-archive.html<br>https://docs.aws.amazon.com/streams/latest/dev/kinesis-extended-retention.html |
| eventbridge.event-patterns | EventBridgeのルールとイベントパターン | 2026-12-01 | https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-create-pattern-operators.html<br>https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-saas.html<br>https://docs.aws.amazon.com/sns/latest/dg/message-archiving-and-replay-topic-owner.html |
| eventbridge.retry-policy | EventBridgeのターゲットへの再試行とデッドレターキュー | 2026-12-01 | https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-retry-policy.html<br>https://docs.aws.amazon.com/eventbridge/latest/APIReference/API_RetryPolicy.html<br>https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html |
| firehose.delivery-and-transform | Firehoseのバッファリング・変換・配信 | 2026-12-01 | https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html<br>https://docs.aws.amazon.com/streams/latest/dev/introduction.html |
| fms.prerequisites | Firewall Managerの前提条件 | 2026-12-01 | https://docs.aws.amazon.com/waf/latest/developerguide/join-aws-orgs.html<br>https://docs.aws.amazon.com/waf/latest/developerguide/enable-integration.html<br>https://docs.aws.amazon.com/waf/latest/developerguide/enable-config.html |
| fsx.lustre-s3-integration | FSx for LustreとS3の連携（データリポジトリの関連付け） | 2026-12-01 | https://docs.aws.amazon.com/fsx/latest/LustreGuide/what-is.html |
| global-accelerator.vs-cloudfront | Global AcceleratorとCloudFrontの使い分け | 2026-12-01 | https://docs.aws.amazon.com/global-accelerator/latest/dg/what-is-global-accelerator.html<br>https://aws.amazon.com/global-accelerator/faqs/ |
| glue.crawler-data-catalog | GlueクローラーとData Catalog | 2026-12-01 | https://docs.aws.amazon.com/glue/latest/dg/add-crawler.html<br>https://docs.aws.amazon.com/glue/latest/dg/catalog-and-crawler.html |
| glue.serverless-etl | GlueのサーバーレスETLジョブ | 2026-12-01 | https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html<br>https://docs.aws.amazon.com/glue/latest/dg/aws-glue-programming-etl-format.html<br>https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html |
| governance.preventive-vs-detective | 予防的な統制と発見的な統制 | 2026-12-01 | https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html<br>https://docs.aws.amazon.com/config/latest/developerguide/evaluate-config.html<br>https://docs.aws.amazon.com/config/latest/developerguide/remediation.html |
| guardduty.protection-plans | GuardDutyの保護プラン | 2026-12-01 | https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html |
| guardduty.threat-detection | GuardDutyによる脅威検出 | 2026-12-01 | https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html<br>https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_organizations.html<br>https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html |
| iam.access-analyzer-external-access | IAM Access Analyzerの外部アクセス分析 | 2026-12-01 | https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html<br>https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-eventbridge.html<br>https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-create-external.html |
| iam.access-analyzer-policy-generation | IAM Access Analyzerのポリシー生成 | 2026-12-01 | https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-policy-generation.html<br>https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_boundaries.html |
| iam.cross-account-access | クロスアカウントアクセスの方式 | 2026-12-01 | https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies-cross-account-resource-access.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingKMSEncryption.html |
| iam.ec2-role | EC2のIAMロールとインスタンスプロファイル | 2026-12-01 | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/iam-roles-for-amazon-ec2.html<br>https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-metadata-security-credentials.html<br>https://docs.aws.amazon.com/rolesanywhere/latest/userguide/introduction.html |
| iam.least-privilege | 最小権限の原則 | 2026-12-01 | https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html<br>https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-access.html |
| iam.permissions-boundary | アクセス許可の境界 | 2026-12-01 | https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_boundaries.html<br>https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html |
| iam.temporary-credentials | 一時的な認証情報と長期的な認証情報 | 未確認 | https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp.html |
| iam.workload-identity | ワークロードの場所に応じた認証方式 | 2026-12-01 | https://docs.aws.amazon.com/rolesanywhere/latest/userguide/introduction.html<br>https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_switch-role-ec2_instance-profiles.html |
| identity-center.identity-source | IAM Identity Centerと外部IDソース | 2026-12-01 | https://docs.aws.amazon.com/singlesignon/latest/userguide/manage-your-identity-source-ad.html |
| identity-center.workforce-access | IAM Identity Centerの用途（従業員向けアクセス管理） | 2026-12-01 | https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html<br>https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html |
| inspector.vulnerability-scanning | Inspectorによる脆弱性とネットワーク到達性の評価 | 2026-12-01 | https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html<br>https://docs.aws.amazon.com/inspector/latest/user/scanning-ec2.html |
| kinesis.capacity-modes | Kinesis Data Streamsのキャパシティモード | 2026-12-01 | https://docs.aws.amazon.com/streams/latest/dev/how-do-i-size-a-stream.html<br>https://docs.aws.amazon.com/streams/latest/dev/enhanced-consumers.html<br>https://docs.aws.amazon.com/kinesis/latest/APIReference/API_PutRecord.html |
| kinesis.data-retention | Kinesis Data Streamsのデータ保持と再処理 | 2026-12-01 | https://docs.aws.amazon.com/streams/latest/dev/kinesis-extended-retention.html<br>https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html<br>https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html |
| kinesis.enhanced-fan-out | Kinesis Data Streamsの拡張ファンアウト | 2026-12-01 | https://docs.aws.amazon.com/streams/latest/dev/enhanced-consumers.html<br>https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html |
| kinesis.partition-key | Kinesis Data Streamsのパーティションキー | 2026-12-01 | https://docs.aws.amazon.com/streams/latest/dev/key-concepts.html |
| kinesis.streams-vs-firehose | Kinesis Data StreamsとData Firehoseの違い | 2026-12-01 | https://docs.aws.amazon.com/streams/latest/dev/introduction.html<br>https://docs.aws.amazon.com/streams/latest/dev/kinesis-extended-retention.html<br>https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html |
| kms.aws-managed-vs-customer-managed | カスタマーマネージドキーとAWSマネージドキー | 2026-12-01 | https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingServerSideEncryption.html |
| kms.key-material-origin | KMSキーのキーマテリアルの出所（インポート・カスタムキーストア） | 2026-12-01 | https://docs.aws.amazon.com/kms/latest/developerguide/importing-keys.html<br>https://docs.aws.amazon.com/kms/latest/developerguide/keystore-external.html |
| kms.key-rotation | KMSキーの自動ローテーション | 2026-12-01 | https://docs.aws.amazon.com/kms/latest/developerguide/rotate-keys.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Overview.Encryption.html |
| lambda.destinations-vs-dlq | Lambdaの非同期呼び出しの送信先とデッドレターキュー | 2026-12-01 | https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-retain-records.html<br>https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html |
| lambda.event-source-mapping | Lambdaのイベントソースマッピング | 2026-12-01 | https://docs.aws.amazon.com/lambda/latest/dg/invocation-eventsourcemapping.html<br>https://docs.aws.amazon.com/lambda/latest/dg/invocation-eventfiltering.html |
| lambda.execution-limits | Lambdaの実行時間とリソースの上限 | 2026-12-01 | https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html<br>https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html |
| lambda.failure-handling | Lambdaの失敗時の扱い（呼び出し方式ごと） | 未確認 | https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-retain-records.html<br>https://docs.aws.amazon.com/lambda/latest/dg/invocation-eventsourcemapping.html |
| lambda.partial-batch-response | 部分的なバッチレスポンス | 2026-12-01 | https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html |
| lambda.provisioned-concurrency | Lambdaのプロビジョニングされた同時実行数 | 2026-12-01 | https://docs.aws.amazon.com/lambda/latest/dg/provisioned-concurrency.html |
| lambda.reserved-concurrency | Lambdaの予約された同時実行数 | 2026-12-01 | https://docs.aws.amazon.com/lambda/latest/dg/configuration-concurrency.html |
| lambda.snapstart | Lambda SnapStart | 2026-12-01 | https://docs.aws.amazon.com/lambda/latest/dg/snapstart.html |
| logging.cloudtrail-vs-config | CloudTrailとAWS Configの記録の違い | 2026-12-01 | https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html<br>https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html |
| logging.cloudtrail-vs-flow-logs | CloudTrailとVPCフローログの記録の違い | 2026-12-01 | https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html<br>https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs.html<br>https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html |
| macie.custom-data-identifiers | Macieのカスタムデータ識別子 | 2026-12-01 | https://docs.aws.amazon.com/macie/latest/user/custom-data-identifiers.html<br>https://docs.aws.amazon.com/macie/latest/user/managed-data-identifiers.html |
| macie.discovery-methods | Macieの自動化された機密データ検出と検出ジョブ | 2026-12-02 | https://docs.aws.amazon.com/macie/latest/user/discovery-asdd.html<br>https://docs.aws.amazon.com/macie/latest/user/discovery-jobs.html<br>https://docs.aws.amazon.com/comprehend/latest/APIReference/API_DetectPiiEntities.html |
| messaging.fanout-pattern | SNSとSQSによるファンアウト | 2026-12-01 | https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html<br>https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html<br>https://docs.aws.amazon.com/streams/latest/dev/introduction.html |
| messaging.idempotency | コンシューマー側の冪等性 | 2026-11-25 | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html |
| messaging.kinesis-vs-sqs | Kinesis Data StreamsとSQSの使い分け | 2026-12-01 | https://docs.aws.amazon.com/streams/latest/dev/key-concepts.html<br>https://docs.aws.amazon.com/streams/latest/dev/kinesis-extended-retention.html<br>https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html |
| messaging.sns-vs-sqs | SNSとSQSの違い（プッシュとプル） | 2026-12-01 | https://docs.aws.amazon.com/sns/latest/dg/sns-message-delivery-retries.html<br>https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html<br>https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-archive.html |
| migration.online-vs-offline | オンライン転送とオフライン転送（Snowファミリー）の選択 | 2026-12-01 | https://docs.aws.amazon.com/snowball/latest/developer-guide/whatisedge.html<br>https://docs.aws.amazon.com/datasync/latest/userguide/what-is-datasync.html |
| network-firewall.use-cases | AWS Network Firewallの用途 | 2026-12-01 | https://docs.aws.amazon.com/network-firewall/latest/developerguide/what-is-aws-network-firewall.html<br>https://docs.aws.amazon.com/waf/latest/developerguide/ddos-overview.html |
| opensearch.log-analytics | OpenSearch Serviceによるログの全文検索と可視化 | 2026-12-01 | https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html |
| org.consolidated-billing-discount-sharing | 一括請求とRI・Savings Plansの割引の共有 | 2026-12-01 | https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/ri-turn-off.html |
| org.region-restriction | aws:RequestedRegionによるリージョン制限とグローバルサービス | 2026-11-25 | https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_examples_aws_deny-requested-region.html |
| org.scp-scope | SCPの適用範囲 | 2026-11-25 | https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html |
| privatelink.endpoint-services | VPCエンドポイントサービス（PrivateLink）による提供 | 2026-12-02 | https://docs.aws.amazon.com/vpc/latest/privatelink/create-endpoint-service.html<br>https://docs.aws.amazon.com/prescriptive-guidance/latest/integrate-third-party-services/architecture-1.html<br>https://docs.aws.amazon.com/vpc/latest/tgw/tgw-vpc-attachments.html |
| rds.cross-region-read-replica | クロスリージョンリードレプリカ | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html<br>https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GlobalTables.html |
| rds.encrypt-existing-instance | 暗号化されていないRDSインスタンスの暗号化 | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Overview.Encryption.html<br>https://docs.aws.amazon.com/ebs/latest/userguide/encryption-by-default.html |
| rds.monitoring-options | RDSのモニタリング手段の使い分け | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_Monitoring.OS.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PerfInsights.html<br>https://docs.aws.amazon.com/xray/latest/devguide/aws-xray.html |
| rds.multi-az-instance-vs-cluster | マルチAZ DBインスタンス配置とマルチAZ DBクラスター配置 | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html |
| rds.point-in-time-recovery | RDSのポイントインタイムリカバリ | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html |
| rds.proxy-connection-pooling | RDS Proxyによる接続プーリング | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html |
| rds.read-replica-vs-multi-az | RDSのリードレプリカとマルチAZの使い分け | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html |
| rds.reserved-db-instances | リザーブドDBインスタンス | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/USER_WorkingWithReservedDBInstances.html<br>https://docs.aws.amazon.com/savingsplans/latest/userguide/sp-services.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.html |
| rds.snapshot-sharing | RDSスナップショットのアカウント間共有 | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ShareSnapshot.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/share-encrypted-snapshot.html<br>https://docs.aws.amazon.com/aws-backup/latest/devguide/create-cross-account-backup.html |
| rds.stop-start | RDSのDBインスタンスの停止と起動 | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_StopInstance.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2-auto-pause.html |
| rds.vertical-vs-horizontal-scaling | データベースの垂直スケーリングと読み取りの水平分散 | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ModifyInstance.Settings.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html |
| redshift.data-loading | Redshiftへのデータロード（COPYコマンド） | 2026-12-01 | https://docs.aws.amazon.com/redshift/latest/dg/c_best-practices-use-copy.html<br>https://docs.aws.amazon.com/firehose/latest/dev/create-destination.html |
| redshift.olap-vs-oltp | データウェアハウス（OLAP）とトランザクション処理（OLTP） | 未確認 | https://docs.aws.amazon.com/redshift/latest/dg/c_redshift_system_overview.html |
| route53.alias-records | Route 53のエイリアスレコード | 2026-12-01 | https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resource-record-sets-choosing-alias-non-alias.html |
| route53.dns-firewall | Route 53 Resolver DNS Firewall | 2026-12-01 | https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resolver-dns-firewall.html |
| route53.evaluate-target-health | Route 53のヘルスチェックとターゲットのヘルスの評価 | 2026-12-01 | https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover-complex-configs.html<br>https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-target-groups.html<br>https://docs.aws.amazon.com/global-accelerator/latest/dg/what-is-global-accelerator.html |
| route53.routing-policies | Route 53のルーティングポリシーの使い分け | 2026-12-01 | https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html<br>https://docs.aws.amazon.com/elasticloadbalancing/latest/application/rule-action-types.html |
| s3.bucket-keys | S3バケットキー | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucket-key.html |
| s3.byte-range-fetches | S3のバイト範囲指定GET | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/optimizing-performance-guidelines.html |
| s3.delete-marker-replication | 削除マーカーのレプリケーション | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/delete-marker-replication.html |
| s3.encryption-enforcement | S3の暗号化方式の強制 | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/default-bucket-encryption.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingKMSEncryption.html |
| s3.encryption-options | S3のサーバー側暗号化の方式（SSE-S3・SSE-KMS・SSE-C） | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/serv-side-encryption.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/ServerSideEncryptionCustomerKeys.html |
| s3.glacier-retrieval-tiers | S3 Glacierの取り出し階層 | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/restoring-objects-retrieval-options.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/lifecycle-transition-general-considerations.html |
| s3.incomplete-multipart-upload | 未完了のマルチパートアップロードの削除 | 2026-12-02 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/abort-mpu.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpu-abort-incomplete-mpu-lifecycle-config.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage_lens_metrics_glossary.html |
| s3.intelligent-tiering | S3 Intelligent-Tiering | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/intelligent-tiering.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html |
| s3.lifecycle-rules | S3ライフサイクルルール | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/MultiFactorAuthenticationDelete.html |
| s3.mfa-delete | S3のMFA Delete | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/MultiFactorAuthenticationDelete.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html |
| s3.multipart-upload | S3のマルチパートアップロード | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/transfer-acceleration.html |
| s3.object-lock-modes | S3オブジェクトロックの保持モード | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html |
| s3.prefix-request-rate | S3のプレフィックスごとのリクエストレート | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/optimizing-performance.html |
| s3.presigned-urls | S3の署名付きURL | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html<br>https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/PrivateContent.html<br>https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-identity.html |
| s3.replication-rtc | S3レプリケーションとS3 RTC | 未確認 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-time-control.html |
| s3.secure-transport | aws:SecureTransportによるHTTPS強制 | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/security-best-practices.html |
| s3.source-vpce-condition | aws:SourceVpceによるアクセス元VPCエンドポイントの制限 | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/example-bucket-policies-vpc-endpoint.html<br>https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-access.html |
| s3.storage-classes | S3ストレージクラスの選択 | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/restoring-objects-retrieval-options.html |
| s3.storage-lens | S3 Storage Lensによる使用状況の可視化 | 未確認 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage_lens.html |
| s3.transfer-acceleration | S3 Transfer Acceleration | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/transfer-acceleration.html<br>https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html |
| s3.versioning | S3のバージョニング | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html |
| sagemaker.inference-options | SageMakerの推論方式の選択 | 2026-12-01 | https://docs.aws.amazon.com/sagemaker/latest/dg/deploy-model.html<br>https://docs.aws.amazon.com/sagemaker/latest/dg/serverless-endpoints.html<br>https://docs.aws.amazon.com/sagemaker/latest/dg/async-inference.html |
| secretsmanager.rotation-strategies | Secrets Managerのローテーション戦略（単一ユーザーと交代ユーザー） | 2026-12-02 | https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotation-strategy.html<br>https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html |
| secretsmanager.vs-parameter-store | Secrets ManagerとParameter Storeの使い分け | 2026-12-01 | https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html<br>https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html |
| security.automated-response | 検出結果をきっかけにした自動対応 | 2026-12-01 | https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_findings_eventbridge.html<br>https://docs.aws.amazon.com/config/latest/developerguide/remediation.html |
| securityhub.cross-region-aggregation | Security Hub CSPMのクロスリージョン集約 | 2026-12-01 | https://docs.aws.amazon.com/securityhub/latest/userguide/finding-aggregation.html |
| securityhub.insights | Security Hub CSPMのインサイト | 2026-12-01 | https://docs.aws.amazon.com/securityhub/latest/userguide/securityhub-insights.html<br>https://docs.aws.amazon.com/detective/latest/userguide/what-is-detective.html |
| securityhub.security-standards | Security Hub CSPMのセキュリティ標準と検出結果の集約 | 2026-12-01 | https://docs.aws.amazon.com/securityhub/latest/userguide/what-is-securityhub.html<br>https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html |
| shield.standard-vs-advanced | Shield StandardとShield Advanced | 2026-12-01 | https://docs.aws.amazon.com/waf/latest/developerguide/shield-chapter.html<br>https://docs.aws.amazon.com/waf/latest/developerguide/ddos-advanced-summary-capabilities.html<br>https://docs.aws.amazon.com/waf/latest/developerguide/what-is-aws-waf.html |
| snowball.offline-transfer | オフラインのデータ転送（Snowball Edge） | 2026-12-01 | https://docs.aws.amazon.com/snowball/latest/developer-guide/whatisedge.html<br>https://docs.aws.amazon.com/snowball/latest/developer-guide/snowball-edge-availability-change.html |
| sns.message-filtering | SNSのメッセージフィルタリング | 2026-12-01 | https://docs.aws.amazon.com/sns/latest/dg/sns-message-filtering.html<br>https://docs.aws.amazon.com/sns/latest/dg/fifo-message-archiving-replay.html<br>https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html |
| sqs.dead-letter-queue | SQSのデッドレターキューとリドライブ | 2026-12-01 | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html |
| sqs.decoupling-buffer | SQSによる疎結合とバッファリング | 2026-12-01 | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html<br>https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html |
| sqs.fifo-dedup | SQS FIFOキューの重複排除 | 2026-11-25 | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-exactly-once-processing.html |
| sqs.fifo-ordering | SQS FIFOキューのメッセージグループ | 2026-12-02 | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/using-messagegroupid-property.html<br>https://docs.aws.amazon.com/en_en/AWSSimpleQueueService/latest/SQSDeveloperGuide/fifo-queue-lambda-behavior.html<br>https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/publish-subscribe.html |
| sqs.message-retention | SQSのメッセージ保持期間 | 2026-12-01 | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html<br>https://docs.aws.amazon.com/streams/latest/dev/kinesis-extended-retention.html<br>https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-retry-policy.html |
| sqs.polling | SQSのショートポーリングとロングポーリング | 2026-12-01 | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-short-and-long-polling.html |
| sqs.visibility-timeout | SQSの可視性タイムアウト | 2026-11-25 | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html |
| stepfunctions.callback-task-token | Step Functionsのタスクトークンによるコールバック | 2026-12-01 | https://docs.aws.amazon.com/step-functions/latest/dg/connect-to-resource.html |
| stepfunctions.error-handling | Step FunctionsのRetryとCatch | 2026-12-01 | https://docs.aws.amazon.com/step-functions/latest/dg/concepts-error-handling.html<br>https://docs.aws.amazon.com/step-functions/latest/dg/state-choice.html<br>https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-error-handling.html |
| stepfunctions.orchestration-vs-choreography | オーケストレーションとイベント駆動（コレオグラフィ）の使い分け | 未確認 | https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html<br>https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html |
| stepfunctions.standard-vs-express | Step Functionsの標準ワークフローとExpressワークフロー | 2026-12-01 | https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html<br>https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html |
| storage-gateway.gateway-types | Storage Gatewayの種類の使い分け | 2026-12-01 | https://docs.aws.amazon.com/filegateway/latest/files3/what-is-file-s3.html<br>https://docs.aws.amazon.com/storagegateway/latest/vgw/WhatIsStorageGateway.html<br>https://docs.aws.amazon.com/fsx/latest/WindowsGuide/what-is.html |
| storage.efs-vs-fsx-vs-ebs | 共有ファイルストレージの選定（EFS・FSx・EBS・S3） | 2026-12-01 | https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html<br>https://docs.aws.amazon.com/fsx/latest/WindowsGuide/what-is.html<br>https://docs.aws.amazon.com/fsx/latest/LustreGuide/what-is.html |
| systems-manager.parameter-store-tiers | Parameter Storeの標準パラメータとアドバンスドパラメータ | 2026-12-01 | https://docs.aws.amazon.com/systems-manager/latest/userguide/parameter-store-advanced-parameters.html<br>https://docs.aws.amazon.com/systems-manager/latest/userguide/parameter-store-policies.html |
| systems-manager.session-manager | Session Managerによるインスタンス接続 | 未確認 | https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html |
| transit-gateway.use-cases | Transit Gatewayの用途と制約 | 2026-12-02 | https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html<br>https://docs.aws.amazon.com/vpc/latest/tgw/tgw-vpc-attachments.html<br>https://docs.aws.amazon.com/prescriptive-guidance/latest/integrate-third-party-services/architecture-1.html |
| trusted-advisor.checks | Trusted Advisorのチェックの範囲 | 2026-12-01 | https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html<br>https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor-check-reference.html<br>https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html |
| trusted-advisor.cost-optimization-checks | Trusted Advisorのコスト最適化チェック | 未確認 | https://docs.aws.amazon.com/awssupport/latest/user/cost-optimization-checks.html<br>https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html |
| trusted-advisor.security-checks | Trusted Advisorのセキュリティチェック | 未確認 | https://docs.aws.amazon.com/awssupport/latest/user/security-checks.html<br>https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html |
| vpc.endpoint-policy | VPCエンドポイントポリシーの効果範囲 | 2026-12-01 | https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-access.html |
| vpc.flow-logs | VPCフローログの記録内容 | 2026-12-01 | https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs.html<br>https://docs.aws.amazon.com/vpc/latest/userguide/flow-log-records.html |
| vpc.gateway-endpoint-scope | ゲートウェイエンドポイントを利用できる範囲 | 2026-12-01 | https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html<br>https://docs.aws.amazon.com/AmazonS3/latest/userguide/privatelink-interface-endpoints.html |
| vpc.gateway-vs-interface-endpoint | ゲートウェイエンドポイントとインターフェースエンドポイント | 2026-12-01 | https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html<br>https://docs.aws.amazon.com/vpc/latest/privatelink/create-interface-endpoint.html<br>https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-pricing.html |
| vpc.nat-gateway-vs-nat-instance | NAT GatewayとNATインスタンス | 2026-12-01 | https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-comparison.html<br>https://docs.aws.amazon.com/vpc/latest/privatelink/what-is-privatelink.html |
| vpc.peering-vs-transit-gateway | VPCピアリングとTransit Gatewayの使い分け | 2026-12-01 | https://docs.aws.amazon.com/vpc/latest/peering/what-is-vpc-peering.html<br>https://docs.aws.amazon.com/vpc/latest/peering/vpc-peering-basics.html<br>https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html |
| vpc.route-table-longest-prefix | VPCルートテーブルの最長プレフィックス一致 | 2026-12-02 | https://docs.aws.amazon.com/vpc/latest/userguide/route-tables-priority.html<br>https://docs.aws.amazon.com/vpc/latest/peering/vpc-peering-routing.html<br>https://docs.aws.amazon.com/vpc/latest/tgw/tgw-vpc-attachments.html |
| vpc.security-group-references | セキュリティグループの参照 | 2026-12-01 | https://docs.aws.amazon.com/vpc/latest/userguide/security-group-rules.html<br>https://docs.aws.amazon.com/vpc/latest/userguide/nacl-rules.html |
| vpc.security-group-vs-nacl | セキュリティグループとネットワークACLの違い | 2026-12-01 | https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html<br>https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html |
| vpc.sharing | VPCの共有（AWS RAM） | 2026-12-01 | https://docs.aws.amazon.com/vpc/latest/userguide/vpc-sharing.html<br>https://docs.aws.amazon.com/vpc/latest/userguide/vpc-share-limitations.html<br>https://docs.aws.amazon.com/vpc/latest/userguide/vpc-share-billing.html |
| vpc.traffic-mirroring | VPCトラフィックミラーリング | 2026-12-02 | https://docs.aws.amazon.com/vpc/latest/mirroring/what-is-traffic-mirroring.html<br>https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs.html |
| waf.managed-rule-groups | WAFのAWSマネージドルールグループの選択 | 2026-12-01 | https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups-use-case.html<br>https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups-ip-rep.html<br>https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups-bot.html |
| waf.protected-resources | WAFが保護する対象 | 2026-12-01 | https://docs.aws.amazon.com/waf/latest/developerguide/what-is-aws-waf.html<br>https://docs.aws.amazon.com/network-firewall/latest/developerguide/what-is-aws-network-firewall.html |
| waf.rate-based-rules | WAFのレートベースルール | 2026-12-01 | https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-rate-based-high-level-settings.html<br>https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-rate-based-aggregation-options.html<br>https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-rate-based-request-limiting.html |
| controltower.landing-zone | AWS Control Towerのランディングゾーンとコントロール | 2026-12-16 | https://docs.aws.amazon.com/controltower/latest/userguide/what-is-control-tower.html<br>https://docs.aws.amazon.com/controltower/latest/userguide/how-controls-work.html<br>https://docs.aws.amazon.com/controltower/latest/userguide/how-control-tower-works.html |
| vpc.interface-endpoint-private-dns | インターフェイスエンドポイントのプライベートDNS | 2026-12-16 | https://docs.aws.amazon.com/vpc/latest/privatelink/privatelink-access-aws-services.html<br>https://docs.aws.amazon.com/vpc/latest/privatelink/create-interface-endpoint.html<br>https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html |
| direct-connect.vpn-backup | Direct ConnectのバックアップとしてのSite-to-Site VPN | 2026-12-16 | https://docs.aws.amazon.com/vpc/latest/userguide/route-tables-priority.html<br>https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html<br>https://docs.aws.amazon.com/vpn/latest/s2svpn/VPC_VPN.html<br>https://docs.aws.amazon.com/directconnect/latest/UserGuide/lags.html<br>https://aws.amazon.com/directconnect/faqs/ |
| elb.gateway-load-balancer | Gateway Load Balancerによる仮想アプライアンスの挿入 | 2026-12-16 | https://docs.aws.amazon.com/elasticloadbalancing/latest/gateway/introduction.html<br>https://docs.aws.amazon.com/network-firewall/latest/developerguide/what-is-aws-network-firewall.html |
| ec2.efa | Elastic Fabric Adapter（EFA） | 2026-12-16 | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/efa.html<br>https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/placement-strategies.html<br>https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/efa-start.html |
| cost.budgets-actions | AWS Budgetsの予算アクション | 2026-12-16 | https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-controls.html<br>https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-action-configure.html |
| cost.inter-region-data-transfer | リージョン間のデータ転送の費用 | 2026-12-16 | https://aws.amazon.com/s3/pricing/ |

## 5. サービス

| ID | 名称 | 確認日 | 根拠 |
|---|---|---|---|
| acm | AWS Certificate Manager (ACM) | 2026-12-01 | https://docs.aws.amazon.com/acm/latest/userguide/managed-renewal.html<br>https://docs.aws.amazon.com/acm/latest/userguide/acm-certificate.html |
| api-gateway | Amazon API Gateway | 2026-12-01 | https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html<br>https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-api-usage-plans.html |
| application-auto-scaling | Application Auto Scaling | 2026-12-01 | https://docs.aws.amazon.com/autoscaling/application/userguide/what-is-application-auto-scaling.html |
| athena | Amazon Athena | 2026-12-01 | https://docs.aws.amazon.com/athena/latest/ug/what-is.html |
| aurora | Amazon Aurora | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/CHAP_AuroraOverview.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.StorageReliability.html |
| backup | AWS Backup | 2026-12-01 | https://docs.aws.amazon.com/aws-backup/latest/devguide/whatisbackup.html |
| batch | AWS Batch | 2026-12-01 | https://docs.aws.amazon.com/batch/latest/userguide/what-is-batch.html |
| budgets | AWS Budgets | 2026-12-01 | https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html |
| cloudformation | AWS CloudFormation | 2026-12-01 | https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/what-is-cfnstacksets.html |
| cloudfront | Amazon CloudFront | 2026-12-01 | https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html<br>https://docs.aws.amazon.com/waf/latest/developerguide/ddos-advanced-summary-protected-resources.html |
| cloudhsm | AWS CloudHSM | 2026-12-01 | https://docs.aws.amazon.com/cloudhsm/latest/userguide/introduction.html |
| cloudtrail | AWS CloudTrail | 2026-12-01 | https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html |
| cloudwatch | Amazon CloudWatch | 2026-12-01 | https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html |
| cloudwatch-logs | Amazon CloudWatch Logs | 2026-12-01 | https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/WhatIsCloudWatchLogs.html<br>https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatch_Logs_Log_Classes.html |
| cognito | Amazon Cognito | 2026-12-01 | https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html |
| comprehend | Amazon Comprehend | 2026-12-01 | https://docs.aws.amazon.com/comprehend/latest/dg/what-is.html<br>https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html |
| compute-optimizer | AWS Compute Optimizer | 2026-12-02 | https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html |
| config | AWS Config | 2026-12-01 | https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html |
| cost-anomaly-detection | AWS Cost Anomaly Detection | 2026-12-01 | https://docs.aws.amazon.com/cost-management/latest/userguide/manage-ad.html |
| cost-explorer | AWS Cost Explorer | 2026-12-01 | https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html<br>https://docs.aws.amazon.com/cost-management/latest/userguide/ce-rightsizing.html |
| datasync | AWS DataSync | 2026-12-01 | https://docs.aws.amazon.com/datasync/latest/userguide/what-is-datasync.html<br>https://docs.aws.amazon.com/datasync/latest/userguide/task-scheduling.html |
| dax | Amazon DynamoDB Accelerator (DAX) | 2026-12-01 | https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.html |
| detective | Amazon Detective | 2026-12-01 | https://docs.aws.amazon.com/detective/latest/userguide/what-is-detective.html |
| direct-connect | AWS Direct Connect | 2026-12-02 | https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html |
| directory-service | AWS Directory Service | 2026-12-01 | https://docs.aws.amazon.com/directoryservice/latest/admin-guide/what_is.html |
| dlm | Amazon Data Lifecycle Manager | 2026-12-01 | https://docs.aws.amazon.com/ebs/latest/userguide/snapshot-lifecycle.html |
| dms | AWS Database Migration Service (AWS DMS) | 2026-12-01 | https://docs.aws.amazon.com/dms/latest/userguide/Welcome.html |
| documentdb | Amazon DocumentDB | 2026-12-01 | https://docs.aws.amazon.com/documentdb/latest/developerguide/what-is.html |
| dynamodb | Amazon DynamoDB | 2026-12-01 | https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html |
| ebs | Amazon EBS | 2026-12-01 | https://docs.aws.amazon.com/ebs/latest/userguide/what-is-ebs.html<br>https://docs.aws.amazon.com/ebs/latest/userguide/encryption-by-default.html |
| ec2 | Amazon EC2 | 2026-12-01 | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html |
| ec2-auto-scaling | Amazon EC2 Auto Scaling | 2026-12-01 | https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html<br>https://docs.aws.amazon.com/autoscaling/ec2/userguide/scale-your-group.html<br>https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html |
| ecs | Amazon Elastic Container Service (Amazon ECS) | 2026-12-01 | https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html |
| efs | Amazon EFS | 2026-12-01 | https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html |
| eks | Amazon Elastic Kubernetes Service (Amazon EKS) | 2026-12-01 | https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html |
| elasticache | Amazon ElastiCache | 2026-12-01 | https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html<br>https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Replication.html<br>https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Redis-Global-Datastore.html |
| elb | Elastic Load Balancing (ALB / NLB) | 2026-12-01 | https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html<br>https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-listeners.html<br>https://docs.aws.amazon.com/vpc/latest/privatelink/privatelink-share-your-services.html |
| emr | Amazon EMR | 2026-12-01 | https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-what-is-emr.html<br>https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-plan-instances-guidelines.html |
| eventbridge | Amazon EventBridge | 2026-12-01 | https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html |
| fargate | AWS Fargate | 2026-12-01 | https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html<br>https://docs.aws.amazon.com/eks/latest/userguide/fargate.html |
| firehose | Amazon Data Firehose | 2026-12-02 | https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html |
| firewall-manager | AWS Firewall Manager | 2026-12-01 | https://docs.aws.amazon.com/waf/latest/developerguide/fms-chapter.html |
| fsx | Amazon FSx | 2026-12-01 | https://aws.amazon.com/fsx/<br>https://docs.aws.amazon.com/fsx/latest/WindowsGuide/what-is.html |
| global-accelerator | AWS Global Accelerator | 2026-12-01 | https://docs.aws.amazon.com/global-accelerator/latest/dg/what-is-global-accelerator.html |
| glue | AWS Glue | 2026-12-01 | https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html |
| guardduty | Amazon GuardDuty | 2026-12-01 | https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html |
| iam | AWS Identity and Access Management (IAM) | 2026-12-01 | https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html |
| iam-access-analyzer | IAM Access Analyzer | 2026-12-01 | https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html<br>https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html |
| iam-identity-center | AWS IAM Identity Center | 2026-12-01 | https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html |
| iam-roles-anywhere | IAM Roles Anywhere | 2026-12-01 | https://docs.aws.amazon.com/rolesanywhere/latest/userguide/introduction.html |
| inspector | Amazon Inspector | 2026-12-01 | https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html |
| kinesis | Amazon Kinesis Data Streams | 2026-12-01 | https://docs.aws.amazon.com/streams/latest/dev/introduction.html<br>https://docs.aws.amazon.com/streams/latest/dev/key-concepts.html |
| kms | AWS Key Management Service (KMS) | 2026-12-01 | https://docs.aws.amazon.com/kms/latest/developerguide/overview.html<br>https://docs.aws.amazon.com/kms/latest/developerguide/rotate-keys.html<br>https://docs.aws.amazon.com/kms/latest/developerguide/logging-using-cloudtrail.html |
| lambda | AWS Lambda | 2026-12-01 | https://docs.aws.amazon.com/lambda/latest/dg/welcome.html |
| macie | Amazon Macie | 2026-12-01 | https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html |
| neptune | Amazon Neptune | 2026-12-01 | https://docs.aws.amazon.com/neptune/latest/userguide/intro.html |
| network-firewall | AWS Network Firewall | 2026-12-01 | https://docs.aws.amazon.com/network-firewall/latest/developerguide/what-is-aws-network-firewall.html |
| opensearch | Amazon OpenSearch Service | 2026-12-01 | https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html |
| organizations | AWS Organizations | 2026-12-01 | https://docs.aws.amazon.com/organizations/latest/userguide/orgs_introduction.html |
| private-ca | AWS Private Certificate Authority | 2026-12-01 | https://docs.aws.amazon.com/privateca/latest/userguide/PcaWelcome.html |
| privatelink | AWS PrivateLink | 2026-12-01 | https://docs.aws.amazon.com/vpc/latest/privatelink/what-is-privatelink.html<br>https://docs.aws.amazon.com/vpc/latest/privatelink/privatelink-share-your-services.html |
| quicksight | Amazon QuickSight | 2026-12-01 | https://docs.aws.amazon.com/quicksight/latest/user/welcome.html |
| ram | AWS Resource Access Manager (RAM) | 2026-12-02 | https://docs.aws.amazon.com/ram/latest/userguide/what-is.html<br>https://docs.aws.amazon.com/ram/latest/userguide/shareable.html |
| rds | Amazon RDS | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-secrets-manager.html<br>https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Overview.Encryption.html |
| rds-proxy | Amazon RDS Proxy | 2026-12-01 | https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html |
| redshift | Amazon Redshift | 2026-12-01 | https://docs.aws.amazon.com/redshift/latest/mgmt/welcome.html<br>https://docs.aws.amazon.com/redshift/latest/dg/c_high_level_system_architecture.html<br>https://docs.aws.amazon.com/redshift/latest/dg/c_columnar_storage_disk_mem_mgmnt.html |
| route53 | Amazon Route 53 | 2026-12-01 | https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/Welcome.html |
| s3 | Amazon S3 | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html |
| s3-storage-lens | Amazon S3 Storage Lens | 2026-12-01 | https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage_lens.html |
| sagemaker | Amazon SageMaker AI | 2026-12-01 | https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html |
| savings-plans | Savings Plans | 2026-12-01 | https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html |
| secrets-manager | AWS Secrets Manager | 2026-12-01 | https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html |
| security-hub | AWS Security Hub CSPM | 2026-12-02 | https://docs.aws.amazon.com/securityhub/latest/userguide/what-is-securityhub.html |
| service-quotas | Service Quotas | 2026-12-02 | https://docs.aws.amazon.com/servicequotas/latest/userguide/intro.html |
| shield | AWS Shield | 2026-12-01 | https://docs.aws.amazon.com/waf/latest/developerguide/shield-chapter.html |
| site-to-site-vpn | AWS Site-to-Site VPN | 2026-12-01 | https://docs.aws.amazon.com/vpn/latest/s2svpn/VPC_VPN.html |
| snowball | AWS Snowball Edge | 2026-12-01 | https://docs.aws.amazon.com/snowball/latest/developer-guide/whatisedge.html |
| sns | Amazon SNS | 2026-12-01 | https://docs.aws.amazon.com/sns/latest/dg/welcome.html |
| sqs | Amazon SQS | 2026-12-01 | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html |
| step-functions | AWS Step Functions | 2026-12-01 | https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html |
| storage-gateway | AWS Storage Gateway | 2026-12-01 | https://docs.aws.amazon.com/storagegateway/latest/userguide/WhatIsStorageGateway.html |
| sts | AWS Security Token Service (STS) | 2026-12-01 | https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html<br>https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp.html |
| systems-manager | AWS Systems Manager | 2026-12-01 | https://docs.aws.amazon.com/systems-manager/latest/userguide/what-is-systems-manager.html<br>https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html |
| transit-gateway | AWS Transit Gateway | 2026-12-01 | https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html |
| trusted-advisor | AWS Trusted Advisor | 2026-12-02 | https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html |
| vpc | Amazon VPC | 2026-12-01 | https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html |
| vpc-endpoint | VPCエンドポイント | 2026-12-01 | https://docs.aws.amazon.com/vpc/latest/privatelink/concepts.html<br>https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html |
| waf | AWS WAF | 2026-12-01 | https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html<br>https://docs.aws.amazon.com/waf/latest/developerguide/what-is-aws-waf.html |
| xray | AWS X-Ray | 2026-12-01 | https://docs.aws.amazon.com/xray/latest/devguide/aws-xray.html |
| control-tower | AWS Control Tower | 2026-12-16 | https://docs.aws.amazon.com/controltower/latest/userguide/what-is-control-tower.html |

## 6. 未検証教材の一覧（公式資料で確認できなかったもの：概念 18件、サービス 0件）

| 種別 | ID | 名称 | 理由 |
|---|---|---|---|
| 概念 | analytics.service-selection | 分析・検索サービスの選定 | Athena（S3へのアドホックSQL、サーバーレスで実行したクエリ分のみ課金）、Redshift（大規模データの分析向けデータウェアハウス）、EMR（Hadoop/Spark）、OpenSearch（ログ分析・検索、Dashboards、SNSアラート）は確認できた。比較の「Athenaは1秒未満の全文検索に向かない」「Redshiftはミリ秒応答のアプリ用途に向かない」は公式ページで明示を確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: AthenaのS3 SQL、Redshiftの列指向・MPP、OpenSearchのログ分析を確認した。EMRの記述、Athena/Redshiftの否定的な性能比較、OpenSearchのアラートを含む全主張の裏付けは揃っていない。 |
| 概念 | config.rules-remediation | Configルールによる検出と自動修復 | Systems Manager Automationドキュメントによる修復（手動・自動）とEventBridgeでのコンプライアンス変更通知は確認できた。比較の「Trusted Advisorには自動修復の仕組みがない」はTrusted Advisorのページで明示を確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: ConfigのSSM Automationによる修復を確認した。EventBridgeによる通知および設定変更トリガーの具体的根拠、Trusted Advisorの自動修復不存在、Athenaの即時性の否定を全ては確認できていない。 |
| 概念 | direct-connect.vs-vpn | Direct ConnectとSite-to-Site VPNの使い分け | インターネットを経由しない専用接続で一貫した性能、VPNは数分で構成できインターネットの変動を受けること、Transit GatewayのVPN ECMPは確認できた。「導入に数週間以上かかることがある」は確認したAWS公式ページ（ユーザーガイド・FAQ）に記載がなく確認できない。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: Direct Connectの接続経路とVPNのIPsec接続は確認した。具体的な導入期間、VPNの性能変動、ECMPによる帯域集約については今回の取得箇所では裏付けが揃っていない。 |
| 概念 | dynamodb.ttl | DynamoDBのTTL（有効期限） | summaryとdecisionPointsは裏付けあり（書き込みスループットを消費せず削除、通常は期限後数日以内、Scan/Queryではフィルターで除外を推奨）。比較の「ElastiCacheのキーの有効期限は即時に効く」はAWS公式ページで確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: TTLの通常数日以内の削除と期限切れデータのフィルターを確認。グローバルテーブルではレプリカ側でTTL削除に料金が発生する。ElastiCacheとの即時性・永続性の比較は直接根拠が未取得。 |
| 概念 | ebs.default-encryption | EBSのデフォルト暗号化 | リージョン単位の設定、新規ボリュームとスナップショットのコピーの暗号化、既存リソースに影響しないこと、デフォルトキーにカスタマーマネージドキーを指定できることは確認できた。「RDSには影響しない」とConfig・IAM（ec2:Encrypted）の比較は公式ページで確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: 既存EBSへの非適用、リージョン単位、カスタマーマネージドキー選択を確認した。RDSへの非適用およびConfig/IAMの比較を直接裏付ける根拠が不足。 |
| 概念 | ecs.launch-types | ECSのFargateとEC2起動タイプ | Fargateのサーバー・クラスター管理不要とCPU・メモリ指定、EC2では利用者がインスタンスの選択・設定・保守を行うこと、GPU等はEC2を使うことは確認できた。比較のEKSの「アドオン管理」が必要という点は公式ページで直接確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: ECS/Fargateの公式ページが取得できなかった。EKSのアドオン管理機能は確認したが、起動タイプの全主張とGPUの条件は未確認。 |
| 概念 | elasticache.sorted-set-leaderboard | Redis OSS/Valkeyのソート済みセットによるランキング | ソート済みセットで要素がスコア順に保たれ、ZREVRANGEBYSCOREで上位一覧、ZREVRANKで個人の順位を取得できることは確認できた。一方「対数時間で処理」と、DynamoDBとの比較（個人の順位を求める仕組みがない）はAWS公式ページで確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: ElastiCacheの関連公式ページが取得できなかった。Sorted Setの計算量、応答時間、DynamoDBとの否定的な比較は未確認。 取得を試みたURL: https://docs.aws.amazon.com/elasticache/latest/dg/WhatIs.html 、 https://docs.aws.amazon.com/elasticache/latest/dg/RedisUseCases.html 。 |
| 概念 | elb.alb-vs-nlb | ALBとNLBの使い分け | 「ALBは固定IPを持たない」が直接の記述でない。ALBはレイヤー7でパス・ホスト等によるルーティングとWAF連携、NLBはレイヤー4でTCP/UDP/TLS等を扱い数百万リクエスト/秒、AZごとの静的IPとサブネットごとのElastic IP割り当てを確認。ALB側の説明に固定IPの記載はない。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: ALBのL7とNLBの固定IPを確認した。ALBに固定IPがないという否定、WAF連携、NLBの対応プロトコルなど全記述の直接根拠は揃っていない。 |
| 概念 | elb.load-balancer-types | ALB・NLB・GWLBの使い分け | ALB（L7、パス・ホスト振り分け、gRPC）、NLB（L4、TCP/UDP/TLS、サブネットごとのElastic IP）、GWLB（仮想アプライアンスを透過的に挟む）、Global Acceleratorの固定エニーキャストIPは確認できた。比較の「背後のALBがUDPを扱えるようになるわけではない」は否定の主張で直接確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: ALBの内容ベースルーティング、NLBの固定IP、GWLBの仮想アプライアンスを確認した。Global AcceleratorのUDPとの比較および全プロトコルの直接根拠は未確認。 |
| 概念 | iam.temporary-credentials | 一時的な認証情報と長期的な認証情報 | 一時的な認証情報が短期で期限切れになること、EC2インスタンスプロファイルの認証情報が定期的にローテーションされることは確認できた。「アクセスキーはローテーションしても長期的な認証情報のまま」と、比較の「Secrets Managerはアクセスキーを一時的な認証情報に変えるものではない」は推論・否定の主張で、直接確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: STSの一時的な認証情報は期限付きであることを確認した。IAMユーザーの長期キーのローテーションとSecrets Managerとの比較の直接根拠が不足している。 |
| 概念 | lambda.failure-handling | Lambdaの失敗時の扱い（呼び出し方式ごと） | 非同期呼び出しの失敗時の送信先/DLQ、Kinesis等のイベントソースマッピング側の失敗時の送信先、SQSはキュー側にDLQを設定することは確認できた。「いずれの場合も関数の非同期DLQは使われない」はSQS以外（Kinesis・DynamoDB Streams）について直接の記載を確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: 非同期呼び出しの送信先とイベントソースマッピングの区別を確認。Kinesis、DynamoDB Streams、SQSごとの失敗設定について各ページの直接根拠が揃っていない。 |
| 概念 | redshift.olap-vs-oltp | データウェアハウス（OLAP）とトランザクション処理（OLTP） | Auroraのリーダーに分離する案の限界が推論。RedshiftがMPPと列指向ストレージで大量データの複雑なクエリ（結合・集計）を高速に実行すること、行指向ストレージがOLTPに最適であることを確認。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: Redshiftのデータウェアハウス用途を確認した。RDS/Aurora/DynamoDBとの性能差の一般化は直接裏付けられない。 |
| 概念 | s3.replication-rtc | S3レプリケーションとS3 RTC | SRR/CRR、両バケットのバージョニング必須、既存オブジェクトはBatch Replication、RTCの数秒/99.9%を15分以内、メトリクスとOperationMissedThreshold、SLAのサービスクレジットは確認できた。「SLAは個々のオブジェクトの保証ではない」と比較の「DataSyncは保存ごとに複製する仕組みではない」は推論・否定の主張で直接確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: 新規・既存オブジェクトの複製方式とRTCメトリクスを確認。バージョニング必須、SLAの数値と補償、DataSyncとの比較の全主張を裏付ける引用が揃わない。 |
| 概念 | s3.storage-lens | S3 Storage Lensによる使用状況の可視化 | 比較を個別に確認していない。組織全体の使用状況とアクティビティを集約してダッシュボードに表示し、コスト最適化とデータ保護の推奨事項を示すこと、高度なメトリクスは追加料金であることを確認。比較は一般的な位置づけで、個別には確認していない。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: 組織全体の使用状況の可視化と推奨事項を確認した。高度なメトリクス料金、Cost ExplorerやTrusted Advisorとの否定比較の根拠不足。 |
| 概念 | stepfunctions.orchestration-vs-choreography | オーケストレーションとイベント駆動（コレオグラフィ）の使い分け | Step Functionsの順序制御・Choice分岐・Retry/Catch・実行履歴と、EventBridgeによる疎結合な接続は確認できた。比較の「キューや関数の連鎖では分岐や追跡を独自実装することになる」は推論で、直接確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: オーケストレーションとイベント駆動の役割は確認。Retry/Catch、分岐と実行履歴、SQS構成では独自実装が必須という比較は未確認。 |
| 概念 | systems-manager.session-manager | Session Managerによるインスタンス接続 | EC2 Instance Connectがコマンドを記録しない点が推論。インバウンドポートの開放・踏み台・SSHキーが不要で、IAMポリシーでアクセスを制御し、セッションのログをS3やCloudWatch Logsに送れること、Session ManagerのAPI呼び出しがCloudTrailに記録されることを確認。EC2 Instance Connectはポート22のインバウンドSSHを許可する必要がある。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: インバウンド不要とログの出力先を確認した。IAM制御、CloudTrail、EC2 Instance Connectとの比較（特にコマンド記録の否定）は根拠が揃わない。SSH/ポート転送のセッションログには制約がある点にも注意。 |
| 概念 | trusted-advisor.cost-optimization-checks | Trusted Advisorのコスト最適化チェック | 誤りを確認した: チェック名は「Amazon EC2 Reserved Instance optimization」で「RIの使用率」ではない。全チェックの対象プランは現在Business Support+・Enterprise Support・Unified Operations（Business Supportは2027年1月1日終了予定）。週次通知メール、削減見込み額、Compute Optimizerのライトサイジングは確認できたが、比較の「Configは使用率の判定はしない」は否定の主張で直接確認できなかったため unverified とした。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: チェック名と現行サポートプランを確認。削減見込み額、週次メール、Configの使用率評価の否定は未確認。GovCloudでは旧プランが残る旨の例外もある。 |
| 概念 | trusted-advisor.security-checks | Trusted Advisorのセキュリティチェック | Access Analyzerとの比較の一部が直接の記述でない。Trusted Advisorはベストプラクティスに基づいて環境を点検し、セキュリティの隙などを推奨事項として示す。Access Analyzerはリソースポリシーを論理推論で分析して外部共有を特定し、ポリシーの追加・変更時は約30分以内に再分析する。「組織外への共有を網羅的に分析しない」と直接書いた記述はないが、両者の役割の違いは裏付けられる。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: Trusted AdvisorにIAM Access Analyzer External Accessチェックがあることを確認した。外部共有分析を一律に行わないとの断定は避けるべき。Access Analyzerの自動再評価条件について直接引用が不足。 ／ 作成者の確認 2026-12-02: Trusted Advisorの「IAM Access Analyzer External Access」チェックは、外部アクセスのアナライザーがアカウントで有効かどうかを判定するもの（共有そのものの分析ではない）と公式ページで確認。要約の「網羅的・継続的に分析するものではない」と矛盾しない。比較の「Access Analyzerはポリシー変更時に自動で再評価する」は未確認のまま |

## 7. 既存問題の課題

学習データの作成中に見つかった問題本文・解説の課題は [QUESTION_ISSUES.md](QUESTION_ISSUES.md) に記録している（正解が変わるものはない）。
