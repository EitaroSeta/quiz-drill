# 依頼: AWS学習教材の公式ドキュメントでの照合（未検証 44件）

作成日: 2026-12-02　／　対象: AWS Certified Solutions Architect - Associate（SAA-C03）向けの非公式の学習ドリル「AWS SAA-C03 学習ドリル」

## 背景

この学習ドリルは、問題ごとに「関連する概念」と「サービス」の短い教材を表示します。教材はAIが作成し、別のAIエージェントがAWS公式ドキュメントと照合しました。その照合で**記述の一部を公式ページで直接確認できなかった**教材が、下の44件（概念 37件、サービス 7件）です。各教材の `previousNote` に、前回確認できなかった理由があります。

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

結果は **JSONファイル1つ**（ファイル名: `unverified-materials.result.json`）で返してください。**44件すべて**について1件ずつ書きます（省略しない）。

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
        "https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html",
        "https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-what-is-emr.html"
      ],
      "previousNote": "Athena（S3へのアドホックSQL、サーバーレスで実行したクエリ分のみ課金）、Redshift（大規模データの分析向けデータウェアハウス）、EMR（Hadoop/Spark）、OpenSearch（ログ分析・検索、Dashboards、SNSアラート）は確認できた。比較の「Athenaは1秒未満の全文検索に向かない」「Redshiftはミリ秒応答のアプリ用途に向かない」は公式ページで明示を確認できなかった。",
      "usedIn": {
        "primaryIn": [],
        "wrongOptionIn": [
          "Q091",
          "Q102",
          "Q105"
        ]
      }
    },
    "autoscaling.lifecycle-hooks": {
      "name": "Auto Scalingのライフサイクルフック",
      "summary": "起動時のライフサイクルフックでは新しいインスタンスがPending:Waitで待機し、ターゲットグループにはまだ登録されない。初期化完了後にCONTINUEを送るとInServiceに移行して登録される。",
      "decisionPoints": [
        "初期化完了まで確実にトラフィックを送りたくないなら起動時のライフサイクルフック",
        "ウォームプールを使う場合は、インスタンスがプールに入る前（Warmed:Pending:Wait）にもフックで待機させ、初期化を済ませてから停止・待機させられる",
        "ヘルスチェックを変更できない場合でも使える"
      ],
      "comparisons": [
        {
          "serviceId": "elb",
          "serviceName": "Elastic Load Balancing (ALB / NLB)",
          "point": "ターゲットグループへの登録・解除をAuto Scalingの外で行うと不整合が生じる"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/autoscaling/ec2/userguide/lifecycle-hooks-overview.html",
        "https://docs.aws.amazon.com/autoscaling/ec2/userguide/lifecycle-hooks.html"
      ],
      "previousNote": "ELBとの比較と判断のポイントをページで確認できていない。元の記述は「CONTINUEでInServiceに移行して登録」としていたが、公式では登録はInServiceになる前に行われる。元のELB比較（外部登録で不整合）とヘルスチェックの判断ポイントはページで確認できなかったため、ページの記述（登録タイミングの制御、ウォームプールでの使用）に置き換えた。",
      "usedIn": {
        "primaryIn": [
          "Q065",
          "Q074"
        ],
        "wrongOptionIn": []
      }
    },
    "backup.cross-account-copy": {
      "name": "AWS Backupのクロスアカウントコピー",
      "summary": "AWS Backupでは、Organizations配下の別アカウントのボールトへ復旧ポイントをコピーできる。本番アカウントが侵害されても、別アカウントのバックアップから復元できる。",
      "decisionPoints": [
        "本番アカウントの侵害に備える必要があるか",
        "長期保管するバックアップを別アカウントに置く監査要件があるか"
      ],
      "comparisons": [
        {
          "serviceId": "iam",
          "serviceName": "AWS Identity and Access Management (IAM)",
          "point": "同じアカウント内のIAMポリシーによる削除の拒否は、管理者権限を奪われると変更されてしまう"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/aws-backup/latest/devguide/create-cross-account-backup.html"
      ],
      "previousNote": "IAMとの比較が推論。同じOrganizations内の別アカウントのボールトへ、運用上またはセキュリティ上の理由でバックアップをコピーでき、元のバックアップを失ってもコピー先から復元できる。IAMとの比較は一般的な推論で、ページに直接の記述はない。",
      "usedIn": {
        "primaryIn": [
          "Q075",
          "Q079"
        ],
        "wrongOptionIn": []
      }
    },
    "cloudfront.signed-urls-vs-cookies": {
      "name": "CloudFrontの署名付きURLと署名付きCookie",
      "summary": "署名付きURLは個別のファイルへのアクセス制限に向く。署名付きCookieは1つのCookieで複数のファイルへのアクセスを許可でき、URLを変更せずに済む。",
      "decisionPoints": [
        "HLSのセグメント群や多数のファイルを会員限定にし、URLを変えたくないなら署名付きCookie",
        "個別ファイルの配布や、Cookieを使えないクライアントには署名付きURL",
        "Refererヘッダーは偽装できるため認証の代わりにならない"
      ],
      "comparisons": [
        {
          "serviceId": "s3",
          "serviceName": "Amazon S3",
          "point": "S3の署名付きURLはS3から直接配信するため、CloudFrontのキャッシュを使えない"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-choosing-signed-urls-cookies.html"
      ],
      "previousNote": "summaryと判断ポイント1・2（HLSなど複数ファイル・URLを変えたくない場合はCookie、個別ファイル・Cookie非対応クライアントは署名付きURL）は確認できた。一方、「Refererヘッダーは偽装できる」と「S3の署名付きURLはCloudFrontのキャッシュを使えない」は取得したページで確認できなかった。",
      "usedIn": {
        "primaryIn": [
          "Q037"
        ],
        "wrongOptionIn": []
      }
    },
    "cloudwatch-logs.retention": {
      "name": "CloudWatch Logsの保持期間と長期保管",
      "summary": "ロググループの保持期間は既定で「失効しない」のため、ログが無期限に蓄積して保管料金が増え続ける。すぐに検索する期間だけ保持し、長期保管分はS3へエクスポートやData Firehoseで配信して安価なストレージクラスに移す。",
      "decisionPoints": [
        "すぐに検索できる必要がある期間はどれだけか",
        "長期保管分の取り出しにかかる時間をどこまで許容できるか",
        "保持期間を短くする前に既存のログを退避する必要があるか"
      ],
      "comparisons": [
        {
          "serviceId": "s3",
          "serviceName": "Amazon S3",
          "point": "CloudWatch Logsでの長期保存は、S3 Glacier Deep Archiveでの保管より保管料金がはるかに高い"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Working-with-log-groups-and-streams.html",
        "https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/S3Export.html",
        "https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Subscriptions.html"
      ],
      "previousNote": "既定で無期限保存（Never Expire）、S3へのエクスポート、サブスクリプションでのData Firehose配信は確認できた。比較の「Glacier Deep Archiveより保管料金がはるかに高い」は料金ページで Deep Archive の単価を取得できず裏付けられなかった。",
      "usedIn": {
        "primaryIn": [
          "Q140"
        ],
        "wrongOptionIn": []
      }
    },
    "cognito.identity-pool-policy-variables": {
      "name": "IDプールのロールとポリシー変数による利用者ごとの制限",
      "summary": "IDプールの認証済みロールのポリシーで${cognito-identity.amazonaws.com:sub}などのポリシー変数を使い、1つのロールで各利用者を自分専用のプレフィックスなどに制限する。",
      "decisionPoints": [
        "バックエンドなしでアプリからS3を直接操作し、利用者ごとに範囲を分けたいときに使う",
        "長期的なキーをアプリに埋め込まずに済む"
      ],
      "comparisons": [
        {
          "serviceId": "s3",
          "serviceName": "Amazon S3",
          "point": "S3の署名付きURLは発行するバックエンドが必要"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/cognito/latest/developerguide/iam-roles.html",
        "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp.html",
        "https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html"
      ],
      "previousNote": "IDプールのロールで${cognito-identity.amazonaws.com:sub}を使いS3プレフィックスを利用者ごとに制限する公式例と、一時的な認証情報で長期キー配布が不要なことは確認できた。比較の「署名付きURLは発行するバックエンドが必要」は推論で、公式ページで直接確認できなかった（作成に有効な認証情報が必要とだけ記載）。",
      "usedIn": {
        "primaryIn": [
          "Q038"
        ],
        "wrongOptionIn": []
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
        "https://docs.aws.amazon.com/config/latest/developerguide/monitor-config-with-cloudwatchevents.html",
        "https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html"
      ],
      "previousNote": "Systems Manager Automationドキュメントによる修復（手動・自動）とEventBridgeでのコンプライアンス変更通知は確認できた。比較の「Trusted Advisorには自動修復の仕組みがない」はTrusted Advisorのページで明示を確認できなかった。",
      "usedIn": {
        "primaryIn": [
          "Q010"
        ],
        "wrongOptionIn": []
      }
    },
    "cost-explorer.granularity-and-grouping": {
      "name": "Cost Explorerの粒度・グループ化・予測",
      "summary": "Cost Explorerでは月単位・日単位などの粒度を選び、アカウントやサービスなどのディメンションでグループ化・フィルターして費用を分析し、今後の費用を予測できる。",
      "decisionPoints": [
        "費用が増え始めた日を特定するには日単位の粒度",
        "コンソールのグループ化は1つのディメンションのため、グループ化とフィルターを組み合わせる",
        "管理アカウントから組織全体の費用を分析できる"
      ],
      "comparisons": [],
      "sources": [
        "https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html",
        "https://docs.aws.amazon.com/cost-management/latest/userguide/ce-modify.html",
        "https://docs.aws.amazon.com/cost-management/latest/userguide/ce-filtering.html"
      ],
      "previousNote": "日次/月次（オプトインで時間単位）の粒度、Group by、Linked account等でのフィルター、最大18か月の予測は確認できた。判断ポイントの「コンソールのグループ化は1つのディメンション」は公式ページで明示を確認できなかった。",
      "usedIn": {
        "primaryIn": [
          "Q122"
        ],
        "wrongOptionIn": []
      }
    },
    "cost.anomaly-detection": {
      "name": "AWS Cost Anomaly Detectionによるコスト異常検知",
      "summary": "機械学習で過去の利用傾向を学習し、通常のパターンから外れたコスト増加を自動で検知する機能。固定の閾値が不要で、根本原因の候補（サービス・アカウント・リージョンなど）とともにメールやSNSで通知できる。",
      "decisionPoints": [
        "利用額が変動し、固定の閾値を決めにくいか",
        "どのサービス・アカウントで増えたかの情報も必要か",
        "自作の仕組みではなく最小限の設定と運用負荷で実現したいか"
      ],
      "comparisons": [
        {
          "serviceId": "budgets",
          "serviceName": "AWS Budgets",
          "point": "Budgetsは予算額という固定の閾値との比較で通知する"
        },
        {
          "serviceId": "cloudwatch",
          "serviceName": "Amazon CloudWatch",
          "point": "請求アラームも固定の閾値で、原因のサービスは示さない"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/cost-management/latest/userguide/manage-ad.html",
        "https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html",
        "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/monitor_estimated_charges_with_cloudwatch.html"
      ],
      "previousNote": "機械学習による検知、根本原因（サービス・アカウント・リージョン・使用タイプ）、メール/SNS通知、Budgetsの予算額通知、請求アラームの閾値発報は確認できた。「請求アラームは原因のサービスを示さない」は否定の主張で、公式ページで直接確認できなかった。",
      "usedIn": {
        "primaryIn": [
          "Q139"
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
        "https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html",
        "https://docs.aws.amazon.com/cost-management/latest/userguide/ce-rightsizing.html"
      ],
      "previousNote": "Compute OptimizerがEC2・Auto Scalingグループ・EBS・Lambdaなどを対象とすること、組織の管理アカウントでオプトインすると複数アカウントを確認できること、Cost ExplorerのライトサイジングがEC2対象であることは確認。比較の「Trusted Advisorは最適なタイプやサイズを示さない」は確認できなかった（なおCost Explorerのページは現在Cost Optimization Hubの利用を推奨している）。",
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
        "https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html",
        "https://aws.amazon.com/directconnect/faqs/",
        "https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html"
      ],
      "previousNote": "インターネットを経由しない専用接続で一貫した性能、VPNは数分で構成できインターネットの変動を受けること、Transit GatewayのVPN ECMPは確認できた。「導入に数週間以上かかることがある」は確認したAWS公式ページ（ユーザーガイド・FAQ）に記載がなく確認できない。",
      "usedIn": {
        "primaryIn": [
          "Q085"
        ],
        "wrongOptionIn": []
      }
    },
    "dms.ongoing-replication": {
      "name": "DMSによる継続的なレプリケーション",
      "summary": "AWS DMSは移行元の変更を継続的に移行先へ複製（CDC）できるが、論理レプリケーションの運用が必要で遅延は保証されず、障害時の切り替えも自前で設計する必要がある。",
      "decisionPoints": [
        "移行や異種データベース間の複製に使う",
        "リージョン間の読み取りや災害対策にはデータベース組み込みの機能を優先する"
      ],
      "comparisons": [
        {
          "serviceId": "aurora",
          "serviceName": "Amazon Aurora",
          "point": "Auroraグローバルデータベースは低遅延の複製とマネージドな切り替えを提供する"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/dms/latest/userguide/Welcome.html",
        "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html"
      ],
      "previousNote": "DMSが継続的な変更の複製と異種エンジン間の移行に対応すること、Auroraグローバルデータベースが通常1秒未満の遅延で複製し、マネージドなスイッチオーバー/フェイルオーバーを提供することは確認。summaryの「論理レプリケーションの運用が必要で遅延は保証されず、切り替えも自前で設計」はページで確認できなかった。",
      "usedIn": {
        "primaryIn": [],
        "wrongOptionIn": [
          "Q048"
        ]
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
      "previousNote": "summaryとdecisionPointsは裏付けあり（書き込みスループットを消費せず削除、通常は期限後数日以内、Scan/Queryではフィルターで除外を推奨）。比較の「ElastiCacheのキーの有効期限は即時に効く」はAWS公式ページで確認できなかった。",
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
      "previousNote": "リージョン単位の設定、新規ボリュームとスナップショットのコピーの暗号化、既存リソースに影響しないこと、デフォルトキーにカスタマーマネージドキーを指定できることは確認できた。「RDSには影響しない」とConfig・IAM（ec2:Encrypted）の比較は公式ページで確認できなかった。",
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
        "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html",
        "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/launch_types.html",
        "https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html"
      ],
      "previousNote": "Fargateのサーバー・クラスター管理不要とCPU・メモリ指定、EC2では利用者がインスタンスの選択・設定・保守を行うこと、GPU等はEC2を使うことは確認できた。比較のEKSの「アドオン管理」が必要という点は公式ページで直接確認できなかった。",
      "usedIn": {
        "primaryIn": [
          "Q053"
        ],
        "wrongOptionIn": []
      }
    },
    "ecs.service-auto-scaling": {
      "name": "ECSサービスのAuto Scaling",
      "summary": "ECSサービスはCPU使用率などのメトリクスでタスク数を増減できるが、メトリクスの反応とタスクの起動に時間がかかるため、数分間の急増の直後には処理能力が不足しやすい。",
      "decisionPoints": [
        "急増の直後から処理する必要があるか",
        "待機用のタスクの費用を許容できるか"
      ],
      "comparisons": [
        {
          "serviceId": "lambda",
          "serviceName": "AWS Lambda",
          "point": "Lambdaはリクエストに応じてすぐにスケールし、リクエストがない時間の費用はほとんどかからない"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/service-auto-scaling.html",
        "https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html"
      ],
      "previousNote": "CPUなどのCloudWatchメトリクスでタスク数を増減できること、メトリクスが1分間隔で送られることは確認できた。しかし「数分間の急増の直後には処理能力が不足しやすい」という結論や、Lambdaの「リクエストがない時間の費用はほとんどかからない」はページで直接確認できなかった。",
      "usedIn": {
        "primaryIn": [],
        "wrongOptionIn": [
          "Q080"
        ]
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
      "previousNote": "ソート済みセットで要素がスコア順に保たれ、ZREVRANGEBYSCOREで上位一覧、ZREVRANKで個人の順位を取得できることは確認できた。一方「対数時間で処理」と、DynamoDBとの比較（個人の順位を求める仕組みがない）はAWS公式ページで確認できなかった。",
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
      "previousNote": "「ALBは固定IPを持たない」が直接の記述でない。ALBはレイヤー7でパス・ホスト等によるルーティングとWAF連携、NLBはレイヤー4でTCP/UDP/TLS等を扱い数百万リクエスト/秒、AZごとの静的IPとサブネットごとのElastic IP割り当てを確認。ALB側の説明に固定IPの記載はない。",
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
        "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-target-groups.html",
        "https://docs.aws.amazon.com/elasticloadbalancing/latest/network/introduction.html",
        "https://docs.aws.amazon.com/elasticloadbalancing/latest/gateway/introduction.html"
      ],
      "previousNote": "ALB（L7、パス・ホスト振り分け、gRPC）、NLB（L4、TCP/UDP/TLS、サブネットごとのElastic IP）、GWLB（仮想アプライアンスを透過的に挟む）、Global Acceleratorの固定エニーキャストIPは確認できた。比較の「背後のALBがUDPを扱えるようになるわけではない」は否定の主張で直接確認できなかった。",
      "usedIn": {
        "primaryIn": [
          "Q045"
        ],
        "wrongOptionIn": []
      }
    },
    "elb.weighted-target-groups": {
      "name": "ALBの加重ターゲットグループ",
      "summary": "ALBのリスナールールの転送アクションで複数のターゲットグループに重みを付けて振り分ける。重みの変更はALBで即座に反映され、DNSのキャッシュの影響を受けない。",
      "decisionPoints": [
        "ブルー/グリーンやカナリアで割合を段階的に変え、即座に切り戻したいならALBの加重ターゲットグループ",
        "DNSでの切り替えはTTLの間キャッシュされるため即時には反映されない"
      ],
      "comparisons": [
        {
          "serviceId": "route53",
          "serviceName": "Amazon Route 53",
          "point": "Route 53の加重ルーティングも割合で振り分けられるが、DNSキャッシュのため切り戻しが遅れる"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/rule-action-types.html",
        "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-weighted.html"
      ],
      "previousNote": "転送アクションで複数ターゲットグループに0〜999の重みを付けて振り分けることは確認。一方「重みの変更が即座に反映される」「DNSのTTLの間キャッシュされ切り戻しが遅れる」は確認したページに記載がなく裏付けられない。",
      "usedIn": {
        "primaryIn": [
          "Q068"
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
        "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp.html",
        "https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html",
        "https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html"
      ],
      "previousNote": "一時的な認証情報が短期で期限切れになること、EC2インスタンスプロファイルの認証情報が定期的にローテーションされることは確認できた。「アクセスキーはローテーションしても長期的な認証情報のまま」と、比較の「Secrets Managerはアクセスキーを一時的な認証情報に変えるものではない」は推論・否定の主張で、直接確認できなかった。",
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
        "https://docs.aws.amazon.com/lambda/latest/dg/kinesis-on-failure-destination.html"
      ],
      "previousNote": "非同期呼び出しの失敗時の送信先/DLQ、Kinesis等のイベントソースマッピング側の失敗時の送信先、SQSはキュー側にDLQを設定することは確認できた。「いずれの場合も関数の非同期DLQは使われない」はSQS以外（Kinesis・DynamoDB Streams）について直接の記載を確認できなかった。",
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
    "macie.discovery-methods": {
      "name": "Macieの自動化された機密データ検出と検出ジョブ",
      "summary": "自動化された機密データ検出はバケットから代表的なオブジェクトを抽出して継続的に検査し、費用を抑えてバケットごとの機密性を把握する。機密データ検出ジョブは指定範囲のオブジェクトを網羅的に検査する。",
      "decisionPoints": [
        "全件検査が不要で費用を抑えたいなら自動化された機密データ検出",
        "特定範囲の網羅的な検査が必要なら検出ジョブ"
      ],
      "comparisons": [
        {
          "serviceId": "comprehend",
          "serviceName": "Amazon Comprehend",
          "point": "Comprehendで検出する場合は処理を自作する必要がある"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/macie/latest/user/discovery-asdd.html",
        "https://docs.aws.amazon.com/macie/latest/user/discovery-jobs.html"
      ],
      "previousNote": "自動化された機密データ検出がサンプリングで代表的なオブジェクトを継続的に分析すること、検出ジョブが指定範囲を分析することは確認できた。「費用を抑えて」と、比較の「Comprehendでは処理を自作する必要がある」は公式ページで確認できなかった。",
      "usedIn": {
        "primaryIn": [
          "Q013"
        ],
        "wrongOptionIn": []
      }
    },
    "privatelink.endpoint-services": {
      "name": "VPCエンドポイントサービス（PrivateLink）による提供",
      "summary": "NLBなどの背後のサービスをエンドポイントサービスとして公開し、利用者は自分のVPCにインターフェースエンドポイントを作成して接続する。CIDRの重複は問題にならず、許可するプリンシパルと承認の要求で接続を制御する。",
      "decisionPoints": [
        "多数の顧客VPCにプライベートにサービスを提供するならPrivateLink",
        "許可するプリンシパルで作成できるアカウントを限定し、承認の要求の有無で手作業を調整する"
      ],
      "comparisons": [
        {
          "serviceId": "transit-gateway",
          "serviceName": "AWS Transit Gateway",
          "point": "Transit Gatewayはルーティングで接続するためCIDRの重複に対応できない"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/vpc/latest/privatelink/create-endpoint-service.html",
        "https://docs.aws.amazon.com/vpc/latest/privatelink/concepts.html",
        "https://docs.aws.amazon.com/vpc/latest/tgw/tgw-vpc-attachments.html"
      ],
      "previousNote": "NLB（またはGWLB）背後のエンドポイントサービス、利用者のインターフェースエンドポイント、許可するプリンシパルと承認の要求、Transit GatewayがCIDR重複のVPC間ルーティングに対応しないことは確認できた。「PrivateLinkではCIDRの重複は問題にならない」は公式ページで明示を確認できなかった。",
      "usedIn": {
        "primaryIn": [
          "Q021"
        ],
        "wrongOptionIn": [
          "Q125"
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
        "https://docs.aws.amazon.com/redshift/latest/dg/c_challenges_achieving_high_performance_queries.html",
        "https://docs.aws.amazon.com/redshift/latest/dg/c_columnar_storage_disk_mem_mgmnt.html"
      ],
      "previousNote": "Auroraのリーダーに分離する案の限界が推論。RedshiftがMPPと列指向ストレージで大量データの複雑なクエリ（結合・集計）を高速に実行すること、行指向ストレージがOLTPに最適であることを確認。",
      "usedIn": {
        "primaryIn": [
          "Q090"
        ],
        "wrongOptionIn": []
      }
    },
    "s3.incomplete-multipart-upload": {
      "name": "未完了のマルチパートアップロードの削除",
      "summary": "失敗したマルチパートアップロードのパートはオブジェクト一覧に表示されないまま残り、料金が発生し続ける。ライフサイクルルールのAbortIncompleteMultipartUploadで、開始から指定日数後に自動で中止・削除できる。",
      "decisionPoints": [
        "アプリケーションの異常終了など、例外処理が動かない失敗にも対応する必要があるか",
        "検出・通知だけでなく、継続的に自動で削除する必要があるか"
      ],
      "comparisons": [
        {
          "serviceId": "s3-storage-lens",
          "serviceName": "Amazon S3 Storage Lens",
          "point": "Storage Lensは未完了のマルチパートアップロードの量を可視化できるが、削除はしない"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html",
        "https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpu-abort-incomplete-mpu-lifecycle-config.html",
        "https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-lens-optimize-storage.html"
      ],
      "previousNote": "未完了のパートは使えない状態でバケットに残り完了か中止まで課金されること、AbortIncompleteMultipartUploadで開始から指定日数後に中止・削除できること、Storage Lensで未完了MPUのバイト数を可視化できることは確認できた。「オブジェクト一覧に表示されない」は公式ページで明示を確認できなかった。",
      "usedIn": {
        "primaryIn": [
          "Q134"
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
        "https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-time-control.html",
        "https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-requirements.html",
        "https://aws.amazon.com/s3/sla-rtc/"
      ],
      "previousNote": "SRR/CRR、両バケットのバージョニング必須、既存オブジェクトはBatch Replication、RTCの数秒/99.9%を15分以内、メトリクスとOperationMissedThreshold、SLAのサービスクレジットは確認できた。「SLAは個々のオブジェクトの保証ではない」と比較の「DataSyncは保存ごとに複製する仕組みではない」は推論・否定の主張で直接確認できなかった。",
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
      "previousNote": "比較を個別に確認していない。組織全体の使用状況とアクティビティを集約してダッシュボードに表示し、コスト最適化とデータ保護の推奨事項を示すこと、高度なメトリクスは追加料金であることを確認。比較は一般的な位置づけで、個別には確認していない。",
      "usedIn": {
        "primaryIn": [
          "Q137"
        ],
        "wrongOptionIn": [
          "Q134"
        ]
      }
    },
    "secretsmanager.rotation-strategies": {
      "name": "Secrets Managerのローテーション戦略（単一ユーザーと交代ユーザー）",
      "summary": "単一ユーザー戦略は1つのユーザーのパスワードを更新するため、更新中に接続が失敗しうる。交代ユーザー戦略は2つのユーザーを交互に更新し、ローテーション中も有効な認証情報が残る。",
      "decisionPoints": [
        "ローテーション中も接続を失敗させたくないなら交代ユーザー戦略",
        "アプリケーションは接続時にシークレットを取得し、古い値をキャッシュし続けない"
      ],
      "comparisons": [
        {
          "serviceId": "systems-manager",
          "serviceName": "AWS Systems Manager",
          "point": "Parameter Storeにはパスワードの自動ローテーション機能がない"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotation-strategy.html",
        "https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html"
      ],
      "previousNote": "単一ユーザー戦略はローテーション中に拒否される低いリスクがあること、交代ユーザー戦略は有効な認証情報が残ること、Parameter Storeに認証情報ローテーションがないことは確認できた。判断のポイントの「接続時にシークレットを取得し古い値をキャッシュし続けない」は公式ページで確認できなかった。",
      "usedIn": {
        "primaryIn": [
          "Q006"
        ],
        "wrongOptionIn": []
      }
    },
    "sqs.fifo-ordering": {
      "name": "SQS FIFOキューのメッセージグループ",
      "summary": "同じメッセージグループIDのメッセージは送信順に配信され、異なるグループは並行して処理できる。",
      "decisionPoints": [
        "順序を保つ単位（グループID）を何にするか"
      ],
      "comparisons": [
        {
          "serviceId": "sns",
          "serviceName": "Amazon SNS",
          "point": "標準トピックは配信の順序を保証しない。"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-understanding-logic.html",
        "https://docs.aws.amazon.com/sns/latest/dg/fifo-message-delivery.html"
      ],
      "previousNote": "同じメッセージグループIDは厳密な順序、異なるグループは並行処理されうることは確認。比較の「SNS標準トピックは配信の順序を保証しない」は確認したページで標準トピックの順序について明記がなく裏付けられない。",
      "usedIn": {
        "primaryIn": [
          "Q072"
        ],
        "wrongOptionIn": []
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
      "previousNote": "Step Functionsの順序制御・Choice分岐・Retry/Catch・実行履歴と、EventBridgeによる疎結合な接続は確認できた。比較の「キューや関数の連鎖では分岐や追跡を独自実装することになる」は推論で、直接確認できなかった。",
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
        "https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html",
        "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-connect-prerequisites.html"
      ],
      "previousNote": "EC2 Instance Connectがコマンドを記録しない点が推論。インバウンドポートの開放・踏み台・SSHキーが不要で、IAMポリシーでアクセスを制御し、セッションのログをS3やCloudWatch Logsに送れること、Session ManagerのAPI呼び出しがCloudTrailに記録されることを確認。EC2 Instance Connectはポート22のインバウンドSSHを許可する必要がある。",
      "usedIn": {
        "primaryIn": [
          "Q032"
        ],
        "wrongOptionIn": []
      }
    },
    "transit-gateway.use-cases": {
      "name": "Transit Gatewayの用途と制約",
      "summary": "多数のVPCやオンプレミスをハブ型で接続するルーティングサービス。ルーティングで接続するためCIDRの重複には対応できず、データ処理料金がかかる。",
      "decisionPoints": [
        "多数のVPCの相互接続や経路の集約に使う",
        "CIDRが重複するVPC間でサービスだけを提供するならPrivateLink"
      ],
      "comparisons": [
        {
          "serviceId": "vpc-endpoint",
          "serviceName": "VPCエンドポイント",
          "point": "PrivateLinkはCIDRの重複に関係なく特定サービスへの接続を提供する"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html",
        "https://docs.aws.amazon.com/vpc/latest/tgw/tgw-vpc-attachments.html",
        "https://docs.aws.amazon.com/vpc/latest/privatelink/what-is-privatelink.html"
      ],
      "previousNote": "VPCとオンプレミスを相互接続するハブ、CIDRが同一・重複するVPC間のルーティング非対応、アタッチメント時間と処理データ量の課金は確認できた。比較の「PrivateLinkはCIDRの重複に関係なく接続を提供」は取得したPrivateLinkのページで明示を確認できなかった。",
      "usedIn": {
        "primaryIn": [],
        "wrongOptionIn": [
          "Q016",
          "Q021"
        ]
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
        "https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html",
        "https://docs.aws.amazon.com/awssupport/latest/user/cost-optimization-checks.html",
        "https://docs.aws.amazon.com/awssupport/latest/user/get-started-with-aws-trusted-advisor.html"
      ],
      "previousNote": "誤りを確認した: チェック名は「Amazon EC2 Reserved Instance optimization」で「RIの使用率」ではない。全チェックの対象プランは現在Business Support+・Enterprise Support・Unified Operations（Business Supportは2027年1月1日終了予定）。週次通知メール、削減見込み額、Compute Optimizerのライトサイジングは確認できたが、比較の「Configは使用率の判定はしない」は否定の主張で直接確認できなかったため unverified とした。",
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
        "https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html",
        "https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html",
        "https://docs.aws.amazon.com/AmazonS3/latest/userguide/security-best-practices.html"
      ],
      "previousNote": "Access Analyzerとの比較の一部が直接の記述でない。Trusted Advisorはベストプラクティスに基づいて環境を点検し、セキュリティの隙などを推奨事項として示す。Access Analyzerはリソースポリシーを論理推論で分析して外部共有を特定し、ポリシーの追加・変更時は約30分以内に再分析する。「組織外への共有を網羅的に分析しない」と直接書いた記述はないが、両者の役割の違いは裏付けられる。",
      "usedIn": {
        "primaryIn": [],
        "wrongOptionIn": [
          "Q030"
        ]
      }
    },
    "vpc.route-table-longest-prefix": {
      "name": "VPCルートテーブルの最長プレフィックス一致",
      "summary": "VPCのルートテーブルでは、宛先に一致するルートのうち最も長いプレフィックスのルートが優先される。",
      "decisionPoints": [
        "ピアリング接続の作成後は、相手のCIDR宛てのルートを双方のルートテーブルに追加する",
        "特定のVPC宛てだけを別の経路にし、ほかの宛先は既存の経路のままにできる"
      ],
      "comparisons": [
        {
          "serviceId": "transit-gateway",
          "serviceName": "AWS Transit Gateway",
          "point": "Transit Gatewayのアタッチメントを削除するとそのVPCはTransit Gateway経由の通信ができなくなる"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/vpc/latest/userguide/route-tables-priority.html",
        "https://docs.aws.amazon.com/vpc/latest/peering/vpc-peering-routing.html"
      ],
      "previousNote": "最長プレフィックス一致とピアリング時の双方へのルート追加は確認できた。比較の「Transit Gatewayのアタッチメントを削除するとそのVPCはTGW経由の通信ができなくなる」は公式ページで直接確認していない。",
      "usedIn": {
        "primaryIn": [
          "Q125"
        ],
        "wrongOptionIn": []
      }
    },
    "vpc.traffic-mirroring": {
      "name": "VPCトラフィックミラーリング",
      "summary": "ENIのパケットを複製して解析用の宛先に送る機能。パケットの内容まで検査できるが、取得できるのは設定した時点以降の通信のみ。",
      "decisionPoints": [
        "過去の通信の調査には使えない",
        "パケット内容の詳細な解析が必要な場合に選ぶ"
      ],
      "comparisons": [
        {
          "serviceId": "vpc",
          "serviceName": "Amazon VPC",
          "point": "フローログは通信のメタデータを継続的に記録し、過去分も分析できる"
        }
      ],
      "sources": [
        "https://docs.aws.amazon.com/vpc/latest/mirroring/what-is-traffic-mirroring.html",
        "https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html"
      ],
      "previousNote": "設定前の通信を取得できない点が推論。ENIの通信を複製してコンテンツ検査用のアプライアンスに送る機能であること、フローログがIP通信の情報を記録することを確認。設定前の通信を取得できない点は、セッション作成後の通信を複製する仕組みから導かれる。",
      "usedIn": {
        "primaryIn": [],
        "wrongOptionIn": [
          "Q025"
        ]
      }
    }
  },
  "services": {
    "compute-optimizer": {
      "name": "AWS Compute Optimizer",
      "summary": "利用状況のメトリクスを分析し、EC2、Auto Scalingグループ、EBS、Lambdaなどの最適な設定の推奨事項と削減見込み額を示すサービス。",
      "examPoints": [
        "Organizations全体で有効化できる",
        "Cost Explorerのライトサイジングとの対象範囲の違い"
      ],
      "sources": [
        "https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html"
      ],
      "previousNote": "削減見込み額の記述をページで確認できていない。対象リソース（EC2、ASG、EBS、Lambda、Fargate上のECS、RDS/Aurora等）とライトサイジング・アイドル検出、組織の管理アカウントでのオプトインを確認。「削減見込み額」はこのページで明示を確認できなかったため、アイドルリソースの検出に置き換えた。",
      "usedIn": [
        "Q120"
      ]
    },
    "direct-connect": {
      "name": "AWS Direct Connect",
      "summary": "オンプレミスとAWSを専用のネットワーク接続で結ぶサービス。",
      "examPoints": [
        "インターネットを経由しないため性能が安定する",
        "導入に数週間以上かかることがある"
      ],
      "sources": [
        "https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html",
        "https://aws.amazon.com/directconnect/faqs/"
      ],
      "previousNote": "専用回線でインターネットプロバイダを経由せずAWSへ接続し、インターネット接続より一貫したネットワーク体験を提供することは確認。試験ポイントの「導入に数週間以上かかる」は公式ページで記載を確認できなかった。",
      "usedIn": [
        "Q085",
        "Q097",
        "Q098"
      ]
    },
    "firehose": {
      "name": "Amazon Data Firehose",
      "summary": "ストリーミングデータをバッファリングしてS3、Redshift、OpenSearch Serviceなどへ自動で配信するフルマネージドなサービス（旧Kinesis Data Firehose）。",
      "examPoints": [
        "コンシューマーの実装不要",
        "Lambdaによるデータ変換",
        "バッファのサイズと間隔による準リアルタイム配信"
      ],
      "sources": [
        "https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html"
      ],
      "previousNote": "S3・Redshift・OpenSearch Serviceなどへのフルマネージドな配信とバッファサイズ・間隔によるバッファリングは確認。括弧内の旧称「Kinesis Data Firehose」は取得したページに記載がなく確認できなかった。",
      "usedIn": [
        "Q096",
        "Q140"
      ]
    },
    "ram": {
      "name": "AWS Resource Access Manager (RAM)",
      "summary": "サブネットやTransit Gatewayなどのリソースを他アカウントやOUと共有するサービス。",
      "examPoints": [
        "VPC共有でサブネットを参加者アカウントと共有"
      ],
      "sources": [
        "https://docs.aws.amazon.com/ram/latest/userguide/what-is.html"
      ],
      "previousNote": "Transit Gatewayを共有できる点をページで確認できていない。リソースを他のアカウント、組織、OUと共有するサービスで、VPCのサブネットの共有例が記載されていることを確認。",
      "usedIn": [
        "Q016",
        "Q021"
      ]
    },
    "security-hub": {
      "name": "AWS Security Hub CSPM",
      "summary": "セキュリティの検出結果を集約し、ベストプラクティスへの準拠状況を評価するサービス（従来のSecurity Hub）。",
      "examPoints": [
        "セキュリティ標準",
        "クロスリージョン集約"
      ],
      "sources": [
        "https://docs.aws.amazon.com/securityhub/latest/userguide/what-is-securityhub.html"
      ],
      "previousNote": "Security Hub CSPMが検出結果を集約し、セキュリティ標準・ベストプラクティスへの準拠を評価することは確認。括弧内の「従来のSecurity Hub」という旧称の関係は取得したページで明示されておらず確認できなかった。",
      "usedIn": [
        "Q004",
        "Q011",
        "Q026",
        "Q033"
      ]
    },
    "service-quotas": {
      "name": "Service Quotas",
      "summary": "AWSのサービスのクォータ（上限）を一元的に確認し、引き上げを申請できるサービス。",
      "examPoints": [
        "クォータの引き上げは全体の枠を広げるだけで、特定のワークロードへの割り当てを保証しない"
      ],
      "sources": [
        "https://docs.aws.amazon.com/servicequotas/latest/userguide/intro.html"
      ],
      "previousNote": "クォータを一元的に確認し引き上げを申請できることは確認できた。試験ポイントの「引き上げは特定のワークロードへの割り当てを保証しない」は公式ページで確認できなかった。",
      "usedIn": [
        "Q052"
      ]
    },
    "trusted-advisor": {
      "name": "AWS Trusted Advisor",
      "summary": "コスト・セキュリティ・耐障害性などのベストプラクティスに沿ってアカウントをチェックし推奨事項を示すサービス。",
      "examPoints": [
        "定期的なチェックで、自動修復は行わない"
      ],
      "sources": [
        "https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html"
      ],
      "previousNote": "「自動修復は行わない」がページに明記されていない。環境を検査し、コスト削減・可用性と性能・セキュリティの改善機会について推奨事項を示すと確認。全チェックの利用はサポートプランに依存する。examPointの「自動修復は行わない」は直接の記載はないが、推奨を示すサービスとして説明されている。",
      "usedIn": [
        "Q010",
        "Q012",
        "Q030",
        "Q120",
        "Q121",
        "Q137"
      ]
    }
  }
}
```
