// quiz-drill 概念の比較表（教材の補助）。キーは CONCEPT_MASTER の概念ID。
// columns: 列見出し（1列目は行の見出し）。rows: 各行のセル（列数と同じ数の文字列）。「—」は教材の対象外の項目。
// アプリが HTML の表として描く（文字は textContent で入れる）。
// 表の事実も教材と同じく、公式資料で直接確認したときだけ verifiedOn を付ける（validate-learning-data.js が確認する）。
const CONCEPT_TABLES = {
  "s3.storage-classes": {
    "title": "S3ストレージクラスの取り出し時間",
    "columns": [
      "ストレージクラス",
      "取り出し時間"
    ],
    "rows": [
      [
        "Standard",
        "ミリ秒単位"
      ],
      [
        "Standard-IA",
        "ミリ秒単位"
      ],
      [
        "Glacier Instant Retrieval",
        "ミリ秒単位"
      ],
      [
        "Glacier Flexible Retrieval",
        "数分〜数時間"
      ],
      [
        "Glacier Deep Archive",
        "標準で12時間以内、大容量で48時間以内"
      ]
    ],
    "caption": "保管料金・取り出し料金・取り出し時間・最低保存期間が異なり、低頻度アクセス系には取り出し料金と最低保存期間がある。アクセス頻度と取り出しの即時性の要件を満たす中で選ぶ。",
    "sources": [
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html",
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/restoring-objects-retrieval-options.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "s3.glacier-retrieval-tiers": {
    "title": "Glacier Flexible Retrievalの取り出し階層",
    "columns": [
      "階層",
      "かかる時間（通常）",
      "費用"
    ],
    "rows": [
      [
        "迅速（Expedited）",
        "1〜5分",
        "最も高い"
      ],
      [
        "標準（Standard）",
        "3〜5時間",
        "中間"
      ],
      [
        "大容量（Bulk）",
        "5〜12時間",
        "最も安い"
      ]
    ],
    "caption": "速いほど高価になる。取り出しの猶予時間に間に合う中で最も安い階層を選ぶ。復元したコピーを利用できる日数を指定でき、大量のオブジェクトはS3バッチオペレーションで一括して復元を要求できる。",
    "sources": [
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/restoring-objects-retrieval-options.html",
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/lifecycle-transition-general-considerations.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "s3.encryption-options": {
    "title": "S3のサーバー側暗号化の方式",
    "columns": [
      "方式",
      "キーの管理",
      "利用の制御・監査"
    ],
    "rows": [
      [
        "SSE-S3",
        "S3が完全に管理（KMSを使わない）",
        "KMSのキーポリシーやキーの無効化は使えない"
      ],
      [
        "SSE-KMS",
        "KMSのキー",
        "キーポリシーで利用を制御、CloudTrailで監査。カスタマーマネージドキーなら無効化も可"
      ],
      [
        "SSE-C",
        "利用者が保管し、毎回リクエストで渡す",
        "キーの保管と送信がアプリ側の負担"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/serv-side-encryption.html",
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/ServerSideEncryptionCustomerKeys.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "s3.object-lock-modes": {
    "title": "S3オブジェクトロックの保持モード",
    "columns": [
      "モード",
      "保持期間中の削除・上書き"
    ],
    "rows": [
      [
        "コンプライアンス",
        "ルートユーザーを含めて誰もできない"
      ],
      [
        "ガバナンス",
        "特別な権限があれば保持を解除できる"
      ]
    ],
    "caption": "「誰も削除できない」が要件ならコンプライアンスモード。",
    "sources": [
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "backup.vault-lock-modes": {
    "title": "AWS Backup Vault Lockのモード",
    "columns": [
      "モード",
      "解除・削除"
    ],
    "rows": [
      [
        "ガバナンス",
        "十分なIAM権限があれば解除や削除ができる"
      ],
      [
        "コンプライアンス",
        "猶予期間が過ぎるとルートユーザーやAWSを含めて誰も解除できず、保持期間中の復旧ポイントは削除できない"
      ]
    ],
    "caption": "S3オブジェクトロックにも同様のガバナンスモードとコンプライアンスモードがある。",
    "sources": [
      "https://docs.aws.amazon.com/aws-backup/latest/devguide/vault-lock.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "ebs.volume-types": {
    "title": "EBSボリュームタイプ（主なもの）",
    "columns": [
      "タイプ",
      "種類",
      "向いている用途"
    ],
    "rows": [
      [
        "io2 Block Express",
        "SSD",
        "高いIOPSと安定したサブミリ秒のレイテンシーが必要なデータベース"
      ],
      [
        "st1",
        "HDD",
        "大きなデータの順次読み書きを安価に処理"
      ],
      [
        "sc1",
        "HDD",
        "アクセス頻度の低いデータ（最も低コスト・低性能）"
      ]
    ],
    "caption": "HDD（st1・sc1）はランダムI/Oに弱く、データベースには向かない。ランダムI/O（IOPS）重視か順次読み書き（スループット）重視かで分け、性能要件を満たす中で最も安いタイプを選ぶ。",
    "sources": [
      "https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volume-types.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "efs.throughput-modes": {
    "title": "EFSのスループットモードとパフォーマンスモード",
    "columns": [
      "設定",
      "選択肢",
      "特徴"
    ],
    "rows": [
      [
        "スループットモード",
        "Elastic",
        "負荷に応じて自動で拡張・縮小。読み書きしたデータ量に応じて課金。予測できないピークに向く"
      ],
      [
        "スループットモード",
        "プロビジョンド",
        "一定の高スループットが常に必要な場合"
      ],
      [
        "スループットモード",
        "バースト",
        "ベースラインが保存データ量に比例する"
      ],
      [
        "パフォーマンスモード",
        "汎用／最大I/O",
        "最大I/Oは高度な並列アクセス向けだがレイテンシーが高い。作成後に変更できない"
      ]
    ],
    "caption": "スループットの上限はスループットモードで決まる。スループット不足の対策はパフォーマンスモードではなくスループットモードで行う。",
    "sources": [
      "https://docs.aws.amazon.com/efs/latest/ug/performance.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "storage.efs-vs-fsx-vs-ebs": {
    "title": "共有ストレージの選び方",
    "columns": [
      "サービス",
      "向いている要件"
    ],
    "rows": [
      [
        "EFS",
        "LinuxのPOSIX準拠の共有ファイルシステム、容量の自動増減"
      ],
      [
        "FSx for Windows File Server",
        "WindowsのSMB、Active Directory、NTFSのアクセス許可、DFS名前空間（容量は事前に指定）"
      ],
      [
        "FSx for Lustre",
        "HPCや機械学習の高性能な並列処理"
      ],
      [
        "S3",
        "オブジェクトストレージ（マウント前提のアプリにはコード変更が必要）"
      ],
      [
        "EC2上の自前のファイルサーバー",
        "OS・パッチ・可用性を自社で管理する"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html",
      "https://docs.aws.amazon.com/fsx/latest/WindowsGuide/what-is.html",
      "https://docs.aws.amazon.com/fsx/latest/LustreGuide/what-is.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "ec2.purchasing-options": {
    "title": "EC2の購入オプション",
    "columns": [
      "オプション",
      "コミットメント",
      "特徴"
    ],
    "rows": [
      [
        "オンデマンド",
        "—",
        "—"
      ],
      [
        "リザーブドインスタンス",
        "継続利用をコミット",
        "コミットの見返りに割引。購入時の属性に縛られる"
      ],
      [
        "Savings Plans",
        "継続利用をコミット",
        "コミットの見返りに割引"
      ],
      [
        "スポットインスタンス",
        "不要",
        "割引が最も大きいが中断され得る。中断を許容できる処理向け"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-purchasing-options.html",
      "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-spot-instances.html",
      "https://aws.amazon.com/ec2/spot/"
    ],
    "verifiedOn": "2026-12-01"
  },
  "cost.savings-plans-types": {
    "title": "Savings Plansとリザーブドインスタンス",
    "columns": [
      "プラン",
      "適用範囲",
      "割引率"
    ],
    "rows": [
      [
        "Compute Savings Plans",
        "EC2のファミリーやリージョンの変更、Fargate、Lambdaにも適用（RDS・Auroraには適用されない）",
        "EC2 Instanceより小さい"
      ],
      [
        "EC2 Instance Savings Plans",
        "特定リージョンのファミリーに限定。ファミリー内のサイズ・OS・テナンシーの変更には自動で適用",
        "大きい"
      ],
      [
        "スタンダードRI",
        "属性の変更が限られる（OSの変更には適用されない）",
        "大きい"
      ],
      [
        "コンバーティブルRI",
        "交換の手続きで属性を変えられる",
        "スタンダードRIより低い"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/savingsplans/latest/userguide/plan-types.html",
      "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "ec2.spot-allocation-strategies": {
    "title": "スポットインスタンスの割り当て戦略",
    "columns": [
      "戦略",
      "考慮するもの",
      "特徴"
    ],
    "rows": [
      [
        "price-capacity-optimized",
        "価格と空き容量",
        "中断の可能性が低いプールの中から安いものを選ぶ。多くのワークロードで推奨"
      ],
      [
        "lowest-price",
        "価格のみ",
        "最安のプールに集中するため、容量の逼迫時に中断されやすい"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-fleet-allocation-strategy.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "autoscaling.scaling-policies": {
    "title": "Auto Scalingのスケーリングの種類",
    "columns": [
      "種類",
      "設定するもの",
      "向いている場面"
    ],
    "rows": [
      [
        "ターゲット追跡",
        "目標値だけ（アラームと調整量は自動）",
        "メトリクスを一定値に保つ、管理の手間を最小にする"
      ],
      [
        "ステップ／シンプル",
        "アラームと調整量を自分で設計",
        "細かく制御したい（シンプルはクールダウン中に追加のスケーリングをしない）"
      ],
      [
        "スケジュールされたアクション",
        "日時と容量",
        "予測可能な周期的変動（規則性のない変動には不向き）"
      ],
      [
        "予測スケーリング",
        "—（過去のパターンを使う）",
        "周期的なパターンから事前に容量を確保"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html",
      "https://docs.aws.amazon.com/autoscaling/ec2/userguide/simple-scaling-policies.html",
      "https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-predictive-scaling.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "autoscaling.grace-period-vs-warmup": {
    "title": "起動直後のインスタンスに関する3つの設定",
    "columns": [
      "設定",
      "効果",
      "解決する問題"
    ],
    "rows": [
      [
        "ヘルスチェックの猶予期間",
        "起動直後のヘルスチェック不合格で置き換えられるのを防ぐ",
        "置き換えの誤判定"
      ],
      [
        "インスタンスウォームアップ",
        "起動直後のメトリクスをスケーリングの判断から除外する",
        "スケーリングの過剰反応"
      ],
      [
        "ライフサイクルフック",
        "InServiceへの移行（ターゲットグループへの登録）自体を待たせる",
        "初期化中にトラフィックが来る"
      ]
    ],
    "caption": "猶予期間とウォームアップは、トラフィックを送り始めるタイミングを変えない。",
    "sources": [
      "https://docs.aws.amazon.com/autoscaling/ec2/userguide/health-check-grace-period.html",
      "https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-default-instance-warmup.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "autoscaling.health-checks": {
    "title": "Auto Scalingグループのヘルスチェック",
    "columns": [
      "ヘルスチェック",
      "置き換えの対象"
    ],
    "rows": [
      [
        "EC2のステータスチェック（既定）",
        "EC2のステータスチェックで異常なインスタンス"
      ],
      [
        "ELBのヘルスチェックを有効化",
        "ターゲットグループで異常と判定されたインスタンスも置き換える"
      ],
      [
        "ALBのヘルスチェックだけ（ASGで未有効）",
        "置き換えない（異常なターゲットへの転送を止めるだけ）"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/autoscaling/ec2/userguide/health-checks-overview.html",
      "https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-health-checks.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "dynamodb.capacity-modes": {
    "title": "DynamoDBのキャパシティモード",
    "columns": [
      "モード",
      "容量の扱い",
      "向いている負荷"
    ],
    "rows": [
      [
        "オンデマンド",
        "計画不要。リクエスト量に応じて自動で対応",
        "変動が大きく予測しにくい、容量を管理したくない"
      ],
      [
        "プロビジョニング",
        "読み書きの容量を事前に設定（Auto Scalingで調整可）",
        "安定した予測可能な負荷でコストを抑える"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/capacity-mode.html",
      "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/provisioned-capacity-mode.html",
      "https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "dynamodb.secondary-indexes": {
    "title": "DynamoDBのGSIとLSI",
    "columns": [
      "",
      "GSI",
      "LSI"
    ],
    "rows": [
      [
        "パーティションキー",
        "ベーステーブルと異なってよい",
        "ベーステーブルと同じ"
      ],
      [
        "ソートキー",
        "異なってよい",
        "異なってよい"
      ],
      [
        "作成できる時期",
        "既存テーブルにも後から追加できる",
        "テーブル作成時だけ"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/SecondaryIndexes.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "dynamodb.query-vs-scan": {
    "title": "DynamoDBのQueryとScan",
    "columns": [
      "",
      "Query",
      "Scan"
    ],
    "rows": [
      [
        "読む範囲",
        "キー条件で対象のパーティションだけ",
        "テーブル全体を読んでからフィルター"
      ],
      [
        "効率",
        "効率的",
        "件数が多いと遅く、読み込みキャパシティを大きく消費"
      ]
    ],
    "caption": "アクセスパターンをキー（またはインデックス）で表現できればQueryを使える。",
    "sources": [
      "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-query-scan.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "dynamodb.table-classes": {
    "title": "DynamoDBのテーブルクラス",
    "columns": [
      "クラス",
      "ストレージの料金",
      "読み書きの料金",
      "向いているテーブル"
    ],
    "rows": [
      [
        "Standard",
        "Standard-IAより高い",
        "Standard-IAより安い",
        "頻繁に読み書きされる"
      ],
      [
        "Standard-IA",
        "安い",
        "高い",
        "アクセスの少ないデータを長く保存する"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.TableClasses.html",
      "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/WorkingWithTables.tableclasses.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "rds.read-replica-vs-multi-az": {
    "title": "RDSのマルチAZ配置とリードレプリカ",
    "columns": [
      "",
      "マルチAZ DBインスタンス配置",
      "マルチAZ DBクラスター配置",
      "リードレプリカ"
    ],
    "rows": [
      [
        "目的",
        "可用性",
        "可用性",
        "読み取りのスケーリング"
      ],
      [
        "複製",
        "同期",
        "—",
        "非同期"
      ],
      [
        "スタンバイの読み取り",
        "不可（フェイルオーバー専用の1台）",
        "可能（スタンバイ2台）",
        "読み取り専用で使える"
      ],
      [
        "自動フェイルオーバー",
        "あり",
        "—",
        "—"
      ]
    ],
    "caption": "最新データが必要な処理はプライマリで行う。Auroraのレプリカはフェイルオーバー先と読み取り先を兼ねられる。（—は教材の対象外）",
    "sources": [
      "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html",
      "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "rds.monitoring-options": {
    "title": "RDSのモニタリング手段",
    "columns": [
      "手段",
      "分かること"
    ],
    "rows": [
      [
        "CloudWatchの標準メトリクス",
        "インスタンス全体の使用状況"
      ],
      [
        "拡張モニタリング",
        "OSのプロセス単位の詳細"
      ],
      [
        "Database Insights（Performance Insights）",
        "SQL文・待機イベント単位の負荷"
      ],
      [
        "X-Ray",
        "アプリケーション側から見たトレース（アプリへの組み込みが必要、DB内部の待機イベントは分からない）"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_Monitoring.OS.html",
      "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PerfInsights.html",
      "https://docs.aws.amazon.com/xray/latest/devguide/aws-xray.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "database.purpose-built-selection": {
    "title": "目的別データベースの選び方",
    "columns": [
      "データとアクセスの形",
      "データベース"
    ],
    "rows": [
      [
        "多段階の関係の探索（グラフ）",
        "Neptune"
      ],
      [
        "柔軟なJSONドキュメント、MongoDB互換",
        "DocumentDB"
      ],
      [
        "キーによる高速アクセス",
        "DynamoDB"
      ],
      [
        "結合やトランザクションを伴う構造化データ",
        "RDS／Aurora"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/neptune/latest/userguide/intro.html",
      "https://docs.aws.amazon.com/documentdb/latest/developerguide/what-is.html",
      "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "elasticache.serverless-vs-node-based": {
    "title": "ElastiCache Serverlessとノードベースのクラスター",
    "columns": [
      "",
      "Serverless",
      "ノードベース"
    ],
    "rows": [
      [
        "ノードの種類と数",
        "選ばない",
        "自分で選ぶ"
      ],
      [
        "容量の調整",
        "使用量に応じて自動で拡張・縮小",
        "Auto Scaling（ターゲット追跡とスケジュール。エンジンバージョンやインスタンスタイプに制限あり）"
      ],
      [
        "向いている場面",
        "容量を管理したくない、変動が大きく予測できない",
        "—"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html",
      "https://docs.aws.amazon.com/autoscaling/application/userguide/services-that-can-integrate-elasticache.html",
      "https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/AutoScaling.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "kinesis.capacity-modes": {
    "title": "Kinesis Data Streamsのキャパシティモード",
    "columns": [
      "モード",
      "シャードの管理"
    ],
    "rows": [
      [
        "プロビジョニング",
        "シャード数を自分で管理"
      ],
      [
        "オンデマンド",
        "スループットに応じて容量が自動で調整される"
      ]
    ],
    "caption": "ProvisionedThroughputExceededExceptionは書き込み容量の不足を示す。拡張ファンアウトは読み取り側のスループットを増やす機能。",
    "sources": [
      "https://docs.aws.amazon.com/streams/latest/dev/how-do-i-size-a-stream.html",
      "https://docs.aws.amazon.com/streams/latest/dev/enhanced-consumers.html",
      "https://docs.aws.amazon.com/kinesis/latest/APIReference/API_PutRecord.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "messaging.kinesis-vs-sqs": {
    "title": "Kinesis Data StreamsとSQS",
    "columns": [
      "",
      "Kinesis Data Streams",
      "SQS（標準キュー）"
    ],
    "rows": [
      [
        "形",
        "ストリーム",
        "キュー"
      ],
      [
        "順序",
        "シャード内で保つ",
        "保証しない"
      ],
      [
        "読み直し",
        "複数のコンシューマーが再読み込みできる",
        "処理後に削除され、再読み込みできない"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/streams/latest/dev/key-concepts.html",
      "https://docs.aws.amazon.com/streams/latest/dev/kinesis-extended-retention.html",
      "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "stepfunctions.standard-vs-express": {
    "title": "Step Functionsの標準とExpress",
    "columns": [
      "",
      "標準ワークフロー",
      "Expressワークフロー"
    ],
    "rows": [
      [
        "最大実行時間",
        "1年",
        "5分"
      ],
      [
        "向いている処理",
        "長時間の待機や人手の承認を含む",
        "短時間で大量に実行されるイベント処理"
      ],
      [
        "タスクトークンのコールバック",
        "使える",
        "サポートされない"
      ],
      [
        "実行履歴",
        "記録される",
        "—"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html",
      "https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "secretsmanager.vs-parameter-store": {
    "title": "Secrets ManagerとParameter Store",
    "columns": [
      "",
      "自動ローテーション",
      "料金・特徴"
    ],
    "rows": [
      [
        "Secrets Manager",
        "あり（RDSなどの認証情報）",
        "認証情報の自動ローテーションに推奨"
      ],
      [
        "Parameter Store 標準パラメータ",
        "なし（独自の処理が必要）",
        "追加料金なし。SecureStringで暗号化保存できる"
      ],
      [
        "Parameter Store アドバンスドパラメータ",
        "なし（パラメータポリシーは有効期限などの通知）",
        "パラメータごとに月額料金。大きな値やパラメータポリシーが使える"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html",
      "https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "secretsmanager.rotation-strategies": {
    "title": "Secrets Managerのローテーション戦略",
    "columns": [
      "戦略",
      "ローテーション中の接続"
    ],
    "rows": [
      [
        "単一ユーザー",
        "更新中に認証が拒否されるリスクがある"
      ],
      [
        "交代ユーザー",
        "ローテーション中に取得したシークレットにも有効な認証情報が含まれる"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotation-strategy.html",
      "https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html"
    ],
    "verifiedOn": "2026-12-02"
  },
  "kms.aws-managed-vs-customer-managed": {
    "title": "KMSのキーの種類",
    "columns": [
      "",
      "カスタマーマネージドキー",
      "AWSマネージドキー"
    ],
    "rows": [
      [
        "管理する人",
        "利用者",
        "AWSサービス"
      ],
      [
        "キーポリシーの編集",
        "できる",
        "できない"
      ],
      [
        "有効化・無効化",
        "できる",
        "できない"
      ],
      [
        "ローテーションの設定",
        "利用者が管理",
        "—"
      ],
      [
        "CloudTrailへの記録",
        "される",
        "される"
      ]
    ],
    "caption": "SSE-S3のキーはS3が完全に管理し、KMSを使わない。",
    "sources": [
      "https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html",
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingServerSideEncryption.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "kms.key-material-origin": {
    "title": "KMSキーのキーマテリアルの置き場所",
    "columns": [
      "方式",
      "キーマテリアルの場所"
    ],
    "rows": [
      [
        "キーマテリアルのインポート",
        "AWS内のHSM（KMSのHSMに複製を保管）"
      ],
      [
        "CloudHSMキーストア",
        "AWS内のHSM（顧客専用のCloudHSM、AWSのデータセンター内）"
      ],
      [
        "外部キーストア（XKS）",
        "AWSの外（ただしサーバー側の暗号化では平文をAWS側のサービスが扱う）"
      ],
      [
        "クライアント側の暗号化",
        "キーをAWSに一切出さない"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/kms/latest/developerguide/importing-keys.html",
      "https://docs.aws.amazon.com/kms/latest/developerguide/keystore-external.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "shield.standard-vs-advanced": {
    "title": "Shield StandardとShield Advanced",
    "columns": [
      "",
      "Shield Standard",
      "Shield Advanced"
    ],
    "rows": [
      [
        "料金",
        "追加料金なし",
        "—"
      ],
      [
        "保護",
        "レイヤー3/4の一般的なDDoS攻撃を自動緩和",
        "高度な検知・緩和"
      ],
      [
        "専門チームの支援",
        "なし",
        "SRTによる24時間365日の支援（ビジネスサポート以上が必要）"
      ],
      [
        "コスト保護",
        "なし",
        "DDoSに起因する利用料金の増加を保護"
      ]
    ],
    "caption": "WAFはレイヤー7の対策で、レイヤー3/4のボリューム攻撃には対応しない。",
    "sources": [
      "https://docs.aws.amazon.com/waf/latest/developerguide/shield-chapter.html",
      "https://docs.aws.amazon.com/waf/latest/developerguide/ddos-advanced-summary-capabilities.html",
      "https://docs.aws.amazon.com/waf/latest/developerguide/what-is-aws-waf.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "cloudfront.signed-urls-vs-cookies": {
    "title": "アクセスを制限する仕組み",
    "columns": [
      "仕組み",
      "使う場面"
    ],
    "rows": [
      [
        "CloudFrontの署名付きURL",
        "個別ファイルへのアクセスを制限する"
      ],
      [
        "CloudFrontの署名付きCookie",
        "複数の制限付きファイルにアクセスさせる、既存のURLを変えたくない"
      ],
      [
        "S3の署名付きURL",
        "バケットポリシーを更新せずに、オブジェクトへの期限付きアクセスを付与する"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-choosing-signed-urls-cookies.html",
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html"
    ],
    "verifiedOn": "2026-12-02"
  },
  "logging.cloudtrail-vs-config": {
    "title": "記録するサービスの違い",
    "columns": [
      "サービス",
      "記録するもの"
    ],
    "rows": [
      [
        "CloudTrail",
        "誰がいつどのAWS APIを呼んだか"
      ],
      [
        "AWS Config",
        "リソースの設定がどう変わったか（設定の履歴と準拠状況）"
      ],
      [
        "VPCフローログ",
        "ENIを通るネットワーク通信（通信先・送信量）"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html",
      "https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "governance.preventive-vs-detective": {
    "title": "予防的な統制と発見的な統制",
    "columns": [
      "",
      "予防的な統制",
      "発見的な統制"
    ],
    "rows": [
      [
        "例",
        "SCPなど",
        "AWS Configのルールなど"
      ],
      [
        "働き",
        "操作そのものを防ぐ",
        "作成後に検出して修復する"
      ]
    ],
    "caption": "作成された時点で規制違反になる（検出までの間も許されない）なら予防的な統制が要る。",
    "sources": [
      "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html",
      "https://docs.aws.amazon.com/config/latest/developerguide/evaluate-config.html",
      "https://docs.aws.amazon.com/config/latest/developerguide/remediation.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "cost.cost-tool-selection": {
    "title": "コスト管理ツールの使い分け",
    "columns": [
      "ツール",
      "使う場面"
    ],
    "rows": [
      [
        "Cost Explorer",
        "過去の費用の分析と予測（発生した費用の原因を分析）"
      ],
      [
        "AWS Budgets",
        "予算に対する実績・予測の通知（超過を事前に知る）"
      ],
      [
        "Cost Anomaly Detection",
        "想定外の費用の増加を自動で検出"
      ],
      [
        "Trusted Advisor",
        "未使用リソースの洗い出し"
      ],
      [
        "Compute Optimizer",
        "EC2・Auto Scalingグループ・EBS・Lambdaなどのライトサイジングの推奨と削減見込み額"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html",
      "https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html",
      "https://docs.aws.amazon.com/cost-management/latest/userguide/manage-ad.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "cloudwatch-logs.log-classes": {
    "title": "CloudWatch Logsのログクラス",
    "columns": [
      "クラス",
      "取り込み料金",
      "保管料金",
      "機能"
    ],
    "rows": [
      [
        "Standard",
        "Essentialsより高い",
        "同じ",
        "すべて"
      ],
      [
        "Essentials（旧Infrequent Access）",
        "安い",
        "同じ",
        "絞られている"
      ]
    ],
    "caption": "ログクラスはロググループの作成時に指定し、後から変更できない。保管料金を大きく下げるには、S3のアーカイブ向けストレージクラスへの移行が有効。",
    "sources": [
      "https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatch_Logs_Log_Classes.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "containers.ecs-vs-eks": {
    "title": "ECSとEKS",
    "columns": [
      "",
      "ECS",
      "EKS"
    ],
    "rows": [
      [
        "種類",
        "AWS独自のシンプルなオーケストレーション",
        "マネージドKubernetes"
      ],
      [
        "運用",
        "シンプル",
        "マニフェスト・アドオン・バージョンアップの管理が必要"
      ],
      [
        "コントロールプレーンの料金",
        "—",
        "かかる"
      ],
      [
        "向いている場面",
        "Kubernetesの経験がなく運用負荷を抑えたい",
        "既存のKubernetes資産や移植性が必要"
      ]
    ],
    "caption": "FargateはECSとEKSのどちらでも使えるサーバーレスのコンピューティング。",
    "sources": [
      "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html",
      "https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html",
      "https://aws.amazon.com/eks/pricing/"
    ],
    "verifiedOn": "2026-12-01"
  },
  "eks.compute-options": {
    "title": "EKSのノードの選択肢",
    "columns": [
      "選択肢",
      "ノードの更新",
      "カスタムAMI",
      "DaemonSet"
    ],
    "rows": [
      [
        "マネージド型ノードグループ",
        "EKSがPodを退避させながら順次入れ替える",
        "使える（起動テンプレート）",
        "使える"
      ],
      [
        "セルフマネージド型",
        "自分で行う",
        "使える",
        "使える"
      ],
      [
        "Fargate",
        "ノードがない",
        "使えない",
        "使えない"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/eks/latest/userguide/managed-node-groups.html",
      "https://docs.aws.amazon.com/eks/latest/userguide/fargate.html",
      "https://docs.aws.amazon.com/eks/latest/userguide/worker.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "sagemaker.inference-options": {
    "title": "SageMakerの推論方式",
    "columns": [
      "方式",
      "特徴"
    ],
    "rows": [
      [
        "リアルタイム推論",
        "常時起動で低レイテンシー"
      ],
      [
        "サーバーレス推論",
        "アイドル時の費用がないが、コールドスタートがある"
      ],
      [
        "非同期推論",
        "大きなペイロードや長い処理をキューで処理し、結果をS3に出力"
      ],
      [
        "バッチ変換",
        "まとめて推論する"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/sagemaker/latest/dg/deploy-model.html",
      "https://docs.aws.amazon.com/sagemaker/latest/dg/serverless-endpoints.html",
      "https://docs.aws.amazon.com/sagemaker/latest/dg/async-inference.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "apigw.authorizers": {
    "title": "API Gatewayのアクセス制御",
    "columns": [
      "方式",
      "使う場面"
    ],
    "rows": [
      [
        "Cognitoユーザープールのオーソライザー",
        "ユーザープールのトークン（JWT）をコードなしで検証"
      ],
      [
        "IAM認証（SigV4）",
        "AWSの認証情報で署名されたリクエストを検証"
      ],
      [
        "Lambdaオーソライザー",
        "独自の認証ロジックが必要"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-control-access-to-api.html",
      "https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-integrate-with-cognito.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "acm.certificate-types-renewal": {
    "title": "証明書の種類と更新",
    "columns": [
      "証明書",
      "用途",
      "自動更新"
    ],
    "rows": [
      [
        "ACM発行のパブリック証明書",
        "一般公開サイト（主要ブラウザに信頼される）",
        "DNS検証で、AWSサービスで使用中かつCNAMEが残っていれば自動更新"
      ],
      [
        "インポートした証明書",
        "—",
        "されない（自分で更新）"
      ],
      [
        "AWS Private CAの証明書",
        "社内のTLS通信や認証（プライベートPKI）",
        "—"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/acm/latest/userguide/managed-renewal.html",
      "https://docs.aws.amazon.com/acm/latest/userguide/dns-renewal-validation.html",
      "https://docs.aws.amazon.com/acm/latest/userguide/acm-certificate.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "iam.workload-identity": {
    "title": "ワークロードの認証方式",
    "columns": [
      "ワークロードの場所",
      "一時的な認証情報の得方"
    ],
    "rows": [
      [
        "AWS上のEC2",
        "インスタンスプロファイル（IAMロール）"
      ],
      [
        "AWSの外のサーバー",
        "IAM Roles Anywhere（証明書を使う）"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/rolesanywhere/latest/userguide/introduction.html",
      "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_switch-role-ec2_instance-profiles.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "emr.node-types-spot": {
    "title": "EMRのノードとスポットインスタンス",
    "columns": [
      "ノード",
      "役割",
      "スポットへの適性"
    ],
    "rows": [
      [
        "プライマリノード",
        "クラスターを管理",
        "不向き（中断でクラスターが停止）"
      ],
      [
        "コアノード",
        "HDFSのデータを保持",
        "不向き（中断でデータを失う）"
      ],
      [
        "タスクノード",
        "計算だけを担う",
        "適する"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-master-core-task-nodes.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "dr.strategies": {
    "title": "災害対策の4つの戦略",
    "columns": [
      "戦略",
      "RTO・RPO",
      "コスト"
    ],
    "rows": [
      [
        "バックアップと復元",
        "最も長い",
        "最も低い"
      ],
      [
        "パイロットライト",
        "（中間）",
        "（中間）"
      ],
      [
        "ウォームスタンバイ",
        "（中間）",
        "（中間）"
      ],
      [
        "マルチサイト（アクティブ-アクティブ）",
        "最も短い",
        "最も高い"
      ]
    ],
    "caption": "上から順にRTO・RPOが短くなり、コストが高くなる。パイロットライトとウォームスタンバイはどちらもデータを常時複製するが、アプリケーション層が稼働しているかが異なる。要件を満たす中で最も安い戦略を選ぶ。",
    "sources": [
      "https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "vpc.security-group-vs-nacl": {
    "title": "セキュリティグループとネットワークACL",
    "columns": [
      "",
      "セキュリティグループ",
      "ネットワークACL"
    ],
    "rows": [
      [
        "適用する単位",
        "インスタンス",
        "サブネット"
      ],
      [
        "状態",
        "ステートフル（応答は自動で許可）",
        "ステートレス（応答用のアウトバウンドルールも必要）"
      ],
      [
        "ルール",
        "許可のみ",
        "許可と拒否"
      ],
      [
        "評価の順序",
        "—",
        "ルール番号の小さい順"
      ]
    ],
    "caption": "特定のIP範囲を明示的に拒否するならネットワークACL。WAFはHTTPリクエストの内容で判断するレイヤー7の制御。",
    "sources": [
      "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html",
      "https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "vpc.gateway-vs-interface-endpoint": {
    "title": "VPCエンドポイントの種類",
    "columns": [
      "",
      "ゲートウェイエンドポイント",
      "インターフェースエンドポイント"
    ],
    "rows": [
      [
        "対象",
        "S3とDynamoDB",
        "PrivateLinkに対応したサービス"
      ],
      [
        "仕組み",
        "ルートテーブルにルートを追加",
        "サブネットにENIを作成"
      ],
      [
        "料金",
        "追加料金なし",
        "時間料金とデータ処理料金"
      ],
      [
        "オンプレミス・他リージョンから",
        "使えない",
        "使える"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html",
      "https://docs.aws.amazon.com/vpc/latest/privatelink/create-interface-endpoint.html",
      "https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-pricing.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "lambda.provisioned-concurrency": {
    "title": "Lambdaの同時実行数の設定",
    "columns": [
      "設定",
      "目的",
      "料金"
    ],
    "rows": [
      [
        "プロビジョニングされた同時実行数",
        "初期化済みの実行環境を確保してコールドスタートを減らす",
        "設定中は呼び出しの有無にかかわらず発生"
      ],
      [
        "予約された同時実行数",
        "同時実行数の枠の確保と上限の設定",
        "追加料金なし"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/lambda/latest/dg/provisioned-concurrency.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "cognito.user-pool-vs-identity-pool": {
    "title": "CognitoとIAM Identity Center",
    "columns": [
      "サービス",
      "役割",
      "発行するもの"
    ],
    "rows": [
      [
        "Cognitoユーザープール",
        "会員登録・ログイン・MFA・ソーシャルログインのユーザーディレクトリ",
        "JWT"
      ],
      [
        "Cognito IDプール",
        "認証済みのユーザーにAWSを操作させる",
        "AWSの一時的な認証情報"
      ],
      [
        "IAM Identity Center",
        "社員などのAWSアカウント・業務アプリへのアクセス管理",
        "—"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html",
      "https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html"
    ],
    "verifiedOn": "2026-12-01"
  },
  "migration.online-vs-offline": {
    "title": "データ転送の手段",
    "columns": [
      "手段",
      "使う場面"
    ],
    "rows": [
      [
        "DataSyncなどのオンライン転送",
        "回線の帯域幅で、データ量を期限内に転送できる"
      ],
      [
        "Snowball Edge（オフライン）",
        "新規顧客には提供されていない（既存顧客のみ）。配送往復の時間と手間がかかる"
      ],
      [
        "AWS Data Transfer Terminalなど",
        "新規の物理的な転送の案内先"
      ]
    ],
    "sources": [
      "https://docs.aws.amazon.com/snowball/latest/developer-guide/whatisedge.html",
      "https://docs.aws.amazon.com/datasync/latest/userguide/what-is-datasync.html"
    ],
    "verifiedOn": "2026-12-01"
  },
};
