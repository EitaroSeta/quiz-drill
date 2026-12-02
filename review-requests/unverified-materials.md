# 依頼: AWS学習教材の公式ドキュメントでの照合（未検証 19件）

作成日: 2026-12-02　／　対象: AWS Certified Solutions Architect - Associate（SAA-C03）向けの非公式の学習ドリル「AWS SAA-C03 学習ドリル」

## 背景

この学習ドリルは、問題ごとに「関連する概念」と「サービス」の短い教材を表示します。教材はAIが作成し、別のAIエージェントがAWS公式ドキュメントと照合しました。その照合で**記述の一部を公式ページで直接確認できなかった**教材が、下の19件（概念 19件、サービス 0件）です。各教材の `previousNote` に、前回確認できなかった理由があります。

あなたには、前回とは独立した立場で、これらを公式ドキュメントと照合してもらいます。目的は「確認済みを増やすこと」ではなく、**正しく判定すること**です。

## 判定の基準（厳格に）

- 照合の対象: `summary`、`decisionPoints`、`comparisons[].point`、`examPoints` に含まれる**事実の主張**（数値・上限・名称・対応範囲・提供状況・「〜できない」などの否定）。「〜か」のような問いかけは対象外。
- **verified**: すべての事実の主張を、AWS公式ページの記述で**直接**裏付けられた。
- **corrected**: 誤り・古い記述・裏付けられない部分を直し、**直した後の記述**がすべて公式ページで直接裏付けられた。
- **unverified**: ページを取得できない、または記述の一部を直接確認できなかった。誤りと分かったが正しい内容を確認できない場合もこれにして、`note` に誤りの内容を書く。
- 次のものは裏付けとして**認めない**: あなたの記憶・一般知識、推論（「〜なので〜と考えられる」）、ページに書かれていないことからの否定（「記載がないので対応していない」）、ブログ・サードパーティのサイト、AWS re:Post。
- 根拠に使えるURLは https の `docs.aws.amazon.com` と `aws.amazon.com`（サブドメインを含む）だけです。
- **Webページを実際に取得できない環境の場合は、すべて unverified とし、note に「ページを取得できない環境」と書いてください。** 記憶から verified にしないでください。

## 書き換えるときの注意

- 文体は「〜する。」調（です・ます調にしない）、summary は1〜2文。元の長さと粒度を保つ。
- 試験で問われる判断に必要な内容に絞る。確認できない部分は**削って**確認できる範囲の記述にしてもよい（その場合 corrected）。
- 料金・上限値・名称など変わりやすい事実は、確認した時点の値を書く。
- `usedIn` は参考情報（その教材を使う問題のID）。問題本文は渡していません。

## 結果の書式

結果は **JSONファイル1つ**（ファイル名: `unverified-materials.result.json`）で返してください。**19件すべて**について1件ずつ書きます（省略しない）。

```json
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
```

- verified と corrected には、**事実の主張ごとに** `evidence` の引用を付けてください（引用は受け取り側で原文と照合します）。
- IDは変えないでください。`comparisons` の `serviceId` も元のIDのまま。
- JSONとして正しいこと（コメント・末尾のカンマなし）。

## 対象の教材

```json
{
  "concepts": {
    "analytics.service-selection": {
      "name": "分析・検索サービスの選定",
      "summary": "S3上のアドホックなSQLはAthena、大規模な構造化データの集計はRedshift、Spark/Hadoopの柔軟な処理はEMR、ログの全文検索と可視化はOpenSearch Serviceというように、用途と利用頻度で選ぶ。",
      "decisionPoints": [
        "利用頻度は低いか（従量課金）、常時か（プロビジョニング）",
        "SQLによる集計か、フリーテキストの全文検索か",
        "応答に求められる速さと鮮度"
      ],
      "comparisons": [
        {
          "serviceId": "athena",
          "serviceName": "Amazon Athena",
          "point": "毎回S3をスキャンするため、1秒未満の全文検索やアラートには向かない"
        },
        {
          "serviceId": "redshift",
          "serviceName": "Amazon Redshift",
          "point": "構造化データの集計向けで、フリーテキストの高速検索やミリ秒応答のアプリ用途には向かない"
        },
        {
          "serviceId": "opensearch",
          "serviceName": "Amazon OpenSearch Service",
          "point": "インデックスによる全文検索とダッシュボード・アラートを備える"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/athena/latest/ug/what-is.html",
        "https://docs.aws.amazon.com/redshift/latest/dg/c_redshift_system_overview.html",
        "https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html"
      ],
      "previousNote": "Athena（S3へのアドホックSQL、サーバーレスで実行したクエリ分のみ課金）、Redshift（大規模データの分析向けデータウェアハウス）、EMR（Hadoop/Spark）、OpenSearch（ログ分析・検索、Dashboards、SNSアラート）は確認できた。比較の「Athenaは1秒未満の全文検索に向かない」「Redshiftはミリ秒応答のアプリ用途に向かない」は公式ページで明示を確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: AthenaのS3 SQL、Redshiftの列指向・MPP、OpenSearchのログ分析を確認した。EMRの記述、Athena/Redshiftの否定的な性能比較、OpenSearchのアラートを含む全主張の裏付けは揃っていない。",
      "usedIn": {
        "primaryIn": [],
        "wrongOptionIn": [
          "Q091",
          "Q102",
          "Q105"
        ]
      }
    },
    "config.rules-remediation": {
      "name": "Configルールによる検出と自動修復",
      "summary": "Configルールは設定変更をトリガーにリソースを評価し、非準拠をEventBridgeで通知できる。修復アクションにSystems Manager Automationドキュメントを指定すると自動修復できる。",
      "decisionPoints": [
        "設定変更から短時間での検知・通知・自動修復はConfigルール＋修復アクション",
        "発見的統制なので、変更自体を防ぐものではない"
      ],
      "comparisons": [
        {
          "serviceId": "trusted-advisor",
          "serviceName": "AWS Trusted Advisor",
          "point": "Trusted Advisorは定期的なチェックで自動修復の仕組みはない"
        },
        {
          "serviceId": "athena",
          "serviceName": "Amazon Athena",
          "point": "ログのバッチ分析は即時性がない"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/config/latest/developerguide/remediation.html",
        "https://docs.aws.amazon.com/athena/latest/ug/what-is.html"
      ],
      "previousNote": "Systems Manager Automationドキュメントによる修復（手動・自動）とEventBridgeでのコンプライアンス変更通知は確認できた。比較の「Trusted Advisorには自動修復の仕組みがない」はTrusted Advisorのページで明示を確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: ConfigのSSM Automationによる修復を確認した。EventBridgeによる通知および設定変更トリガーの具体的根拠、Trusted Advisorの自動修復不存在、Athenaの即時性の否定を全ては確認できていない。",
      "usedIn": {
        "primaryIn": [
          "Q010"
        ],
        "wrongOptionIn": []
      }
    },
    "cost.rightsizing-recommendation-tools": {
      "name": "ライトサイジングの推奨事項を得るツール",
      "summary": "Compute Optimizerは利用状況のメトリクスを分析し、EC2、Auto Scalingグループ、EBS、Lambdaなどの最適な設定と削減見込み額を示す。Cost Explorerのライトサイジングの推奨事項はEC2インスタンスが対象。",
      "decisionPoints": [
        "EBSやLambdaも含めた推奨事項が必要ならCompute Optimizer",
        "組織の管理アカウントで有効にすると全メンバーアカウントの推奨事項を確認できる"
      ],
      "comparisons": [
        {
          "serviceId": "trusted-advisor",
          "serviceName": "AWS Trusted Advisor",
          "point": "Trusted Advisorは使用率の低いリソースを検出するが、最適なタイプやサイズは示さない"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/cost-management/latest/userguide/ce-rightsizing.html",
        "https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html"
      ],
      "previousNote": "Compute OptimizerがEC2・Auto Scalingグループ・EBS・Lambdaなどを対象とすること、組織の管理アカウントでオプトインすると複数アカウントを確認できること、Cost ExplorerのライトサイジングがEC2対象であることは確認。比較の「Trusted Advisorは最適なタイプやサイズを示さない」は確認できなかった（なおCost Explorerのページは現在Cost Optimization Hubの利用を推奨している）。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: Compute OptimizerとCost Explorerの役割は確認したが、削減見込み額、全メンバーの範囲、Trusted Advisorが具体的なサイズを示さないという主張の直接根拠を揃えられない。Trusted AdvisorにもEC2コスト最適化推奨チェックがあるため、否定の断定は見直すべき。",
      "usedIn": {
        "primaryIn": [
          "Q120"
        ],
        "wrongOptionIn": []
      }
    },
    "direct-connect.vs-vpn": {
      "name": "Direct ConnectとSite-to-Site VPNの使い分け",
      "summary": "Direct Connectはインターネットを経由しない専用接続で、帯域幅とレイテンシーが安定する。導入に数週間以上かかることがある。Site-to-Site VPNはすぐに構築できるが、インターネットを経由するため性能が変動する。",
      "decisionPoints": [
        "一貫したネットワーク性能が必要か",
        "導入までの期間を待てるか",
        "長期間・大量の継続的な転送か"
      ],
      "comparisons": [
        {
          "serviceId": "transit-gateway",
          "serviceName": "AWS Transit Gateway",
          "point": "Transit GatewayのECMPでVPNの帯域幅は集約できるが、インターネット経由の変動は解消しない"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/vpn/latest/s2svpn/VPC_VPN.html",
        "https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html"
      ],
      "previousNote": "インターネットを経由しない専用接続で一貫した性能、VPNは数分で構成できインターネットの変動を受けること、Transit GatewayのVPN ECMPは確認できた。「導入に数週間以上かかることがある」は確認したAWS公式ページ（ユーザーガイド・FAQ）に記載がなく確認できない。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: Direct Connectの接続経路とVPNのIPsec接続は確認した。具体的な導入期間、VPNの性能変動、ECMPによる帯域集約については今回の取得箇所では裏付けが揃っていない。",
      "usedIn": {
        "primaryIn": [
          "Q085"
        ],
        "wrongOptionIn": []
      }
    },
    "dynamodb.ttl": {
      "name": "DynamoDBのTTL（有効期限）",
      "summary": "項目に有効期限の属性を設定すると、期限切れの項目を追加費用なしで自動削除する。削除は期限を過ぎてから一定時間内に行われ即時ではないため、アプリケーション側でも期限を確認する。",
      "decisionPoints": [
        "セッションなど期限付きデータの自動削除に使う",
        "厳密な期限切れ判定はアプリケーションで行う"
      ],
      "comparisons": [
        {
          "serviceId": "elasticache",
          "serviceName": "Amazon ElastiCache",
          "point": "ElastiCacheのキーの有効期限は即時に効くが、データの永続性はDynamoDBに劣る"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html"
      ],
      "previousNote": "summaryとdecisionPointsは裏付けあり（書き込みスループットを消費せず削除、通常は期限後数日以内、Scan/Queryではフィルターで除外を推奨）。比較の「ElastiCacheのキーの有効期限は即時に効く」はAWS公式ページで確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: TTLの通常数日以内の削除と期限切れデータのフィルターを確認。グローバルテーブルではレプリカ側でTTL削除に料金が発生する。ElastiCacheとの即時性・永続性の比較は直接根拠が未取得。",
      "usedIn": {
        "primaryIn": [
          "Q050"
        ],
        "wrongOptionIn": []
      }
    },
    "ebs.default-encryption": {
      "name": "EBSのデフォルト暗号化",
      "summary": "アカウントのリージョンごとの設定で、有効にするとそのリージョンで新しく作成されるEBSボリュームとスナップショットのコピーが自動的に暗号化される。デフォルトのキーにカスタマーマネージドキーを指定できる。",
      "decisionPoints": [
        "既存のテンプレートや手順を変えずに暗号化を確実にするならデフォルト暗号化",
        "リージョンごとの設定のため、利用する全リージョンで有効にする",
        "既存の暗号化されていないボリュームは暗号化されない。RDSには影響しない"
      ],
      "comparisons": [
        {
          "serviceId": "config",
          "serviceName": "AWS Config",
          "point": "Configルールは作成後の検出で、作成を防いだり暗号化したりしない"
        },
        {
          "serviceId": "iam",
          "serviceName": "AWS Identity and Access Management (IAM)",
          "point": "ec2:Encrypted条件での拒否は既存手順を失敗させるため、手順の変更が必要になる"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/ebs/latest/userguide/encryption-by-default.html"
      ],
      "previousNote": "リージョン単位の設定、新規ボリュームとスナップショットのコピーの暗号化、既存リソースに影響しないこと、デフォルトキーにカスタマーマネージドキーを指定できることは確認できた。「RDSには影響しない」とConfig・IAM（ec2:Encrypted）の比較は公式ページで確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: 既存EBSへの非適用、リージョン単位、カスタマーマネージドキー選択を確認した。RDSへの非適用およびConfig/IAMの比較を直接裏付ける根拠が不足。",
      "usedIn": {
        "primaryIn": [
          "Q041"
        ],
        "wrongOptionIn": [
          "Q039"
        ]
      }
    },
    "ecs.launch-types": {
      "name": "ECSのFargateとEC2起動タイプ",
      "summary": "Fargateではサーバーやクラスター容量を管理せず、タスク定義ごとにCPUとメモリを指定してコンテナを実行できる。EC2起動タイプではインスタンスのAMI更新やパッチ適用が利用者の責任として残る。",
      "decisionPoints": [
        "インスタンスのパッチ適用や容量管理を避けたいならFargate",
        "GPUや特定のインスタンス設定が必要ならEC2起動タイプ"
      ],
      "comparisons": [
        {
          "serviceId": "eks",
          "serviceName": "Amazon Elastic Kubernetes Service (Amazon EKS)",
          "point": "EKSはKubernetesの知識と運用（バージョンアップ、アドオン管理）が必要"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/eks/latest/userguide/eks-add-ons.html"
      ],
      "previousNote": "Fargateのサーバー・クラスター管理不要とCPU・メモリ指定、EC2では利用者がインスタンスの選択・設定・保守を行うこと、GPU等はEC2を使うことは確認できた。比較のEKSの「アドオン管理」が必要という点は公式ページで直接確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: ECS/Fargateの公式ページが取得できなかった。EKSのアドオン管理機能は確認したが、起動タイプの全主張とGPUの条件は未確認。",
      "usedIn": {
        "primaryIn": [
          "Q053"
        ],
        "wrongOptionIn": []
      }
    },
    "elasticache.sorted-set-leaderboard": {
      "name": "Redis OSS/Valkeyのソート済みセットによるランキング",
      "summary": "ソート済みセット（Sorted Set）は要素をスコア順に保つデータ構造で、上位N件の取得や特定メンバーの順位の取得を対数時間で処理できる。インメモリのため高頻度の更新とミリ秒単位の順位取得を両立できる。",
      "decisionPoints": [
        "上位だけでなく個人の順位をリアルタイムに求める必要があるか",
        "高頻度の更新とミリ秒単位の応答が必要か"
      ],
      "comparisons": [
        {
          "serviceId": "dynamodb",
          "serviceName": "Amazon DynamoDB",
          "point": "インデックスで上位は取得できるが、全体の中の個人の順位を求める仕組みはない"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/elasticache-use-cases.html"
      ],
      "previousNote": "ソート済みセットで要素がスコア順に保たれ、ZREVRANGEBYSCOREで上位一覧、ZREVRANKで個人の順位を取得できることは確認できた。一方「対数時間で処理」と、DynamoDBとの比較（個人の順位を求める仕組みがない）はAWS公式ページで確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: ElastiCacheの関連公式ページが取得できなかった。Sorted Setの計算量、応答時間、DynamoDBとの否定的な比較は未確認。 取得を試みたURL: https://docs.aws.amazon.com/elasticache/latest/dg/WhatIs.html 、 https://docs.aws.amazon.com/elasticache/latest/dg/RedisUseCases.html 。",
      "usedIn": {
        "primaryIn": [
          "Q105"
        ],
        "wrongOptionIn": []
      }
    },
    "elb.alb-vs-nlb": {
      "name": "ALBとNLBの使い分け",
      "summary": "ALBはレイヤー7でHTTP/HTTPSを扱い、パスやホストによるルーティングができる。NLBはレイヤー4でTCP/UDP/TLSを扱い、高スループット・低レイテンシで、AZごとにElastic IPアドレスを割り当てて固定IPを提供できる。",
      "decisionPoints": [
        "固定IP、独自プロトコルのTCP、低レイテンシが必要ならNLB",
        "HTTPの内容に基づくルーティングやWAF連携が必要ならALB"
      ],
      "comparisons": [
        {
          "serviceId": "elb",
          "serviceName": "Elastic Load Balancing (ALB / NLB)",
          "point": "ALBは固定IPアドレスを提供しない"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html",
        "https://docs.aws.amazon.com/elasticloadbalancing/latest/network/introduction.html"
      ],
      "previousNote": "「ALBは固定IPを持たない」が直接の記述でない。ALBはレイヤー7でパス・ホスト等によるルーティングとWAF連携、NLBはレイヤー4でTCP/UDP/TLS等を扱い数百万リクエスト/秒、AZごとの静的IPとサブネットごとのElastic IP割り当てを確認。ALB側の説明に固定IPの記載はない。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: ALBのL7とNLBの固定IPを確認した。ALBに固定IPがないという否定、WAF連携、NLBの対応プロトコルなど全記述の直接根拠は揃っていない。",
      "usedIn": {
        "primaryIn": [
          "Q031"
        ],
        "wrongOptionIn": []
      }
    },
    "elb.load-balancer-types": {
      "name": "ALB・NLB・GWLBの使い分け",
      "summary": "ALBはレイヤー7（HTTP/HTTPS/gRPC）でパスやホストによる振り分けができる。NLBはレイヤー4（TCP/UDP/TLS）で動作し、AZごとにElastic IPを割り当てて固定IPを提供できる。GWLBはファイアウォールなどの仮想アプライアンスにトラフィックを透過的に通すためのもの。",
      "decisionPoints": [
        "UDPや独自プロトコルならNLB、URLパスなどHTTPの内容で振り分けるならALB",
        "固定IP（Elastic IP）が必要ならNLB",
        "サードパーティ製の仮想アプライアンスを挟むならGWLB"
      ],
      "comparisons": [
        {
          "serviceId": "global-accelerator",
          "serviceName": "AWS Global Accelerator",
          "point": "Global Acceleratorも固定のエニーキャストIPを提供するが、背後のALBがUDPを扱えるようになるわけではない"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html",
        "https://docs.aws.amazon.com/elasticloadbalancing/latest/network/introduction.html",
        "https://docs.aws.amazon.com/elasticloadbalancing/latest/gateway/introduction.html"
      ],
      "previousNote": "ALB（L7、パス・ホスト振り分け、gRPC）、NLB（L4、TCP/UDP/TLS、サブネットごとのElastic IP）、GWLB（仮想アプライアンスを透過的に挟む）、Global Acceleratorの固定エニーキャストIPは確認できた。比較の「背後のALBがUDPを扱えるようになるわけではない」は否定の主張で直接確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: ALBの内容ベースルーティング、NLBの固定IP、GWLBの仮想アプライアンスを確認した。Global AcceleratorのUDPとの比較および全プロトコルの直接根拠は未確認。",
      "usedIn": {
        "primaryIn": [
          "Q045"
        ],
        "wrongOptionIn": []
      }
    },
    "iam.temporary-credentials": {
      "name": "一時的な認証情報と長期的な認証情報",
      "summary": "IAMロールの一時的な認証情報は有効期限があり自動で更新される。アクセスキーはローテーションしても長期的な認証情報のまま。",
      "decisionPoints": [
        "「長期的な認証情報を置かない」要件をローテーションで満たしたと誤解していないか"
      ],
      "comparisons": [
        {
          "serviceId": "secrets-manager",
          "serviceName": "AWS Secrets Manager",
          "point": "シークレットの保管とローテーションの仕組みで、アクセスキーを一時的な認証情報に変えるものではない。"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp.html"
      ],
      "previousNote": "一時的な認証情報が短期で期限切れになること、EC2インスタンスプロファイルの認証情報が定期的にローテーションされることは確認できた。「アクセスキーはローテーションしても長期的な認証情報のまま」と、比較の「Secrets Managerはアクセスキーを一時的な認証情報に変えるものではない」は推論・否定の主張で、直接確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: STSの一時的な認証情報は期限付きであることを確認した。IAMユーザーの長期キーのローテーションとSecrets Managerとの比較の直接根拠が不足している。",
      "usedIn": {
        "primaryIn": [],
        "wrongOptionIn": [
          "Q001",
          "Q019",
          "Q020",
          "Q038"
        ]
      }
    },
    "lambda.failure-handling": {
      "name": "Lambdaの失敗時の扱い（呼び出し方式ごと）",
      "summary": "非同期呼び出しでは失敗時の送信先や関数のデッドレターキューを使う。イベントソースマッピングでは、Kinesis・DynamoDB Streamsなどはマッピング側の失敗時の送信先を使い、SQSはキュー側のリドライブポリシーによるデッドレターキューで隔離する。いずれの場合も、関数の非同期呼び出しのデッドレターキューは使われない。",
      "decisionPoints": [
        "その関数はどの方式で呼び出されているか"
      ],
      "comparisons": [],
      "sources": [
        "https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-retain-records.html",
        "https://docs.aws.amazon.com/lambda/latest/dg/invocation-eventsourcemapping.html"
      ],
      "previousNote": "非同期呼び出しの失敗時の送信先/DLQ、Kinesis等のイベントソースマッピング側の失敗時の送信先、SQSはキュー側にDLQを設定することは確認できた。「いずれの場合も関数の非同期DLQは使われない」はSQS以外（Kinesis・DynamoDB Streams）について直接の記載を確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: 非同期呼び出しの送信先とイベントソースマッピングの区別を確認。Kinesis、DynamoDB Streams、SQSごとの失敗設定について各ページの直接根拠が揃っていない。",
      "usedIn": {
        "primaryIn": [
          "Q063",
          "Q073"
        ],
        "wrongOptionIn": [
          "Q078"
        ]
      }
    },
    "redshift.olap-vs-oltp": {
      "name": "データウェアハウス（OLAP）とトランザクション処理（OLTP）",
      "summary": "Redshiftは列指向ストレージと超並列処理（MPP）で大量データの結合・集計を高速に実行するデータウェアハウス。RDSやAuroraは行指向のトランザクション処理向け、DynamoDBはキーによるアクセスに特化している。",
      "decisionPoints": [
        "大量の履歴データに対する複雑な結合・集計か",
        "SQLとBIツールを使い続けたいか"
      ],
      "comparisons": [
        {
          "serviceId": "aurora",
          "serviceName": "Amazon Aurora",
          "point": "リーダーインスタンスで負荷を分離しても、大規模な分析の性能はデータウェアハウスに及ばない"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/redshift/latest/dg/c_redshift_system_overview.html"
      ],
      "previousNote": "Auroraのリーダーに分離する案の限界が推論。RedshiftがMPPと列指向ストレージで大量データの複雑なクエリ（結合・集計）を高速に実行すること、行指向ストレージがOLTPに最適であることを確認。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: Redshiftのデータウェアハウス用途を確認した。RDS/Aurora/DynamoDBとの性能差の一般化は直接裏付けられない。",
      "usedIn": {
        "primaryIn": [
          "Q090"
        ],
        "wrongOptionIn": []
      }
    },
    "s3.replication-rtc": {
      "name": "S3レプリケーションとS3 RTC",
      "summary": "S3レプリケーションには同一リージョン（SRR）とクロスリージョン（CRR）があり、どちらも両バケットのバージョニングが必要で、ルール設定後に保存されたオブジェクトが対象になる（既存オブジェクトはS3バッチレプリケーション）。S3 RTCを有効にすると、ほとんどのオブジェクトを数秒で、99.9%を15分以内に複製するとされ、SLAでは月間の割合が下回った場合にサービスクレジットが提供される。レプリケーションメトリクスと、15分を超えた場合のイベント通知（OperationMissedThresholdなど）が使える。",
      "decisionPoints": [
        "リージョン障害への備えならクロスリージョンレプリケーション。同一リージョンレプリケーションはリージョン内の複製で、リージョン障害の対策にならない",
        "複製の速さに目標や監視が必要ならS3 RTCを有効にする",
        "SLAは個々のオブジェクトの複製時間の保証ではなく補償の約束である点"
      ],
      "comparisons": [
        {
          "serviceId": "datasync",
          "serviceName": "AWS DataSync",
          "point": "スケジュールに沿ったデータ転送のサービスで、オブジェクトの保存ごとに複製する仕組みではない。"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html",
        "https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-time-control.html"
      ],
      "previousNote": "SRR/CRR、両バケットのバージョニング必須、既存オブジェクトはBatch Replication、RTCの数秒/99.9%を15分以内、メトリクスとOperationMissedThreshold、SLAのサービスクレジットは確認できた。「SLAは個々のオブジェクトの保証ではない」と比較の「DataSyncは保存ごとに複製する仕組みではない」は推論・否定の主張で直接確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: 新規・既存オブジェクトの複製方式とRTCメトリクスを確認。バージョニング必須、SLAの数値と補償、DataSyncとの比較の全主張を裏付ける引用が揃わない。",
      "usedIn": {
        "primaryIn": [
          "Q054",
          "Q055"
        ],
        "wrongOptionIn": [
          "Q066",
          "Q081",
          "Q089"
        ]
      }
    },
    "s3.storage-lens": {
      "name": "S3 Storage Lensによる使用状況の可視化",
      "summary": "Organizationsと統合して全アカウント・全リージョンのS3の使用状況とアクティビティを1つのダッシュボードに集約し、コスト最適化やデータ保護の推奨事項を示す機能。高度なメトリクスは有料。",
      "decisionPoints": [
        "組織全体のバケットのデータ量・ストレージクラスの分布・古いバージョンなどをまとめて把握したいか",
        "追加の分析基盤を構築せずに推奨事項まで得たいか",
        "可視化だけでなく自動の対処が必要な場合はライフサイクルルールなどを組み合わせる"
      ],
      "comparisons": [
        {
          "serviceId": "cost-explorer",
          "serviceName": "AWS Cost Explorer",
          "point": "Cost Explorerは費用の内訳を示すが、バケットごとのデータの状態は分からない"
        },
        {
          "serviceId": "trusted-advisor",
          "serviceName": "AWS Trusted Advisor",
          "point": "Trusted AdvisorのS3チェックは一部の観点に限られる"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage_lens.html"
      ],
      "previousNote": "比較を個別に確認していない。組織全体の使用状況とアクティビティを集約してダッシュボードに表示し、コスト最適化とデータ保護の推奨事項を示すこと、高度なメトリクスは追加料金であることを確認。比較は一般的な位置づけで、個別には確認していない。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: 組織全体の使用状況の可視化と推奨事項を確認した。高度なメトリクス料金、Cost ExplorerやTrusted Advisorとの否定比較の根拠不足。",
      "usedIn": {
        "primaryIn": [
          "Q137"
        ],
        "wrongOptionIn": [
          "Q134"
        ]
      }
    },
    "stepfunctions.orchestration-vs-choreography": {
      "name": "オーケストレーションとイベント駆動（コレオグラフィ）の使い分け",
      "summary": "Step Functionsは事前に定義した手順を中央で制御するオーケストレーションで、再試行・分岐・状態の追跡に向く。EventBridgeなどのイベントルーティングは発行側と受信側を疎結合にするコレオグラフィに向く。",
      "decisionPoints": [
        "順序・分岐・待機・進行状況の追跡が必要な業務フローならStep Functions",
        "発行側が受信側を意識せずにイベントを配りたいならEventBridge"
      ],
      "comparisons": [
        {
          "serviceId": "sqs",
          "serviceName": "Amazon SQS",
          "point": "キューや関数の連鎖で業務フローを組むと、分岐や追跡を独自に実装することになる"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html",
        "https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html"
      ],
      "previousNote": "Step Functionsの順序制御・Choice分岐・Retry/Catch・実行履歴と、EventBridgeによる疎結合な接続は確認できた。比較の「キューや関数の連鎖では分岐や追跡を独自実装することになる」は推論で、直接確認できなかった。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: オーケストレーションとイベント駆動の役割は確認。Retry/Catch、分岐と実行履歴、SQS構成では独自実装が必須という比較は未確認。",
      "usedIn": {
        "primaryIn": [],
        "wrongOptionIn": [
          "Q058",
          "Q059"
        ]
      }
    },
    "systems-manager.session-manager": {
      "name": "Session Managerによるインスタンス接続",
      "summary": "SSMエージェントがアウトバウンドで接続するため、インバウンドポートの開放やSSHキーが不要。接続はIAMで制御し、セッションの操作内容をS3やCloudWatch Logsに記録できる。",
      "decisionPoints": [
        "SSHキー廃止・インバウンドポート閉鎖・コマンドの監査記録が求められたらSession Manager",
        "セッションの開始・終了はCloudTrailに記録される"
      ],
      "comparisons": [
        {
          "serviceId": "ec2",
          "serviceName": "Amazon EC2",
          "point": "EC2 Instance Connectや踏み台はポート22の開放が必要で、コマンドを記録しない"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html"
      ],
      "previousNote": "EC2 Instance Connectがコマンドを記録しない点が推論。インバウンドポートの開放・踏み台・SSHキーが不要で、IAMポリシーでアクセスを制御し、セッションのログをS3やCloudWatch Logsに送れること、Session ManagerのAPI呼び出しがCloudTrailに記録されることを確認。EC2 Instance Connectはポート22のインバウンドSSHを許可する必要がある。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: インバウンド不要とログの出力先を確認した。IAM制御、CloudTrail、EC2 Instance Connectとの比較（特にコマンド記録の否定）は根拠が揃わない。SSH/ポート転送のセッションログには制約がある点にも注意。",
      "usedIn": {
        "primaryIn": [
          "Q032"
        ],
        "wrongOptionIn": []
      }
    },
    "trusted-advisor.cost-optimization-checks": {
      "name": "Trusted Advisorのコスト最適化チェック",
      "summary": "使用率の低いEC2インスタンス、関連付けられていないElastic IPアドレス、使用率の低いEBSボリューム、リザーブドインスタンスの最適化（Amazon EC2 Reserved Instance optimization）などを検出し、削減見込み額を示すチェック。",
      "decisionPoints": [
        "未使用・低使用のリソースを開発なしで洗い出したい場合に使う",
        "すべてのチェックを使うにはBusiness Support+以上のサポートプランが必要（旧Business Supportは2027年1月1日に終了予定）",
        "週次の通知メールを設定できる"
      ],
      "comparisons": [
        {
          "serviceId": "compute-optimizer",
          "serviceName": "AWS Compute Optimizer",
          "point": "最適なタイプやサイズの推奨事項はCompute Optimizer"
        },
        {
          "serviceId": "config",
          "serviceName": "AWS Config",
          "point": "Configは設定のルール準拠を評価するもので、使用率の判定はしない"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/awssupport/latest/user/cost-optimization-checks.html",
        "https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html"
      ],
      "previousNote": "誤りを確認した: チェック名は「Amazon EC2 Reserved Instance optimization」で「RIの使用率」ではない。全チェックの対象プランは現在Business Support+・Enterprise Support・Unified Operations（Business Supportは2027年1月1日終了予定）。週次通知メール、削減見込み額、Compute Optimizerのライトサイジングは確認できたが、比較の「Configは使用率の判定はしない」は否定の主張で直接確認できなかったため unverified とした。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: チェック名と現行サポートプランを確認。削減見込み額、週次メール、Configの使用率評価の否定は未確認。GovCloudでは旧プランが残る旨の例外もある。",
      "usedIn": {
        "primaryIn": [
          "Q121"
        ],
        "wrongOptionIn": [
          "Q120"
        ]
      }
    },
    "trusted-advisor.security-checks": {
      "name": "Trusted Advisorのセキュリティチェック",
      "summary": "ベストプラクティスに基づき、一部のリソースの公開状態やセキュリティ設定を確認するチェック。組織外アカウントへの共有を網羅的・継続的に分析するものではない。",
      "decisionPoints": [
        "ベストプラクティスとの差分の把握に使う",
        "リソースポリシーの外部アクセスを網羅的に分析するならAccess Analyzer"
      ],
      "comparisons": [
        {
          "serviceId": "iam-access-analyzer",
          "serviceName": "IAM Access Analyzer",
          "point": "Access Analyzerはポリシー変更時に自動で再評価する"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/awssupport/latest/user/security-checks.html",
        "https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html"
      ],
      "previousNote": "Access Analyzerとの比較の一部が直接の記述でない。Trusted Advisorはベストプラクティスに基づいて環境を点検し、セキュリティの隙などを推奨事項として示す。Access Analyzerはリソースポリシーを論理推論で分析して外部共有を特定し、ポリシーの追加・変更時は約30分以内に再分析する。「組織外への共有を網羅的に分析しない」と直接書いた記述はないが、両者の役割の違いは裏付けられる。 ／ 別モデル（GPT-6.2）の照合 2026-12-02: Trusted AdvisorにIAM Access Analyzer External Accessチェックがあることを確認した。外部共有分析を一律に行わないとの断定は避けるべき。Access Analyzerの自動再評価条件について直接引用が不足。",
      "usedIn": {
        "primaryIn": [],
        "wrongOptionIn": [
          "Q030"
        ]
      }
    }
  },
  "services": {}
}
```
