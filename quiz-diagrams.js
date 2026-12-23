// quiz-drill 概念の図（教材の補助）。キーは CONCEPT_MASTER の概念ID。
// 座標は幅 width・高さ height の平面（左上が0,0）。アプリが SVG に描く（AWS公式アイコンは使わない）。
//   areas: 囲み（VPC・サブネット・AZ・オンプレミスなど）。kind: vpc | public | private | az | onprem | aws | plain
//   nodes: 箱。kind: compute | network | endpoint | storage | db | service | external
//   edges: 矢印。from/to はノードID。dashed: 破線、both: 両方向、via: 経由点 [[x,y],...]、label・lx/ly: 文字と位置（省略時は中点）
//   label の改行は \n
// 図の事実も教材と同じく、公式資料で直接確認したときだけ verifiedOn を付ける（validate-learning-data.js が確認する）。
const CONCEPT_DIAGRAMS = {
  "vpc.gateway-vs-interface-endpoint": {
    title: "ゲートウェイエンドポイントとインターフェースエンドポイントの通り道",
    width: 360, height: 290,
    areas: [
      { x: 6, y: 24, w: 236, h: 258, label: "VPC", kind: "vpc" },
      { x: 16, y: 48, w: 216, h: 140, label: "プライベートサブネット", kind: "private" },
    ],
    nodes: [
      { id: "ec2", x: 28, y: 76, w: 76, h: 36, label: "EC2", kind: "compute" },
      { id: "eni", x: 126, y: 128, w: 98, h: 50, label: "インターフェース\nエンドポイント\n（ENI）", kind: "endpoint" },
      { id: "gwe", x: 20, y: 220, w: 104, h: 44, label: "ゲートウェイ\nエンドポイント", kind: "endpoint" },
      { id: "s3", x: 264, y: 220, w: 90, h: 44, label: "S3 /\nDynamoDB", kind: "service" },
      { id: "svc", x: 264, y: 130, w: 90, h: 46, label: "そのほかの\nAWSサービス", kind: "service" },
    ],
    edges: [
      { from: "ec2", to: "gwe", label: "ルートテーブルの\nルートで向ける", lx: 112, ly: 202 },
      { from: "gwe", to: "s3", label: "追加料金なし", ly: 234 },
      { from: "ec2", to: "eni", label: "ENIの\nプライベートIP", lx: 150, ly: 92 },
      { from: "eni", to: "svc", label: "時間料金＋\nデータ処理料金", ly: 112 },
    ],
    caption: "ゲートウェイエンドポイント（S3とDynamoDBだけ）は、ルートテーブルに「宛先がサービスのプレフィックスリスト」のルートを追加する方式で、追加料金はかからない。インターフェースエンドポイントはサブネットにENIを作り、サービス宛ての通信をそのプライベートIPに向ける。AZごとの時間料金とデータ処理料金がかかる。",
    sources: [
      "https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html",
      "https://docs.aws.amazon.com/vpc/latest/privatelink/privatelink-access-aws-services.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "direct-connect.vpn-backup": {
    title: "Direct Connect と バックアップの Site-to-Site VPN",
    width: 360, height: 250,
    areas: [
      { x: 6, y: 24, w: 96, h: 216, label: "オンプレミス", kind: "onprem" },
      { x: 240, y: 24, w: 114, h: 216, label: "AWS（VPC）", kind: "aws" },
    ],
    nodes: [
      { id: "router", x: 16, y: 110, w: 76, h: 40, label: "ルーター", kind: "network" },
      { id: "vgw", x: 250, y: 104, w: 94, h: 52, label: "仮想\nプライベート\nゲートウェイ", kind: "network" },
      { id: "dx", x: 120, y: 48, w: 102, h: 38, label: "Direct Connect", kind: "external" },
      { id: "vpn", x: 120, y: 176, w: 102, h: 40, label: "Site-to-Site VPN\n（IPsec）", kind: "external" },
    ],
    edges: [
      { from: "router", to: "dx", thick: true },
      { from: "dx", to: "vgw", thick: true, label: "平常時（優先）", lx: 171, ly: 100 },
      { from: "router", to: "vpn", dashed: true },
      { from: "vpn", to: "vgw", dashed: true, label: "障害・メンテナンス時", lx: 171, ly: 162 },
    ],
    caption: "VPCのルートテーブルでは、同じ宛先の伝播されたルートのうち、Direct ConnectのBGPルートがVPNのBGPルートより優先される。そのため平常時はDirect Connectを通り、使えないときはVPNに切り替わる。同等の性能が必要なら、VPNではなく2本目のDirect Connectを用意する。",
    sources: [
      "https://docs.aws.amazon.com/vpc/latest/userguide/route-tables-priority.html",
      "https://aws.amazon.com/directconnect/faqs/",
    ],
    verifiedOn: "2026-12-23",
  },

  "elb.gateway-load-balancer": {
    title: "Gateway Load Balancer を通る検査の流れ",
    width: 360, height: 300,
    areas: [
      { x: 6, y: 24, w: 166, h: 268, label: "利用側のVPC", kind: "vpc" },
      { x: 184, y: 24, w: 170, h: 268, label: "アプライアンス側のVPC", kind: "vpc" },
    ],
    nodes: [
      { id: "igw", x: 26, y: 46, w: 126, h: 36, label: "インターネット\nゲートウェイ", kind: "network" },
      { id: "gwle", x: 26, y: 128, w: 126, h: 44, label: "Gateway LB\nエンドポイント", kind: "endpoint" },
      { id: "app", x: 26, y: 228, w: 126, h: 44, label: "アプリケーション\nサーバー", kind: "compute" },
      { id: "gwlb", x: 204, y: 128, w: 130, h: 44, label: "Gateway\nLoad Balancer", kind: "network" },
      { id: "fw1", x: 198, y: 226, w: 70, h: 48, label: "仮想\nアプライアンス", kind: "compute" },
      { id: "fw2", x: 276, y: 226, w: 70, h: 48, label: "仮想\nアプライアンス", kind: "compute" },
    ],
    edges: [
      { from: "igw", to: "gwle", both: true, label: "① ルートテーブル", lx: 112, ly: 106 },
      { from: "gwle", to: "gwlb", both: true, label: "②", lx: 178, ly: 138 },
      { from: "gwlb", to: "fw1", both: true },
      { from: "gwlb", to: "fw2", both: true, label: "③ GENEVE\n（6081番）", lx: 300, ly: 194 },
      { from: "gwle", to: "app", both: true, label: "④ ルートテーブル", lx: 112, ly: 202 },
    ],
    caption: "インターネットゲートウェイから入った通信は、ルートテーブルでまずGateway Load Balancerエンドポイントに向けられ（①）、Gateway Load Balancer（②）から正常な仮想アプライアンスにGENEVE（6081番ポート）で渡されて検査される（③）。検査後はエンドポイントに戻り、ルートテーブルでアプリケーションに届く（④）。戻りの通信も同じ順に通る。",
    sources: [
      "https://docs.aws.amazon.com/elasticloadbalancing/latest/gateway/introduction.html",
      "https://docs.aws.amazon.com/vpc/latest/privatelink/vpce-gateway-load-balancer.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "rds.read-replica-vs-multi-az": {
    title: "RDS のマルチAZ（スタンバイ）とリードレプリカ",
    width: 360, height: 304,
    areas: [
      { x: 6, y: 84, w: 168, h: 122, label: "アベイラビリティーゾーン A", kind: "az" },
      { x: 186, y: 84, w: 168, h: 122, label: "アベイラビリティーゾーン B", kind: "az" },
    ],
    nodes: [
      { id: "app", x: 120, y: 14, w: 120, h: 36, label: "アプリケーション", kind: "compute" },
      { id: "pri", x: 26, y: 118, w: 128, h: 48, label: "プライマリ\n（読み書き）", kind: "db" },
      { id: "sby", x: 206, y: 118, w: 128, h: 48, label: "スタンバイ\n（読み取りに使えない）", kind: "db" },
      { id: "rr", x: 26, y: 244, w: 128, h: 48, label: "リードレプリカ\n（読み取り専用）", kind: "db" },
    ],
    edges: [
      { from: "app", to: "pri", label: "書き込み・読み取り", lx: 104, ly: 70 },
      { from: "pri", to: "sby", label: "同期", lx: 180, ly: 132 },
      { from: "pri", to: "rr", dashed: true, label: "非同期\nレプリケーション", lx: 140, ly: 226 },
      { from: "app", to: "rr", via: [[300, 32], [344, 32], [344, 268]], label: "読み取りを分散", lx: 252, ly: 260 },
    ],
    caption: "マルチAZ（スタンバイ1台）は、プライマリを別のAZのスタンバイに同期でレプリケーションし、障害時はスタンバイにフェイルオーバーする可用性のための仕組み。スタンバイは読み取りには使えない。読み取りの負荷を分けるには、非同期でコピーされる読み取り専用のリードレプリカを使う。",
    sources: [
      "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html",
      "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html",
    ],
    verifiedOn: "2026-12-23",
  },
  "s3.lifecycle-rules": {
    title: "S3ライフサイクルルールでできること",
    width: 360, height: 190,
    nodes: [
      { id: "rule", x: 100, y: 12, w: 160, h: 40, label: "ライフサイクルルール", kind: "service" },
      { id: "tr", x: 6, y: 110, w: 110, h: 66, label: "移行\n（Transition）\n一定期間後に\n別のクラスへ", kind: "storage" },
      { id: "ex", x: 125, y: 110, w: 110, h: 66, label: "失効\n（Expiration）\n一定期間後に\nS3が削除", kind: "external" },
      { id: "nve", x: 244, y: 110, w: 110, h: 66, label: "最新ではない\nバージョンの失効\n指定日数後に\n削除", kind: "external" },
    ],
    edges: [
      { from: "rule", to: "tr" },
      { from: "rule", to: "ex" },
      { from: "rule", to: "nve" },
    ],
    caption: "ライフサイクルルールで、一定期間後のストレージクラスの移行（Transition）や、オブジェクトの失効（Expiration、S3が削除する）を自動化できる。バージョニングを使うバケットでは、NoncurrentVersionExpirationで最新ではなくなったバージョンを指定日数後に削除できる。MFA Deleteを有効にしたバケットではライフサイクルルールを使えない。",
    sources: [
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html",
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/MultiFactorAuthenticationDelete.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "iam.cross-account-access": {
    title: "他のアカウントのリソースにアクセスする2つの方式",
    width: 360, height: 270,
    areas: [
      { x: 6, y: 24, w: 150, h: 238, label: "アカウントA（利用側）", kind: "plain" },
      { x: 204, y: 24, w: 150, h: 238, label: "アカウントB（リソース側）", kind: "plain" },
    ],
    nodes: [
      { id: "princ", x: 20, y: 60, w: 122, h: 44, label: "Lambdaなどの\n実行ロール", kind: "compute" },
      { id: "res", x: 218, y: 56, w: 122, h: 56, label: "S3バケットなど\n（リソースベースの\nポリシー）", kind: "storage" },
      { id: "role", x: 218, y: 184, w: 122, h: 56, label: "アカウントBの\nロール\n（信頼ポリシー）", kind: "service" },
    ],
    edges: [
      { from: "princ", to: "res", label: "① そのままアクセス", lx: 180, ly: 70 },
      { from: "princ", to: "role", label: "② AssumeRole", lx: 132, ly: 168 },
      { from: "role", to: "res", dashed: true, label: "ロールの\n権限で操作", lx: 306, ly: 148 },
    ],
    caption: "① リソースベースのポリシーで相手のプリンシパルを許可する方式。リソース側とプリンシパル側（自分のアカウントのIAMポリシー）の両方で許可が必要で、コードを変えずに実行ロールの認証情報のまま使える。② 相手のアカウントのロールを引き受ける方式。AssumeRoleを呼ぶ処理が必要になる。SSE-KMSで暗号化したオブジェクトには、キーポリシーでの許可も要る。",
    sources: [
      "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies-cross-account-resource-access.html",
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingKMSEncryption.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "org.scp-scope": {
    title: "SCP（サービスコントロールポリシー）が効く範囲",
    width: 360, height: 250,
    areas: [
      { x: 6, y: 24, w: 348, h: 218, label: "組織（AWS Organizations）", kind: "plain" },
    ],
    nodes: [
      { id: "mgmt", x: 18, y: 56, w: 140, h: 48, label: "管理アカウントの\nユーザー・ロール", kind: "external" },
      { id: "scp", x: 202, y: 56, w: 140, h: 48, label: "SCP\n（OUやアカウントに適用）", kind: "service" },
      { id: "m1", x: 18, y: 168, w: 150, h: 60, label: "メンバーアカウントの\nIAMユーザー・ロール\n（ルートユーザーも）", kind: "compute" },
      { id: "m2", x: 192, y: 168, w: 150, h: 60, label: "サービスに\nリンクされたロール", kind: "external" },
    ],
    edges: [
      { from: "scp", to: "mgmt", dashed: true, label: "効かない", lx: 180, ly: 66 },
      { from: "scp", to: "m1", thick: true, label: "権限を制限", lx: 158, ly: 136 },
      { from: "scp", to: "m2", dashed: true, label: "制限できない", lx: 300, ly: 138 },
    ],
    caption: "SCPは組織のメンバーアカウントのIAMユーザーとロール（メンバーアカウントのルートユーザーを含む）の権限を制限する。管理アカウントのユーザーやロールには効かず、サービスにリンクされたロールの操作も制限できない。",
    sources: [
      "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "vpc.security-group-vs-nacl": {
    title: "ネットワークACLとセキュリティグループの位置",
    width: 360, height: 260,
    areas: [
      { x: 66, y: 24, w: 288, h: 228, label: "VPC", kind: "vpc" },
      { x: 112, y: 52, w: 234, h: 190, label: "サブネット", kind: "private" },
      { x: 172, y: 80, w: 166, h: 152, label: "セキュリティグループ", kind: "plain" },
    ],
    nodes: [
      { id: "src", x: 4, y: 112, w: 56, h: 48, label: "通信元", kind: "external" },
      { id: "nacl", x: 82, y: 102, w: 64, h: 68, label: "ネット\nワーク\nACL", kind: "network" },
      { id: "ec2", x: 214, y: 112, w: 90, h: 48, label: "EC2", kind: "compute" },
      { id: "n1", x: 72, y: 184, w: 92, h: 58, label: "ステートレス\n許可と拒否\n応答も要許可", kind: "external" },
      { id: "n2", x: 184, y: 172, w: 146, h: 52, label: "ステートフル\n許可ルールのみ\n応答は自動で許可", kind: "external" },
    ],
    edges: [
      { from: "src", to: "nacl" },
      { from: "nacl", to: "ec2" },
    ],
    caption: "ネットワークACLはサブネット単位のステートレスなファイアウォールで、許可と拒否のルールをルール番号の小さい順に評価する。応答のアウトバウンド（エフェメラルポート）も明示的に許可が要る。特定のIP範囲を明示的に拒否するならこちら。セキュリティグループはインスタンス単位のステートフルなファイアウォールで、許可ルールだけを書き、応答の通信は自動的に許可される。",
    sources: [
      "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "cloudfront.origin-access-control": {
    title: "OACでS3へのアクセスをCloudFront経由だけにする",
    width: 360, height: 200,
    nodes: [
      { id: "user", x: 6, y: 50, w: 70, h: 44, label: "利用者", kind: "external" },
      { id: "cf", x: 124, y: 50, w: 100, h: 44, label: "CloudFront", kind: "network" },
      { id: "s3", x: 262, y: 50, w: 92, h: 44, label: "S3バケット\n（非公開）", kind: "storage" },
    ],
    edges: [
      { from: "user", to: "cf" },
      { from: "cf", to: "s3", thick: true, label: "OAC", lx: 243, ly: 38 },
      { from: "user", to: "s3", dashed: true, via: [[41, 160], [308, 160]], label: "直接のアクセスは拒否される", lx: 175, ly: 150 },
    ],
    caption: "CloudFront側でアクセスを制御しても、S3への直接アクセスを塞がなければ迂回される。OACを使い、バケットポリシーでCloudFrontのサービスプリンシパル（そのディストリビューション）からのアクセスだけを許可する。S3のパブリックアクセスブロックは公開を防ぐ設定で、CloudFront経由に限定する仕組みではない。",
    sources: [
      "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html",
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "sqs.dead-letter-queue": {
    title: "SQSのデッドレターキューとリドライブ",
    width: 360, height: 230,
    nodes: [
      { id: "prod", x: 6, y: 40, w: 70, h: 40, label: "送信側", kind: "compute" },
      { id: "q", x: 116, y: 40, w: 116, h: 40, label: "ソースのキュー", kind: "service" },
      { id: "cons", x: 270, y: 34, w: 84, h: 52, label: "受信側\n（処理に\n失敗）", kind: "compute" },
      { id: "dlq", x: 116, y: 170, w: 116, h: 44, label: "デッドレター\nキュー", kind: "service" },
    ],
    edges: [
      { from: "prod", to: "q" },
      { from: "q", to: "cons", both: true, label: "受信", ly: 30 },
      { from: "q", to: "dlq", thick: true, label: "最大受信数\n（maxReceiveCount）\nを超えたら移動", lx: 236, ly: 126 },
      { from: "dlq", to: "q", dashed: true, via: [[40, 192], [40, 104], [150, 104]], label: "原因を直したら\nリドライブで戻す", lx: 70, ly: 146 },
    ],
    caption: "リドライブポリシーの最大受信数（maxReceiveCount）は、受信側がソースのキューからメッセージを受信できる回数で、これを超えたメッセージはデッドレターキューに移されて隔離される。小さすぎると、一時的な失敗だけの正常なメッセージまで移ってしまう。原因を修正したら、デッドレターキューのリドライブでソースのキューに戻せる。",
    sources: [
      "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "dr.strategies": {
    title: "災害対策の4つの戦略",
    width: 360, height: 220,
    nodes: [
      { id: "br", x: 6, y: 30, w: 82, h: 74, label: "バックアップ\nと復元", kind: "storage" },
      { id: "pl", x: 96, y: 30, w: 82, h: 74, label: "パイロット\nライト\nデータ複製・\n中核は停止", kind: "service" },
      { id: "ws", x: 186, y: 30, w: 82, h: 74, label: "ウォーム\nスタンバイ\n縮小版が\n稼働", kind: "service" },
      { id: "ms", x: 276, y: 30, w: 78, h: 74, label: "マルチ\nサイト\nアクティブ/\nアクティブ", kind: "compute" },
      { id: "rto", x: 6, y: 132, w: 348, h: 28, label: "RTO・RPO：長い　→→→　短い", kind: "external" },
      { id: "cost", x: 6, y: 174, w: 348, h: 28, label: "平常時のコスト：低い　→→→　高い", kind: "external" },
    ],
    edges: [
      { from: "br", to: "pl" },
      { from: "pl", to: "ws" },
      { from: "ws", to: "ms" },
    ],
    caption: "右の戦略ほどRTO・RPOが短くなり、コストが高くなる。要件を満たす中で最も安い戦略を選ぶ。パイロットライトは別のリージョンにデータを複製し、中核の構成を用意するが、アプリケーションは停止しておく。ウォームスタンバイは縮小版の構成を稼働させておく。",
    sources: [
      "https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "aurora.global-database": {
    title: "Auroraグローバルデータベース",
    width: 360, height: 250,
    areas: [
      { x: 6, y: 24, w: 168, h: 218, label: "プライマリリージョン", kind: "aws" },
      { x: 186, y: 24, w: 168, h: 218, label: "セカンダリリージョン", kind: "aws" },
    ],
    nodes: [
      { id: "w", x: 22, y: 52, w: 136, h: 46, label: "プライマリクラスター\n（読み書き）", kind: "db" },
      { id: "st1", x: 22, y: 178, w: 136, h: 44, label: "ストレージ", kind: "storage" },
      { id: "r", x: 202, y: 52, w: 136, h: 46, label: "セカンダリクラスター\n（読み取り）", kind: "db" },
      { id: "st2", x: 202, y: 178, w: 136, h: 44, label: "ストレージ", kind: "storage" },
    ],
    edges: [
      { from: "w", to: "st1", both: true },
      { from: "r", to: "st2", both: true },
      { from: "st1", to: "st2", thick: true, label: "ストレージ層で複製\n通常1秒未満の遅延", lx: 180, ly: 150 },
    ],
    caption: "ストレージ層で専用のインフラを使ってリージョン間を複製し、通常1秒未満の遅延でセカンダリリージョンに読み取り可能なクラスターを用意する。障害時は、セカンダリを数分以内にプライマリへ切り替えられる。書き込み転送を使ってもセカンダリへの書き込みはプライマリで処理されるので、マルチアクティブではない（どのリージョンでも書き込めるのはDynamoDBグローバルテーブル）。",
    sources: [
      "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html",
      "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database-disaster-recovery.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "lambda.event-source-mapping": {
    title: "Lambdaのイベントソースマッピング",
    width: 360, height: 210,
    nodes: [
      { id: "src", x: 6, y: 40, w: 92, h: 70, label: "SQS\nKinesis\nDynamoDB\nStreams", kind: "service" },
      { id: "esm", x: 130, y: 40, w: 110, h: 70, label: "イベントソース\nマッピング\n（ポーラーが\n読み取る）", kind: "network" },
      { id: "fn", x: 272, y: 48, w: 82, h: 54, label: "Lambda\n関数", kind: "compute" },
      { id: "filt", x: 130, y: 150, w: 110, h: 50, label: "フィルター条件に\n合わないものは\n呼び出さない", kind: "external" },
    ],
    edges: [
      { from: "src", to: "esm", label: "読み取り", ly: 30 },
      { from: "esm", to: "fn", label: "バッチで\n呼び出し", lx: 256, ly: 24 },
      { from: "esm", to: "filt", dashed: true },
    ],
    caption: "イベントソースマッピングは、SQS・Kinesis・DynamoDB Streamsなどのキューやストリームからレコードを読み取り（イベントポーラーがポーリングする）、まとめて（バッチで）関数を呼び出す。フィルター条件に合わないレコードでは関数が呼び出されない。失敗したレコードの扱いも設定しておく。",
    sources: [
      "https://docs.aws.amazon.com/lambda/latest/dg/invocation-eventsourcemapping.html",
      "https://docs.aws.amazon.com/lambda/latest/dg/invocation-eventfiltering.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "cognito.user-pool-vs-identity-pool": {
    title: "CognitoのユーザープールとIDプール",
    width: 360, height: 210,
    nodes: [
      { id: "user", x: 6, y: 20, w: 76, h: 52, label: "アプリの\n利用者", kind: "external" },
      { id: "up", x: 114, y: 20, w: 132, h: 52, label: "ユーザープール\nログイン・MFA\n→ JWTを発行", kind: "service" },
      { id: "api", x: 276, y: 20, w: 78, h: 52, label: "アプリ・\nAPI", kind: "compute" },
      { id: "ip", x: 114, y: 140, w: 132, h: 52, label: "IDプール\nトークンを交換\n→ 一時的な認証情報", kind: "service" },
      { id: "aws", x: 276, y: 140, w: 78, h: 52, label: "S3などの\nAWS\nサービス", kind: "storage" },
    ],
    edges: [
      { from: "user", to: "up", label: "サインイン", ly: 12, lx: 98 },
      { from: "up", to: "api", label: "JWT", ly: 36, lx: 261 },
      { from: "up", to: "ip", label: "トークン", lx: 214, ly: 106 },
      { from: "ip", to: "aws" },
    ],
    caption: "ユーザープールは会員登録・ログイン・MFA・ソーシャルログインなどを提供するユーザーディレクトリで、JWTを発行する。IDプールは信頼できるトークン（ユーザープールなどのもの）を、AWSの一時的で権限を絞った認証情報に交換する。アプリからAWSサービスを直接操作させるならIDプールが要る。ユーザープールのユーザーをS3のバケットポリシーなどのプリンシパルに直接指定することはできない。",
    sources: [
      "https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "elb.tls-termination": {
    title: "ロードバランサーでのTLS終端とパススルー",
    width: 360, height: 230,
    areas: [
      { x: 2, y: 4, w: 356, h: 100, label: "ロードバランサーで終端", kind: "plain" },
      { x: 2, y: 120, w: 356, h: 100, label: "パススルー（途中で復号しない）", kind: "plain" },
    ],
    nodes: [
      { id: "c1", x: 10, y: 42, w: 70, h: 44, label: "クライアント", kind: "external" },
      { id: "lb1", x: 122, y: 36, w: 116, h: 56, label: "ALB（HTTPS）\nNLB（TLS）\nここで復号", kind: "network" },
      { id: "t1", x: 280, y: 42, w: 70, h: 44, label: "ターゲット", kind: "compute" },
      { id: "c2", x: 10, y: 158, w: 70, h: 44, label: "クライアント", kind: "external" },
      { id: "lb2", x: 122, y: 152, w: 116, h: 56, label: "NLB（TCP）\nそのまま転送", kind: "network" },
      { id: "t2", x: 280, y: 152, w: 70, h: 56, label: "ターゲット\nでTLSを\n終端", kind: "compute" },
    ],
    edges: [
      { from: "c1", to: "lb1", label: "暗号化", ly: 54 },
      { from: "lb1", to: "t1" },
      { from: "c2", to: "lb2", thick: true, label: "暗号化", ly: 160 },
      { from: "lb2", to: "t2", thick: true, label: "暗号化", ly: 160 },
    ],
    caption: "ALBのHTTPSリスナーやNLBのTLSリスナーは、ロードバランサーでTLSを復号する（ターゲットへ再暗号化しても、一度は復号する）。ACMの証明書はこの場合に使う。途中で復号させない要件なら、NLBのTCPリスナー（443番ポート）で暗号化したまま転送し、ターゲットでTLSを終端する。",
    sources: [
      "https://docs.aws.amazon.com/elasticloadbalancing/latest/network/load-balancer-listeners.html",
      "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/create-https-listener.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "vpc.peering-vs-transit-gateway": {
    title: "VPCピアリングとTransit Gateway",
    width: 360, height: 240,
    areas: [
      { x: 2, y: 4, w: 174, h: 230, label: "VPCピアリング（1対1）", kind: "plain" },
      { x: 184, y: 4, w: 174, h: 230, label: "Transit Gateway（ハブ）", kind: "plain" },
    ],
    nodes: [
      { id: "a", x: 60, y: 40, w: 60, h: 32, label: "VPC A", kind: "network" },
      { id: "b", x: 12, y: 170, w: 60, h: 32, label: "VPC B", kind: "network" },
      { id: "c", x: 108, y: 170, w: 60, h: 32, label: "VPC C", kind: "network" },
      { id: "tgw", x: 226, y: 104, w: 90, h: 40, label: "Transit\nGateway", kind: "network" },
      { id: "d", x: 192, y: 34, w: 60, h: 32, label: "VPC", kind: "network" },
      { id: "e", x: 290, y: 34, w: 60, h: 32, label: "VPC", kind: "network" },
      { id: "f", x: 192, y: 182, w: 60, h: 32, label: "VPC", kind: "network" },
      { id: "g", x: 290, y: 182, w: 60, h: 32, label: "VPC", kind: "network" },
    ],
    edges: [
      { from: "a", to: "b", both: true },
      { from: "a", to: "c", both: true },
      { from: "b", to: "c", dashed: true, label: "Aを経由できない\n（別にピアリングが必要）", lx: 90, ly: 218 },
      { from: "d", to: "tgw", both: true },
      { from: "e", to: "tgw", both: true },
      { from: "f", to: "tgw", both: true },
      { from: "g", to: "tgw", both: true },
    ],
    caption: "VPCピアリングは2つのVPCを直接つなぎ、データ処理料金はかからない。推移的な接続はできない（BとCはAを経由して通信できない）。CIDRが重複しないことが前提。Transit Gatewayは多数のVPCをハブに集約してつなげるが、データ処理料金がかかる。大量のデータをやり取りする特定のVPCの組み合わせだけピアリングにすると費用を減らせる。",
    sources: [
      "https://docs.aws.amazon.com/vpc/latest/peering/vpc-peering-basics.html",
      "https://docs.aws.amazon.com/vpc/latest/peering/what-is-vpc-peering.html",
      "https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "vpc.nat-gateway-vs-nat-instance": {
    title: "NAT Gateway と VPCエンドポイントの通り道",
    width: 360,
    height: 270,
    areas: [
      {x: 6, y: 24, w: 262, h: 238, label: "VPC", kind: "vpc"},
      {x: 16, y: 48, w: 242, h: 76, label: "パブリックサブネット", kind: "public"},
      {x: 16, y: 150, w: 242, h: 102, label: "プライベートサブネット", kind: "private"},
    ],
    nodes: [
      {id: "nat", x: 30, y: 74, w: 110, h: 40, label: "NAT Gateway", kind: "network"},
      {id: "igw", x: 156, y: 74, w: 96, h: 40, label: "インターネット\nゲートウェイ", kind: "network"},
      {id: "ec2", x: 30, y: 190, w: 90, h: 40, label: "EC2", kind: "compute"},
      {id: "vpce", x: 150, y: 186, w: 100, h: 48, label: "VPC\nエンドポイント", kind: "endpoint"},
      {id: "inet", x: 284, y: 74, w: 70, h: 40, label: "インター\nネット", kind: "external"},
      {id: "svc", x: 284, y: 186, w: 70, h: 48, label: "AWSの\nサービス", kind: "service"},
    ],
    edges: [
      {from: "ec2", to: "nat", label: "インターネット向け", lx: 76, ly: 140},
      {from: "nat", to: "igw"},
      {from: "igw", to: "inet"},
      {from: "ec2", to: "vpce"},
      {from: "vpce", to: "svc", label: "AWS内で完結", lx: 300, ly: 248},
    ],
    caption: "NAT Gatewayはパブリックサブネットに置き、プライベートサブネットのインスタンスはNAT Gateway経由でインターネットに出る。NAT Gatewayはマネージドで可用性が高く、NATインスタンスは自前のEC2で運用負荷がかかる。どちらもインターネット向けの経路なので、AWSのサービスへの通信をインターネットに出さないならVPCエンドポイントを使う。",
    sources: [
      "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-comparison.html",
      "https://docs.aws.amazon.com/vpc/latest/privatelink/what-is-privatelink.html",
      "https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-scenarios.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "privatelink.endpoint-services": {
    title: "PrivateLinkでサービスを提供する",
    width: 360,
    height: 240,
    areas: [
      {x: 6, y: 24, w: 160, h: 208, label: "利用側のVPC", kind: "vpc"},
      {x: 194, y: 24, w: 160, h: 208, label: "提供側のVPC", kind: "vpc"},
    ],
    nodes: [
      {id: "app", x: 22, y: 56, w: 128, h: 40, label: "アプリケーション", kind: "compute"},
      {id: "ep", x: 22, y: 150, w: 128, h: 48, label: "インターフェース\nVPCエンドポイント", kind: "endpoint"},
      {id: "nlb", x: 210, y: 150, w: 128, h: 48, label: "NLB\n（エンドポイントサービス）", kind: "network"},
      {id: "svc", x: 210, y: 56, w: 128, h: 40, label: "提供するサービス", kind: "compute"},
    ],
    edges: [
      {from: "app", to: "ep"},
      {from: "ep", to: "nlb", thick: true, label: "PrivateLink", lx: 180, ly: 140},
      {from: "nlb", to: "svc"},
    ],
    caption: "提供側はNLB（またはGWLB）を使ったエンドポイントサービスを公開し、利用側はインターフェースVPCエンドポイントで接続する。提供側は利用者への許可と、接続要求の承認（手動・自動）を設定できる。NLBを使う第三者サービスとの接続では、CIDRが重複していても接続できる（Transit Gatewayは重複したCIDRのVPC間をルーティングできない）。",
    sources: [
      "https://docs.aws.amazon.com/vpc/latest/privatelink/create-endpoint-service.html",
      "https://docs.aws.amazon.com/prescriptive-guidance/latest/integrate-third-party-services/architecture-1.html",
      "https://docs.aws.amazon.com/vpc/latest/tgw/tgw-vpc-attachments.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "route53.routing-policies": {
    title: "Route 53の主なルーティングポリシー",
    width: 360,
    height: 300,
    areas: [
      {x: 2, y: 4, w: 356, h: 92, label: "フェイルオーバー（アクティブ-パッシブ）", kind: "plain"},
      {x: 2, y: 104, w: 356, h: 92, label: "レイテンシーベース", kind: "plain"},
      {x: 2, y: 204, w: 356, h: 92, label: "加重", kind: "plain"},
    ],
    nodes: [
      {id: "r1", x: 10, y: 40, w: 72, h: 40, label: "Route 53", kind: "network"},
      {id: "p", x: 128, y: 28, w: 100, h: 26, label: "プライマリ", kind: "compute"},
      {id: "s", x: 128, y: 62, w: 100, h: 26, label: "セカンダリ", kind: "external"},
      {id: "n1", x: 246, y: 30, w: 106, h: 56, label: "平常時は片方\n障害時に自動で\n切り替え", kind: "external"},
      {id: "r2", x: 10, y: 140, w: 72, h: 40, label: "Route 53", kind: "network"},
      {id: "ra", x: 128, y: 128, w: 100, h: 26, label: "リージョンA", kind: "compute"},
      {id: "rb", x: 128, y: 162, w: 100, h: 26, label: "リージョンB", kind: "compute"},
      {id: "n2", x: 246, y: 130, w: 106, h: 56, label: "平常時から\n両方で処理し\n近い方へ", kind: "external"},
      {id: "r3", x: 10, y: 240, w: 72, h: 40, label: "Route 53", kind: "network"},
      {id: "wa", x: 128, y: 228, w: 100, h: 26, label: "70%", kind: "compute"},
      {id: "wb", x: 128, y: 262, w: 100, h: 26, label: "30%", kind: "compute"},
      {id: "n3", x: 246, y: 230, w: 106, h: 56, label: "割合で振り分け\nDNSキャッシュの\n影響を受ける", kind: "external"},
    ],
    edges: [
      {from: "r1", to: "p"},
      {from: "r1", to: "s", dashed: true},
      {from: "r2", to: "ra"},
      {from: "r2", to: "rb"},
      {from: "r3", to: "wa"},
      {from: "r3", to: "wb"},
    ],
    caption: "フェイルオーバーは平常時に片方だけを使い、障害時に自動で切り替える。レイテンシーベースは平常時から複数のリージョンで処理し、近い（レイテンシーの低い）方へ送る。加重は割合で振り分けるが、DNSキャッシュの影響を受ける（ALBの加重ターゲットグループならキャッシュの影響なく即座に割合を変えられる）。ほかに位置情報や複数値回答などのポリシーもある。",
    sources: [
      "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html",
      "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/rule-action-types.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "cloudfront.origin-failover": {
    title: "CloudFrontのオリジンフェイルオーバー",
    width: 360,
    height: 200,
    areas: [
      {x: 214, y: 24, w: 140, h: 168, label: "オリジングループ", kind: "plain"},
    ],
    nodes: [
      {id: "user", x: 6, y: 86, w: 66, h: 40, label: "利用者", kind: "external"},
      {id: "cf", x: 96, y: 86, w: 100, h: 40, label: "CloudFront", kind: "network"},
      {id: "pri", x: 226, y: 52, w: 116, h: 40, label: "プライマリ\nオリジン", kind: "storage"},
      {id: "sec", x: 226, y: 136, w: 116, h: 40, label: "セカンダリ\nオリジン", kind: "storage"},
    ],
    edges: [
      {from: "user", to: "cf"},
      {from: "cf", to: "pri", label: "①", lx: 206, ly: 70},
      {from: "cf", to: "sec", dashed: true, label: "② 指定のステータス\nコードなら送り直す", lx: 140, ly: 160},
    ],
    caption: "プライマリとセカンダリのオリジンでオリジングループを作る。プライマリが指定したステータスコード（503・504を指定すれば接続の失敗やタイムアウトも含む）を返すと、CloudFrontは同じリクエストをセカンダリに送り直す。対象はGET・HEAD・OPTIONSのリクエストだけ。セカンダリのデータを最新に保つ仕組み（S3のクロスリージョンレプリケーションなど）と組み合わせる。",
    sources: [
      "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/high_availability_origin_failover.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "transit-gateway.use-cases": {
    title: "Transit Gatewayはネットワークのハブ",
    width: 360,
    height: 230,
    nodes: [
      {id: "tgw", x: 130, y: 88, w: 100, h: 44, label: "Transit\nGateway", kind: "network"},
      {id: "v1", x: 10, y: 20, w: 80, h: 34, label: "VPC", kind: "network"},
      {id: "v2", x: 10, y: 93, w: 80, h: 34, label: "VPC", kind: "network"},
      {id: "v3", x: 10, y: 166, w: 80, h: 34, label: "VPC", kind: "network"},
      {id: "onp", x: 270, y: 82, w: 84, h: 56, label: "オンプレミス\nの\nネットワーク", kind: "external"},
      {id: "note", x: 130, y: 166, w: 128, h: 46, label: "CIDRが重複する\nVPC間は不可", kind: "external"},
    ],
    edges: [
      {from: "v1", to: "tgw", both: true},
      {from: "v2", to: "tgw", both: true},
      {from: "v3", to: "tgw", both: true},
      {from: "tgw", to: "onp", both: true},
    ],
    caption: "Transit Gatewayは、VPCとオンプレミスのネットワークをつなぐハブ。アタッチメントと、処理したトラフィックに料金がかかる。CIDRが同一または重複するVPC間のルーティングには対応しない（PrivateLinkを使う第三者サービスとの接続なら重複に対応できる）。",
    sources: [
      "https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html",
      "https://docs.aws.amazon.com/vpc/latest/tgw/tgw-vpc-attachments.html",
      "https://docs.aws.amazon.com/prescriptive-guidance/latest/integrate-third-party-services/architecture-1.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "vpc.route-table-longest-prefix": {
    title: "ルートの選び方（最長プレフィックス一致）の例",
    width: 360,
    height: 190,
    areas: [
      {x: 160, y: 4, w: 198, h: 180, label: "ルートテーブル（例）", kind: "plain"},
    ],
    nodes: [
      {id: "pkt", x: 6, y: 72, w: 110, h: 44, label: "宛先\n10.1.5.10", kind: "external"},
      {id: "r1", x: 170, y: 32, w: 180, h: 36, label: "10.1.0.0/16 → ピアリング", kind: "network"},
      {id: "r2", x: 170, y: 82, w: 180, h: 36, label: "10.1.5.0/24 → TGW", kind: "endpoint"},
      {id: "r3", x: 170, y: 132, w: 180, h: 36, label: "0.0.0.0/0 → NAT", kind: "network"},
    ],
    edges: [
      {from: "pkt", to: "r1", dashed: true},
      {from: "pkt", to: "r2", thick: true, label: "選ばれる", lx: 140, ly: 88},
      {from: "pkt", to: "r3", dashed: true},
    ],
    caption: "例：宛先10.1.5.10には3つのルートがすべて一致するが、最も具体的な（プレフィックスが最も長い）10.1.5.0/24のルートが選ばれる。ピアリングしたVPC間の通信には、両側のサブネットのルートテーブルに経路が要る。Transit Gatewayのアタッチメントでも、ルートテーブルの設定が必要。",
    sources: [
      "https://docs.aws.amazon.com/vpc/latest/userguide/route-tables-priority.html",
      "https://docs.aws.amazon.com/vpc/latest/peering/vpc-peering-routing.html",
      "https://docs.aws.amazon.com/vpc/latest/tgw/tgw-vpc-attachments.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "elb.listener-rules": {
    title: "ALBのリスナールールで振り分ける",
    width: 360,
    height: 220,
    nodes: [
      {id: "alb", x: 6, y: 82, w: 84, h: 56, label: "ALB\nリスナー\nルール", kind: "network"},
      {id: "t1", x: 204, y: 14, w: 150, h: 40, label: "ターゲットグループA", kind: "compute"},
      {id: "t2", x: 204, y: 90, w: 150, h: 40, label: "ターゲットグループB", kind: "compute"},
      {id: "t3", x: 204, y: 166, w: 150, h: 40, label: "ターゲットグループC", kind: "compute"},
    ],
    edges: [
      {from: "alb", to: "t1", label: "パス /api/*", lx: 140, ly: 34},
      {from: "alb", to: "t2", label: "パス /img/*", lx: 150, ly: 100},
      {from: "alb", to: "t3", label: "ホスト名\nadmin.example.com", lx: 132, ly: 196},
    ],
    caption: "ALBのリスナールールでは、URLのパス・ホスト名・ヘッダーなどの条件ごとに、別のターゲットグループにリクエストを転送できる（パスごとに別のマイクロサービスへ振り分けるなど）。条件に一致したリクエストを送る仕組みなので、全体の一定割合を送るなら、転送アクションの加重ターゲットグループを使う。",
    sources: [
      "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/rule-condition-types.html",
      "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/rule-action-types.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "elb.cross-zone-load-balancing": {
    title: "クロスゾーン負荷分散",
    width: 360,
    height: 230,
    areas: [
      {x: 6, y: 74, w: 168, h: 148, label: "AZ A", kind: "az"},
      {x: 186, y: 74, w: 168, h: 148, label: "AZ B", kind: "az"},
    ],
    nodes: [
      {id: "cl", x: 130, y: 14, w: 100, h: 34, label: "クライアント", kind: "external"},
      {id: "n1", x: 40, y: 98, w: 100, h: 34, label: "LBのノード", kind: "network"},
      {id: "n2", x: 220, y: 98, w: 100, h: 34, label: "LBのノード", kind: "network"},
      {id: "a1", x: 36, y: 172, w: 44, h: 34, label: "EC2", kind: "compute"},
      {id: "a2", x: 100, y: 172, w: 44, h: 34, label: "EC2", kind: "compute"},
      {id: "b1", x: 194, y: 172, w: 36, h: 34, label: "EC2", kind: "compute"},
      {id: "b2", x: 234, y: 172, w: 36, h: 34, label: "EC2", kind: "compute"},
      {id: "b3", x: 274, y: 172, w: 36, h: 34, label: "EC2", kind: "compute"},
      {id: "b4", x: 314, y: 172, w: 36, h: 34, label: "EC2", kind: "compute"},
    ],
    edges: [
      {from: "cl", to: "n1"},
      {from: "cl", to: "n2"},
      {from: "n1", to: "a1"},
      {from: "n1", to: "a2"},
      {from: "n1", to: "b1"},
      {from: "n1", to: "b2"},
      {from: "n1", to: "b3"},
      {from: "n1", to: "b4"},
    ],
    caption: "クロスゾーン負荷分散を有効にすると、各AZのロードバランサーのノードが、自分のAZだけでなくすべての有効なAZのターゲットにリクエストを分散する（図はAZ Aのノードの例。AZ Bのノードも同じ）。AZごとのターゲット数の偏りによる負荷の偏りを解消できる。ALBでは既定で有効。接続の切断や登録解除の遅延とは関係ない。",
    sources: [
      "https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "global-accelerator.vs-cloudfront": {
    title: "Global AcceleratorとCloudFront",
    width: 360,
    height: 240,
    areas: [
      {x: 2, y: 4, w: 356, h: 112, label: "Global Accelerator", kind: "plain"},
      {x: 2, y: 124, w: 356, h: 112, label: "CloudFront", kind: "plain"},
    ],
    nodes: [
      {id: "u1", x: 10, y: 44, w: 70, h: 40, label: "利用者", kind: "external"},
      {id: "ga", x: 110, y: 38, w: 110, h: 52, label: "2つの静的な\nエニーキャストIP", kind: "network"},
      {id: "e1", x: 262, y: 28, w: 90, h: 30, label: "エンドポイント", kind: "compute"},
      {id: "e2", x: 262, y: 74, w: 90, h: 30, label: "エンドポイント", kind: "external"},
      {id: "u2", x: 10, y: 164, w: 70, h: 40, label: "利用者", kind: "external"},
      {id: "cf", x: 110, y: 158, w: 110, h: 52, label: "エッジで\nキャッシュ・配信", kind: "network"},
      {id: "o", x: 262, y: 164, w: 90, h: 40, label: "オリジン", kind: "storage"},
    ],
    edges: [
      {from: "u1", to: "ga", label: "TCP・UDP", lx: 95, ly: 36},
      {from: "ga", to: "e1"},
      {from: "ga", to: "e2", dashed: true, label: "異常なら\n切り離す", lx: 240, ly: 104},
      {from: "u2", to: "cf", label: "HTTP/HTTPS", lx: 95, ly: 156},
      {from: "cf", to: "o"},
    ],
    caption: "Global Acceleratorは、2つの静的なエニーキャストIPアドレスでAWSのグローバルネットワークを経由させ、TCP・UDPの通信を安定させる。異常なエンドポイントを1分未満で検出して切り離し、固定IPのまま切り替わる（Route 53の振り分けはDNSキャッシュに左右される）。CloudFrontは、HTTP/HTTPSのキャッシュ可能なコンテンツと動的なコンテンツを配信するCDN。",
    sources: [
      "https://docs.aws.amazon.com/global-accelerator/latest/dg/what-is-global-accelerator.html",
      "https://aws.amazon.com/global-accelerator/faqs/",
    ],
    verifiedOn: "2026-12-23",
  },

  "vpc.gateway-endpoint-scope": {
    title: "オンプレミスから使えるエンドポイント",
    width: 360,
    height: 240,
    areas: [
      {x: 6, y: 24, w: 92, h: 208, label: "オンプレミス", kind: "onprem"},
      {x: 136, y: 24, w: 136, h: 208, label: "VPC", kind: "vpc"},
    ],
    nodes: [
      {id: "srv", x: 14, y: 110, w: 76, h: 40, label: "サーバー", kind: "compute"},
      {id: "gwe", x: 148, y: 60, w: 112, h: 44, label: "ゲートウェイ\nエンドポイント", kind: "endpoint"},
      {id: "ife", x: 148, y: 160, w: 112, h: 48, label: "インターフェース\nエンドポイント", kind: "endpoint"},
      {id: "s3", x: 292, y: 110, w: 62, h: 44, label: "S3", kind: "service"},
    ],
    edges: [
      {from: "srv", to: "gwe", dashed: true, label: "× 使えない", lx: 112, ly: 70},
      {from: "srv", to: "ife", thick: true, label: "VPN・Direct\nConnect経由", lx: 112, ly: 196},
      {from: "gwe", to: "s3"},
      {from: "ife", to: "s3"},
    ],
    caption: "S3やDynamoDBのゲートウェイエンドポイントは、VPC内のリソースからの通信に使うもので、オンプレミスからVPNやDirect Connect経由では使えない。オンプレミスからはインターフェースエンドポイントを使う。",
    sources: [
      "https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html",
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/privatelink-interface-endpoints.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "vpc.interface-endpoint-private-dns": {
    title: "インターフェースエンドポイントとプライベートDNS",
    width: 360,
    height: 230,
    areas: [
      {x: 6, y: 24, w: 260, h: 200, label: "VPC", kind: "vpc"},
      {x: 16, y: 48, w: 240, h: 166, label: "サブネット", kind: "private"},
    ],
    nodes: [
      {id: "app", x: 28, y: 72, w: 100, h: 40, label: "アプリ", kind: "compute"},
      {id: "eni", x: 140, y: 146, w: 106, h: 56, label: "エンドポイントの\nENI\n（プライベートIP）", kind: "endpoint"},
      {id: "sg", x: 26, y: 156, w: 100, h: 46, label: "ENIのSGで\nHTTPSを許可", kind: "external"},
      {id: "svc", x: 284, y: 146, w: 70, h: 56, label: "AWSの\nサービス", kind: "service"},
    ],
    edges: [
      {from: "app", to: "eni", label: "標準のDNS名のまま\n→ ENIのIPに解決", lx: 192, ly: 96},
      {from: "eni", to: "svc"},
    ],
    caption: "インターフェースエンドポイントを作ると、指定したサブネットごとにプライベートIPアドレスを持つENIが作られ、セキュリティグループ（SG）を関連付けられる。プライベートDNSを有効にすると、サービスの標準（パブリック）のDNS名のままリクエストでき、ENIのプライベートIPアドレスに解決されるので、コードを変えずに使える。",
    sources: [
      "https://docs.aws.amazon.com/vpc/latest/privatelink/privatelink-access-aws-services.html",
      "https://docs.aws.amazon.com/vpc/latest/privatelink/create-interface-endpoint.html",
      "https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "messaging.fanout-pattern": {
    title: "SNSとSQSによるファンアウト",
    width: 360,
    height: 220,
    nodes: [
      {id: "sns", x: 6, y: 86, w: 80, h: 48, label: "SNS\nトピック", kind: "service"},
      {id: "q1", x: 128, y: 20, w: 104, h: 40, label: "SQSキュー A", kind: "service"},
      {id: "q2", x: 128, y: 90, w: 104, h: 40, label: "SQSキュー B", kind: "service"},
      {id: "q3", x: 128, y: 160, w: 104, h: 40, label: "SQSキュー C", kind: "service"},
      {id: "c1", x: 268, y: 20, w: 86, h: 40, label: "サービス A", kind: "compute"},
      {id: "c2", x: 268, y: 90, w: 86, h: 40, label: "サービス B", kind: "compute"},
      {id: "c3", x: 268, y: 160, w: 86, h: 40, label: "サービス C", kind: "compute"},
    ],
    edges: [
      {from: "sns", to: "q1"},
      {from: "sns", to: "q2"},
      {from: "sns", to: "q3"},
      {from: "q1", to: "c1"},
      {from: "q2", to: "c2"},
      {from: "q3", to: "c3"},
    ],
    caption: "SNSトピックから受信側ごとの専用のSQSキューに配信すると、各受信側がすべてのメッセージを自分のペースで処理でき、ある受信側の遅れや停止がほかに影響しない。1つのキューを共有すると、各メッセージは1つのコンシューマーにしか届かない。処理済みのメッセージは削除されるので、読み直しが必要ならKinesis Data Streamsを検討する。",
    sources: [
      "https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html",
      "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html",
      "https://docs.aws.amazon.com/streams/latest/dev/introduction.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "messaging.sns-vs-sqs": {
    title: "SNS（プッシュ）とSQS（プル）",
    width: 360,
    height: 210,
    areas: [
      {x: 2, y: 4, w: 356, h: 96, label: "SNS（プッシュ）", kind: "plain"},
      {x: 2, y: 108, w: 356, h: 96, label: "SQS（プル）", kind: "plain"},
    ],
    nodes: [
      {id: "p1", x: 10, y: 40, w: 70, h: 40, label: "送信側", kind: "compute"},
      {id: "sns", x: 120, y: 40, w: 90, h: 40, label: "SNS", kind: "service"},
      {id: "s1", x: 262, y: 28, w: 90, h: 28, label: "受信者", kind: "compute"},
      {id: "s2", x: 262, y: 64, w: 90, h: 28, label: "受信者", kind: "compute"},
      {id: "p2", x: 10, y: 144, w: 70, h: 40, label: "送信側", kind: "compute"},
      {id: "q", x: 120, y: 144, w: 90, h: 40, label: "SQS\n（保持する）", kind: "service"},
      {id: "c", x: 262, y: 144, w: 90, h: 40, label: "コンシューマー", kind: "compute"},
    ],
    edges: [
      {from: "p1", to: "sns"},
      {from: "sns", to: "s1", label: "配信する", lx: 236, ly: 30},
      {from: "sns", to: "s2"},
      {from: "p2", to: "q"},
      {from: "c", to: "q", label: "取りに行く", lx: 236, ly: 136},
    ],
    caption: "SNSはサブスクライバーにメッセージをプッシュするPub/Subで、再試行が尽きるとメッセージが失われる可能性がある。SQSはメッセージを保持し、コンシューマーが自分のペースで取りに行くキュー。複数の受信者に同時に届けるならSNS、処理側のペースで確実に処理させるならSQS（必要に応じて組み合わせる）。",
    sources: [
      "https://docs.aws.amazon.com/sns/latest/dg/sns-message-delivery-retries.html",
      "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html",
      "https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-archive.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "sqs.visibility-timeout": {
    title: "SQSの可視性タイムアウト",
    width: 360,
    height: 230,
    nodes: [
      {id: "q", x: 6, y: 20, w: 100, h: 44, label: "キュー", kind: "service"},
      {id: "c1", x: 160, y: 20, w: 120, h: 44, label: "コンシューマー1\n受信して処理", kind: "compute"},
      {id: "inv", x: 120, y: 96, w: 234, h: 44, label: "可視性タイムアウトの間（既定30秒）\nほかのコンシューマーからは見えない", kind: "external"},
      {id: "ok", x: 6, y: 172, w: 160, h: 50, label: "時間内に削除\n→ 処理完了", kind: "storage"},
      {id: "back", x: 194, y: 172, w: 160, h: 50, label: "削除されないと再び見え\n別のコンシューマーが\n受信する", kind: "external"},
    ],
    edges: [
      {from: "q", to: "c1", label: "受信", ly: 34},
      {from: "c1", to: "inv"},
      {from: "inv", to: "ok"},
      {from: "inv", to: "back", dashed: true},
    ],
    caption: "受信したメッセージは、可視性タイムアウトの間（既定30秒）ほかのコンシューマーから見えなくなる。その間に削除しないと再びキューに表示され、別のコンシューマーが受信できる。処理時間より短いと同じメッセージを別のコンシューマーも受信してしまうので、処理が長引くときは延長する。",
    sources: [
      "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "sqs.decoupling-buffer": {
    title: "SQSで送信側と処理側を切り離す",
    width: 360,
    height: 200,
    nodes: [
      {id: "web", x: 6, y: 40, w: 84, h: 44, label: "送信側\n（Web）", kind: "compute"},
      {id: "q", x: 126, y: 40, w: 108, h: 44, label: "SQSキュー\n（処理まで保持）", kind: "service"},
      {id: "w", x: 266, y: 40, w: 88, h: 44, label: "処理側\n（ワーカー）", kind: "compute"},
      {id: "s3", x: 126, y: 142, w: 108, h: 44, label: "S3\n（大きなデータ）", kind: "storage"},
    ],
    edges: [
      {from: "web", to: "q", label: "送ってすぐ応答", lx: 108, ly: 26},
      {from: "q", to: "w"},
      {from: "web", to: "s3", dashed: true, label: "データ本体", lx: 62, ly: 140},
      {from: "w", to: "s3", dashed: true, label: "キーで取得", lx: 300, ly: 140},
    ],
    caption: "送信側と処理側の間にSQSキューを置くと、送信側はメッセージを送ってすぐに応答でき、メッセージは処理されるまでキューに保持される。ピーク時に処理が追いつかなくても要求を失わない（処理能力を増やすだけでは同期呼び出しの問題は再発する）。大きなデータはS3に置き、メッセージにはキーだけを入れる。SNSはプッシュ配信なのでバッファにはならない。",
    sources: [
      "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html",
      "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "lambda.destinations-vs-dlq": {
    title: "非同期呼び出しの失敗時の送信先とDLQ",
    width: 360,
    height: 230,
    nodes: [
      {id: "caller", x: 6, y: 92, w: 80, h: 44, label: "非同期\n呼び出し", kind: "external"},
      {id: "fn", x: 116, y: 92, w: 96, h: 44, label: "Lambda関数\n（失敗）", kind: "compute"},
      {id: "dest", x: 244, y: 14, w: 110, h: 78, label: "失敗時の送信先\nイベント\n＋失敗の条件\n＋呼び出し回数\n＋関数の応答", kind: "service"},
      {id: "dlq", x: 244, y: 140, w: 110, h: 72, label: "デッドレター\nキュー\nイベント＋\nリクエストIDなど", kind: "service"},
    ],
    edges: [
      {from: "caller", to: "fn"},
      {from: "fn", to: "dest", label: "Destinations", lx: 216, ly: 76},
      {from: "fn", to: "dlq", label: "DLQ", lx: 222, ly: 158},
    ],
    caption: "非同期呼び出しの失敗時の送信先（Destinations）には、元のイベントに加えて、失敗の条件・呼び出し回数・関数の応答（エラーの内容）を含む記録が送られる。関数のデッドレターキューに送られるのは、イベントと、リクエストID・エラーコード・エラーメッセージの属性だけ。",
    sources: [
      "https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-retain-records.html",
      "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "stepfunctions.callback-task-token": {
    title: "Step Functionsのタスクトークンで外部の完了を待つ",
    width: 360,
    height: 220,
    nodes: [
      {id: "sf", x: 6, y: 30, w: 128, h: 60, label: "ワークフロー\n.waitForTaskToken\nで一時停止", kind: "service"},
      {id: "ext", x: 226, y: 30, w: 128, h: 60, label: "外部の処理\n（担当者の承認\nなど）", kind: "external"},
      {id: "next", x: 6, y: 154, w: 128, h: 44, label: "次のステップへ", kind: "compute"},
    ],
    edges: [
      {from: "sf", to: "ext", label: "タスクトークン\nを渡す", lx: 180, ly: 44},
      {from: "ext", to: "next", via: [[290, 176]], label: "トークンとともに\n結果を返す", lx: 250, ly: 150},
      {from: "sf", to: "next", dashed: true, label: "再開", lx: 92, ly: 122},
    ],
    caption: "タスクトークンを外部に渡してワークフローを一時停止し（.waitForTaskToken）、外部の処理や担当者がトークンとともに結果を返す（SendTaskSuccessなど）まで待つ。手動のレビューなど、外部の完了を待つ処理に使う。状態をデータベースに保存して待つ方式では、再開や追跡を自分で作る必要がある。",
    sources: [
      "https://docs.aws.amazon.com/step-functions/latest/dg/connect-to-resource.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "dynamodb.dax": {
    title: "DynamoDB Accelerator（DAX）",
    width: 360,
    height: 230,
    nodes: [
      {id: "app", x: 6, y: 50, w: 80, h: 48, label: "アプリ", kind: "compute"},
      {id: "dax", x: 128, y: 46, w: 104, h: 56, label: "DAX\n（インメモリ\nキャッシュ）", kind: "db"},
      {id: "ddb", x: 274, y: 50, w: 80, h: 48, label: "DynamoDB", kind: "db"},
      {id: "n1", x: 6, y: 152, w: 168, h: 62, label: "結果整合性の読み取り\n→ キャッシュから返る\n（マイクロ秒単位）", kind: "external"},
      {id: "n2", x: 186, y: 152, w: 168, h: 62, label: "強力な整合性の読み取り\n→ DynamoDBにそのまま\n書き込みも速くならない", kind: "external"},
    ],
    edges: [
      {from: "app", to: "dax", both: true},
      {from: "dax", to: "ddb", both: true, label: "キャッシュに\nなければ", lx: 253, ly: 26},
    ],
    caption: "DAXはDynamoDBの前段に置く、DynamoDB API互換のインメモリキャッシュで、読み取りをマイクロ秒単位にする。結果整合性の読み込みはキャッシュから返る。強力な整合性のある読み込みはキャッシュされずDynamoDBにそのまま渡されるので、すべての読み取りに指定すると効果がなくなる。書き込みの高速化にはならない。数ミリ秒で足りる要件なら不要。",
    sources: [
      "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.html",
      "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.consistency.html",
      "https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "dynamodb.global-tables": {
    title: "DynamoDBグローバルテーブル",
    width: 360,
    height: 200,
    areas: [
      {x: 6, y: 24, w: 150, h: 168, label: "リージョンA", kind: "aws"},
      {x: 204, y: 24, w: 150, h: 168, label: "リージョンB", kind: "aws"},
    ],
    nodes: [
      {id: "a1", x: 20, y: 52, w: 122, h: 36, label: "アプリ", kind: "compute"},
      {id: "t1", x: 20, y: 130, w: 122, h: 44, label: "レプリカ\n（読み書き）", kind: "db"},
      {id: "a2", x: 218, y: 52, w: 122, h: 36, label: "アプリ", kind: "compute"},
      {id: "t2", x: 218, y: 130, w: 122, h: 44, label: "レプリカ\n（読み書き）", kind: "db"},
    ],
    edges: [
      {from: "a1", to: "t1", both: true},
      {from: "a2", to: "t2", both: true},
      {from: "t1", to: "t2", both: true, thick: true, label: "自動で複製", lx: 180, ly: 140},
    ],
    caption: "複数のリージョンにレプリカを持つマルチアクティブ構成で、どのリージョンでもローカルに読み書きでき、変更はほかのリージョンに自動で複製される。既定の結果整合性モード（MREC）では、同じ項目への同時の書き込みは最後の書き込みが優先される。Auroraグローバルデータベースは、書き込みがプライマリリージョンに限られる。",
    sources: [
      "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GlobalTables.html",
      "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "dynamodb.streams": {
    title: "DynamoDB Streams",
    width: 360,
    height: 130,
    nodes: [
      {id: "app", x: 6, y: 40, w: 80, h: 48, label: "更新する\nアプリ", kind: "compute"},
      {id: "tbl", x: 116, y: 40, w: 90, h: 48, label: "テーブル", kind: "db"},
      {id: "st", x: 236, y: 30, w: 118, h: 68, label: "Streams\n変更を時系列で\n記録（変更前後\nの値も）", kind: "service"},
    ],
    edges: [
      {from: "app", to: "tbl", label: "変更", ly: 32},
      {from: "tbl", to: "st"},
    ],
    caption: "DynamoDB Streamsは、テーブルの項目の変更を時系列で記録する。更新するアプリケーションを変えずに変更を取得でき、変更前後の値も含められる。CloudTrailのデータイベントはAPI呼び出しの記録で、変更前後の項目の値は含まない。",
    sources: [
      "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html",
      "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/logging-using-cloudtrail.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "kinesis.streams-vs-firehose": {
    title: "Kinesis Data StreamsとData Firehose",
    width: 360,
    height: 222,
    areas: [
      {x: 2, y: 4, w: 356, h: 104, label: "Kinesis Data Streams", kind: "plain"},
      {x: 2, y: 116, w: 356, h: 102, label: "Amazon Data Firehose", kind: "plain"},
    ],
    nodes: [
      {id: "p1", x: 10, y: 44, w: 66, h: 40, label: "送信側", kind: "external"},
      {id: "ks", x: 100, y: 36, w: 116, h: 56, label: "ストリーム\n保持：既定24時間\n最大365日", kind: "service"},
      {id: "c1", x: 246, y: 30, w: 106, h: 28, label: "コンシューマー1", kind: "compute"},
      {id: "c2", x: 246, y: 70, w: 106, h: 28, label: "コンシューマー2", kind: "compute"},
      {id: "p2", x: 10, y: 152, w: 66, h: 40, label: "送信側", kind: "external"},
      {id: "fh", x: 100, y: 144, w: 116, h: 56, label: "Firehose\nバッファリング\nして自動で配信", kind: "service"},
      {id: "d", x: 246, y: 152, w: 106, h: 40, label: "S3・Redshift\nなどの配信先", kind: "storage"},
    ],
    edges: [
      {from: "p1", to: "ks"},
      {from: "ks", to: "c1"},
      {from: "ks", to: "c2"},
      {from: "p2", to: "fh"},
      {from: "fh", to: "d"},
    ],
    caption: "Data Streamsは、データを保持期間（既定24時間、最大365日）の間保存し、コンシューマーがリアルタイムに処理する。複数のコンシューマーが同じデータを処理できる。Firehoseはコンシューマーが要らず、データをバッファリングして配信先に自動でロードするフルマネージドな配信サービス。",
    sources: [
      "https://docs.aws.amazon.com/streams/latest/dev/introduction.html",
      "https://docs.aws.amazon.com/streams/latest/dev/kinesis-extended-retention.html",
      "https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "firehose.delivery-and-transform": {
    title: "Firehoseのバッファリング・変換・配信",
    width: 360,
    height: 220,
    nodes: [
      {id: "src", x: 6, y: 30, w: 84, h: 44, label: "ストリーミング\nデータ", kind: "external"},
      {id: "fh", x: 120, y: 24, w: 122, h: 56, label: "Firehose\nサイズ・時間で\nバッファリング", kind: "service"},
      {id: "lam", x: 6, y: 120, w: 100, h: 40, label: "Lambdaで変換", kind: "compute"},
      {id: "s3", x: 274, y: 14, w: 80, h: 34, label: "S3", kind: "storage"},
      {id: "os", x: 274, y: 60, w: 80, h: 40, label: "OpenSearch\nService", kind: "storage"},
      {id: "s3b", x: 160, y: 168, w: 84, h: 40, label: "中間のS3", kind: "storage"},
      {id: "rs", x: 274, y: 168, w: 80, h: 40, label: "Redshift", kind: "db"},
    ],
    edges: [
      {from: "src", to: "fh"},
      {from: "fh", to: "lam", both: true},
      {from: "fh", to: "s3"},
      {from: "fh", to: "os"},
      {from: "fh", to: "s3b"},
      {from: "s3b", to: "rs", label: "COPYを\n自動実行", lx: 259, ly: 148},
    ],
    caption: "Firehoseは、ストリーミングデータを指定したサイズや時間でバッファリングし、Lambdaによる変換を挟んで、S3・Redshift・OpenSearch Serviceなどの配信先へ自動でロードする。Redshiftへは中間のS3を経由してCOPYを自動で実行する。数分程度の遅れを許容でき、コンシューマーやロード処理を作りたくない場合に向く。",
    sources: [
      "https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html",
      "https://docs.aws.amazon.com/streams/latest/dev/introduction.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "elasticache.caching-strategies": {
    title: "キャッシュの戦略",
    width: 360,
    height: 262,
    areas: [
      {x: 2, y: 4, w: 356, h: 126, label: "遅延読み込み（キャッシュアサイド）", kind: "plain"},
      {x: 2, y: 136, w: 356, h: 122, label: "書き込みスルー", kind: "plain"},
    ],
    nodes: [
      {id: "a1", x: 10, y: 52, w: 64, h: 44, label: "アプリ", kind: "compute"},
      {id: "c1", x: 134, y: 30, w: 90, h: 34, label: "キャッシュ", kind: "db"},
      {id: "d1", x: 134, y: 82, w: 90, h: 34, label: "データベース", kind: "db"},
      {id: "n1", x: 244, y: 30, w: 108, h: 86, label: "要求された\nデータだけ保存\n更新の反映は\nTTL次第", kind: "external"},
      {id: "a2", x: 10, y: 182, w: 64, h: 44, label: "アプリ", kind: "compute"},
      {id: "c2", x: 134, y: 162, w: 90, h: 34, label: "キャッシュ", kind: "db"},
      {id: "d2", x: 134, y: 214, w: 90, h: 34, label: "データベース", kind: "db"},
      {id: "n2", x: 244, y: 162, w: 108, h: 86, label: "常に最新\n読まれない\nデータも載る\n（TTLと併用）", kind: "external"},
    ],
    edges: [
      {from: "a1", to: "c1", label: "① まず見る", lx: 100, ly: 32},
      {from: "a1", to: "d1", label: "② なければ読んで\nキャッシュに保存", lx: 104, ly: 116},
      {from: "a2", to: "c2", label: "書き込み", lx: 100, ly: 164},
      {from: "a2", to: "d2", label: "同時に書き込み", lx: 100, ly: 250},
    ],
    caption: "遅延読み込み（キャッシュアサイド）は、キャッシュにない場合だけデータベースから読み込んでキャッシュに保存する。要求されたデータだけを載せるのでメモリを節約でき、キャッシュが空になっても動き続けるが、更新の反映はTTL次第。書き込みスルーは、データベースへの書き込みと同時にキャッシュにも書き込むので常に最新だが、読まれないデータも載る。どちらもアプリケーション側の変更が要る。",
    sources: [
      "https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "rds.proxy-connection-pooling": {
    title: "RDS Proxyによる接続プーリング",
    width: 360,
    height: 200,
    nodes: [
      {id: "l1", x: 6, y: 10, w: 80, h: 36, label: "Lambda", kind: "compute"},
      {id: "l2", x: 6, y: 58, w: 80, h: 36, label: "Lambda", kind: "compute"},
      {id: "l3", x: 6, y: 106, w: 80, h: 36, label: "Lambda", kind: "compute"},
      {id: "l4", x: 6, y: 154, w: 80, h: 36, label: "Lambda", kind: "compute"},
      {id: "px", x: 134, y: 74, w: 104, h: 52, label: "RDS Proxy\n（接続プール）", kind: "network"},
      {id: "db", x: 276, y: 74, w: 78, h: 52, label: "データ\nベース", kind: "db"},
    ],
    edges: [
      {from: "l1", to: "px"},
      {from: "l2", to: "px"},
      {from: "l3", to: "px"},
      {from: "l4", to: "px"},
      {from: "px", to: "db", thick: true, label: "少数の接続\nを共有", lx: 257, ly: 56},
    ],
    caption: "RDS Proxyは、アプリケーションとデータベースの間で接続をプールして共有し、多数のLambda関数などからの接続を少数のデータベース接続に集約する。接続数の超過を防ぎ、接続確立の時間も短くできる。Secrets ManagerやIAM認証と統合でき、アプリケーションの変更は接続先の変更だけで済む。",
    sources: [
      "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "rds.cross-region-read-replica": {
    title: "RDSのクロスリージョンリードレプリカ",
    width: 360,
    height: 200,
    areas: [
      {x: 6, y: 24, w: 150, h: 168, label: "リージョンA", kind: "aws"},
      {x: 204, y: 24, w: 150, h: 168, label: "リージョンB", kind: "aws"},
    ],
    nodes: [
      {id: "pri", x: 20, y: 70, w: 122, h: 48, label: "DBインスタンス\n（読み書き）", kind: "db"},
      {id: "rr", x: 218, y: 70, w: 122, h: 48, label: "リードレプリカ\n（読み取り専用）", kind: "db"},
      {id: "n", x: 218, y: 134, w: 122, h: 50, label: "昇格は手動\n昇格後は独立した\nインスタンス", kind: "external"},
    ],
    edges: [
      {from: "pri", to: "rr", dashed: true, label: "非同期で複製", lx: 180, ly: 60},
    ],
    caption: "別のリージョンに非同期で複製される読み取り専用のレプリカ。昇格は手動で、昇格すると独立したインスタンスになり、直前のトランザクションを失う可能性がある。両方のリージョンでの書き込みや、データを失わない自動フェイルオーバーの要件は満たさない（Auroraグローバルデータベースや、DynamoDBグローバルテーブルとの違い）。",
    sources: [
      "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html",
      "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html",
      "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GlobalTables.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "aurora.custom-endpoints": {
    title: "Auroraのエンドポイントの種類",
    width: 360,
    height: 240,
    areas: [
      {x: 190, y: 116, w: 168, h: 118, label: "指定したグループ", kind: "plain"},
    ],
    nodes: [
      {id: "ce", x: 6, y: 14, w: 108, h: 44, label: "クラスター\nエンドポイント", kind: "endpoint"},
      {id: "re", x: 6, y: 96, w: 108, h: 44, label: "リーダー\nエンドポイント", kind: "endpoint"},
      {id: "cu", x: 6, y: 178, w: 108, h: 44, label: "カスタム\nエンドポイント", kind: "endpoint"},
      {id: "w", x: 200, y: 14, w: 150, h: 34, label: "ライター", kind: "db"},
      {id: "r1", x: 200, y: 66, w: 70, h: 34, label: "レプリカ1", kind: "db"},
      {id: "r2", x: 280, y: 66, w: 70, h: 34, label: "レプリカ2", kind: "db"},
      {id: "r3", x: 200, y: 150, w: 70, h: 34, label: "レプリカ3", kind: "db"},
      {id: "r4", x: 280, y: 150, w: 70, h: 34, label: "レプリカ4", kind: "db"},
    ],
    edges: [
      {from: "ce", to: "w"},
      {from: "re", to: "r1"},
      {from: "re", to: "r2"},
      {from: "re", to: "r3"},
      {from: "re", to: "r4"},
      {from: "cu", to: "r3", thick: true},
      {from: "cu", to: "r4", thick: true},
    ],
    caption: "クラスターエンドポイントはライターに、リーダーエンドポイントはすべてのレプリカに接続を振り分ける。カスタムエンドポイントは、指定したインスタンスのグループだけに振り分けるので、分析用などワークロードごとにインスタンスを分けられる。",
    sources: [
      "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.Endpoints.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "glue.crawler-data-catalog": {
    title: "GlueクローラーとData Catalog",
    width: 360,
    height: 210,
    nodes: [
      {id: "s3", x: 6, y: 50, w: 86, h: 48, label: "データソース\n（S3など）", kind: "storage"},
      {id: "cr", x: 120, y: 50, w: 92, h: 48, label: "Glue\nクローラー", kind: "service"},
      {id: "cat", x: 240, y: 50, w: 114, h: 48, label: "Glue Data Catalog\n（テーブル定義）", kind: "service"},
      {id: "emr", x: 130, y: 164, w: 64, h: 36, label: "EMR", kind: "compute"},
      {id: "ath", x: 206, y: 164, w: 70, h: 36, label: "Athena", kind: "compute"},
      {id: "rsp", x: 284, y: 160, w: 70, h: 44, label: "Redshift\nSpectrum", kind: "compute"},
    ],
    edges: [
      {from: "s3", to: "cr", label: "スキーマを\n自動で検出", lx: 106, ly: 30},
      {from: "cr", to: "cat", label: "登録", lx: 226, ly: 40},
      {from: "cat", to: "emr"},
      {from: "cat", to: "ath"},
      {from: "cat", to: "rsp", label: "共通で利用", lx: 254, ly: 128},
    ],
    caption: "Glueクローラーは、データソースのスキーマを自動で検出し、Glue Data Catalogにテーブルとして登録する。カタログのテーブル定義は、Athena・Redshift Spectrum・EMRなどから共通で利用できる。",
    sources: [
      "https://docs.aws.amazon.com/glue/latest/dg/add-crawler.html",
      "https://docs.aws.amazon.com/glue/latest/dg/catalog-and-crawler.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "iam.ec2-role": {
    title: "EC2のIAMロールとインスタンスプロファイル",
    width: 360,
    height: 220,
    areas: [
      {x: 6, y: 24, w: 194, h: 188, label: "EC2インスタンス", kind: "plain"},
    ],
    nodes: [
      {id: "app", x: 22, y: 56, w: 162, h: 40, label: "アプリケーション", kind: "compute"},
      {id: "prof", x: 22, y: 150, w: 162, h: 48, label: "インスタンスプロファイル\n（IAMロール）", kind: "service"},
      {id: "s3", x: 250, y: 56, w: 104, h: 40, label: "S3などの\nAWSサービス", kind: "storage"},
    ],
    edges: [
      {from: "prof", to: "app", label: "一時的な認証情報\n（自動で発行・更新）", lx: 103, ly: 124},
      {from: "app", to: "s3", label: "ロールの権限", lx: 225, ly: 46},
    ],
    caption: "EC2上のアプリケーションには、インスタンスプロファイル経由でIAMロールの一時的な認証情報を渡す。認証情報は自動的に発行・更新されるので、サーバーに長期的なアクセスキーを置かずに済む。ロールの権限は、必要なリソースとアクションに絞る。AWSの外で動くワークロードには別の仕組み（IAM Roles Anywhereなど）を使う。",
    sources: [
      "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/iam-roles-for-amazon-ec2.html",
      "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-metadata-security-credentials.html",
      "https://docs.aws.amazon.com/rolesanywhere/latest/userguide/introduction.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "cloudtrail.organization-trail": {
    title: "CloudTrailの組織の証跡",
    width: 360,
    height: 220,
    areas: [
      {x: 6, y: 24, w: 348, h: 190, label: "組織（AWS Organizations）", kind: "plain"},
    ],
    nodes: [
      {id: "mg", x: 18, y: 50, w: 156, h: 58, label: "管理アカウント\n（または委任管理者）\nで組織の証跡を作成", kind: "service"},
      {id: "log", x: 206, y: 50, w: 138, h: 58, label: "すべてのアカウント\nのイベントを記録", kind: "storage"},
      {id: "m1", x: 18, y: 158, w: 96, h: 42, label: "メンバー\nアカウント", kind: "compute"},
      {id: "m2", x: 128, y: 158, w: 96, h: 42, label: "メンバー\nアカウント", kind: "compute"},
      {id: "m3", x: 240, y: 158, w: 104, h: 42, label: "新しく追加\nしたアカウント", kind: "compute"},
    ],
    edges: [
      {from: "mg", to: "log"},
      {from: "m1", to: "log"},
      {from: "m2", to: "log"},
      {from: "m3", to: "log", label: "自動で対象", lx: 322, ly: 132},
    ],
    caption: "組織の証跡は、管理アカウント（または委任管理者）で作成し、管理アカウントとすべてのメンバーアカウントのイベントを記録する。新しく追加されたアカウントも自動的に対象になり、メンバーアカウントからは変更できないので、メンバーの管理者に証跡を止められない。",
    sources: [
      "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/creating-trail-organization.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "iam.permissions-boundary": {
    title: "アクセス許可の境界",
    width: 360,
    height: 196,
    areas: [
      {x: 16, y: 20, w: 210, h: 130, label: "IDベースのポリシーで許可", kind: "private"},
      {x: 136, y: 56, w: 210, h: 132, label: "アクセス許可の境界", kind: "az"},
    ],
    nodes: [
      {id: "eff", x: 146, y: 82, w: 72, h: 58, label: "実際に\n使える\n権限", kind: "storage"},
    ],
    edges: [

    ],
    caption: "アクセス許可の境界は、IAMユーザーやロールが持てる最大の権限を決める。実際に使える権限は、IDベースのポリシーと境界の両方で許可されたもの（共通部分）で、どちらかに明示的な拒否があれば拒否される。境界はアカウント内の管理者が設定・変更できるので、管理者自身も制限するならSCPを使う。",
    sources: [
      "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_boundaries.html",
      "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "security.automated-response": {
    title: "検出結果をきっかけにした自動対応",
    width: 360,
    height: 150,
    nodes: [
      {id: "gd", x: 6, y: 40, w: 88, h: 60, label: "GuardDuty\nなどの\n検出結果", kind: "service"},
      {id: "eb", x: 122, y: 46, w: 100, h: 48, label: "EventBridge\nのルール", kind: "network"},
      {id: "lam", x: 250, y: 20, w: 104, h: 40, label: "Lambda関数\nなど", kind: "compute"},
      {id: "act", x: 250, y: 90, w: 104, h: 40, label: "隔離・通知", kind: "external"},
    ],
    edges: [
      {from: "gd", to: "eb"},
      {from: "eb", to: "lam"},
      {from: "lam", to: "act"},
    ],
    caption: "GuardDutyなどの検出結果をEventBridgeのルールで受け取り、Lambda関数（またはSystems Manager Automation）で隔離や通知を自動で実行する。設定の非準拠に対する修復には、AWS Configの修復アクションも使える。",
    sources: [
      "https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_findings_eventbridge.html",
      "https://docs.aws.amazon.com/config/latest/developerguide/remediation.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "s3.presigned-urls": {
    title: "S3の署名付きURL",
    width: 360,
    height: 200,
    nodes: [
      {id: "user", x: 6, y: 80, w: 70, h: 44, label: "利用者", kind: "external"},
      {id: "be", x: 126, y: 14, w: 114, h: 50, label: "バックエンド\n（認証情報を持つ）", kind: "compute"},
      {id: "s3", x: 274, y: 80, w: 80, h: 44, label: "S3\nオブジェクト", kind: "storage"},
    ],
    edges: [
      {from: "user", to: "be", both: true, label: "① 依頼\n② 署名付きURL", lx: 70, ly: 44},
      {from: "user", to: "s3", thick: true, label: "③ URLで直接アクセス\n（一時的・署名者の権限）", lx: 175, ly: 140},
    ],
    caption: "署名付きURLは、署名者の権限で、特定のオブジェクトへの一時的なアクセスを許可するURL。発行するには、認証情報を持つバックエンドなどの処理が要る。S3から直接配信するのでCloudFrontのキャッシュは使われない（CloudFrontの署名付きURL・Cookieならエッジで検証し、キャッシュを使える）。",
    sources: [
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html",
      "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/PrivateContent.html",
      "https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-identity.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "backup.cross-account-copy": {
    title: "AWS Backupのクロスアカウントコピー",
    width: 360,
    height: 200,
    areas: [
      {x: 2, y: 4, w: 356, h: 190, label: "同じ組織（AWS Organizations）", kind: "plain"},
      {x: 12, y: 30, w: 160, h: 156, label: "アカウントA", kind: "aws"},
      {x: 188, y: 30, w: 160, h: 156, label: "別のアカウント", kind: "aws"},
    ],
    nodes: [
      {id: "v1", x: 26, y: 70, w: 132, h: 50, label: "バックアップ\nボールト", kind: "storage"},
      {id: "v2", x: 202, y: 66, w: 132, h: 58, label: "コピー先のボールト\n（アクセス\nポリシーを設定）", kind: "storage"},
    ],
    edges: [
      {from: "v1", to: "v2", thick: true, label: "コピー", lx: 180, ly: 82},
      {from: "v2", to: "v1", dashed: true, via: [[268, 160], [92, 160]], label: "元が消えたら\nコピーし直して復元", lx: 180, ly: 146},
    ],
    caption: "AWS Backupは、同じ組織内の別アカウントのバックアップボールトにコピーできる。コピー先のボールトには、AWS Backupによるアクセスを許可するリソースベースのアクセスポリシーを設定する。元のバックアップを誤って削除しても、コピー先からコピーし直して復元を始められる。",
    sources: [
      "https://docs.aws.amazon.com/aws-backup/latest/devguide/create-cross-account-backup.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "ec2.placement-groups": {
    title: "EC2の配置グループ",
    width: 360,
    height: 262,
    areas: [
      {x: 2, y: 4, w: 116, h: 254, label: "クラスター", kind: "plain"},
      {x: 10, y: 28, w: 100, h: 128, label: "1つのAZ", kind: "az"},
      {x: 122, y: 4, w: 116, h: 254, label: "スプレッド", kind: "plain"},
      {x: 242, y: 4, w: 116, h: 254, label: "パーティション", kind: "plain"},
      {x: 248, y: 28, w: 50, h: 140, label: "P1", kind: "plain"},
      {x: 302, y: 28, w: 50, h: 140, label: "P2", kind: "plain"},
    ],
    nodes: [
      {id: "c1", x: 18, y: 56, w: 40, h: 30, label: "EC2", kind: "compute"},
      {id: "c2", x: 62, y: 56, w: 40, h: 30, label: "EC2", kind: "compute"},
      {id: "c3", x: 18, y: 98, w: 40, h: 30, label: "EC2", kind: "compute"},
      {id: "c4", x: 62, y: 98, w: 40, h: 30, label: "EC2", kind: "compute"},
      {id: "nc", x: 10, y: 180, w: 100, h: 66, label: "近くにまとめる\n低レイテンシー\n高スループット", kind: "external"},
      {id: "s1", x: 132, y: 32, w: 96, h: 34, label: "ラック1：EC2", kind: "compute"},
      {id: "s2", x: 132, y: 76, w: 96, h: 34, label: "ラック2：EC2", kind: "compute"},
      {id: "s3", x: 132, y: 120, w: 96, h: 34, label: "ラック3：EC2", kind: "compute"},
      {id: "ns", x: 130, y: 180, w: 100, h: 66, label: "1台ずつ別の\nラック\n1AZに最大7台", kind: "external"},
      {id: "p1", x: 253, y: 52, w: 40, h: 28, label: "EC2", kind: "compute"},
      {id: "p2", x: 253, y: 88, w: 40, h: 28, label: "EC2", kind: "compute"},
      {id: "p3", x: 253, y: 124, w: 40, h: 28, label: "EC2", kind: "compute"},
      {id: "p4", x: 307, y: 52, w: 40, h: 28, label: "EC2", kind: "compute"},
      {id: "p5", x: 307, y: 88, w: 40, h: 28, label: "EC2", kind: "compute"},
      {id: "p6", x: 307, y: 124, w: 40, h: 28, label: "EC2", kind: "compute"},
      {id: "np", x: 250, y: 180, w: 100, h: 66, label: "ラックの\nグループ単位\nで分離", kind: "external"},
    ],
    edges: [

    ],
    caption: "クラスター配置グループは、1つのAZ内で近くにまとめて低レイテンシー・高スループットにする。スプレッド配置グループは、各インスタンスを異なるラックに置く（1AZあたり最大7台）。パーティション配置グループは、HDFSやCassandraなどの大規模な分散システム向けに、ラックのグループ（パーティション）単位で分離する。",
    sources: [
      "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/placement-strategies.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "autoscaling.lifecycle-hooks": {
    title: "起動時のライフサイクルフック",
    width: 360,
    height: 200,
    nodes: [
      {id: "p", x: 6, y: 40, w: 72, h: 40, label: "Pending", kind: "external"},
      {id: "w", x: 98, y: 32, w: 112, h: 56, label: "Pending:Wait\nカスタム処理\n（初期化など）", kind: "service"},
      {id: "pp", x: 232, y: 40, w: 122, h: 40, label: "Pending:Proceed", kind: "external"},
      {id: "ins", x: 232, y: 146, w: 122, h: 40, label: "InService", kind: "compute"},
      {id: "elb", x: 60, y: 146, w: 130, h: 40, label: "ELBに登録", kind: "network"},
    ],
    edges: [
      {from: "p", to: "w"},
      {from: "w", to: "pp", label: "完了の通知か\nタイムアウト", lx: 221, ly: 108},
      {from: "pp", to: "ins"},
      {from: "pp", to: "elb", dashed: true, label: "InServiceの前", lx: 160, ly: 124},
    ],
    caption: "起動時のライフサイクルフックは、インスタンスを待機状態（Pending:Wait）にして、カスタム処理を実行する。処理の完了を通知するか、タイムアウトになると起動処理が進み（Pending:Proceed）、InServiceになる。ELBと連携している場合は、InServiceになる前にターゲットとして登録される。",
    sources: [
      "https://docs.aws.amazon.com/autoscaling/ec2/userguide/lifecycle-hooks-overview.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "autoscaling.queue-backlog-scaling": {
    title: "SQSのバックログに基づくスケーリング",
    width: 360,
    height: 200,
    nodes: [
      {id: "q", x: 6, y: 20, w: 100, h: 44, label: "SQSキュー\n（滞留数）", kind: "service"},
      {id: "m", x: 130, y: 20, w: 224, h: 44, label: "インスタンスあたりのバックログ\n＝ 滞留数 ÷ インスタンス数", kind: "external"},
      {id: "asg", x: 130, y: 124, w: 224, h: 60, label: "ワーカーの\nAuto Scalingグループ\n（増減する）", kind: "compute"},
    ],
    edges: [
      {from: "q", to: "m"},
      {from: "m", to: "asg", label: "このメトリクスで\nスケーリング", lx: 296, ly: 94},
      {from: "asg", to: "q", dashed: true, via: [[56, 154]], label: "メッセージを処理", lx: 56, ly: 104},
    ],
    caption: "キューに滞留しているメッセージ数をインスタンス数で割った「インスタンスあたりのバックログ」をメトリクスにし、処理待ちの量に応じてワーカーのAuto Scalingグループを増減させる。CPU使用率は処理待ちの量を直接は表さない。",
    sources: [
      "https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-using-sqs-queue.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "storage-gateway.gateway-types": {
    title: "Storage Gatewayの種類",
    width: 360,
    height: 240,
    areas: [
      {x: 6, y: 24, w: 170, h: 208, label: "オンプレミス", kind: "onprem"},
      {x: 204, y: 24, w: 150, h: 208, label: "AWS", kind: "aws"},
    ],
    nodes: [
      {id: "f", x: 16, y: 48, w: 150, h: 56, label: "S3 File Gateway\nSMB/NFSの共有\n（ローカルキャッシュ）", kind: "service"},
      {id: "v", x: 16, y: 116, w: 150, h: 44, label: "ボリュームゲートウェイ\niSCSIのブロック", kind: "service"},
      {id: "t", x: 16, y: 174, w: 150, h: 44, label: "テープゲートウェイ\n仮想テープ", kind: "service"},
      {id: "s3", x: 216, y: 48, w: 126, h: 56, label: "S3（ファイルを\nオブジェクトとして\n1対1で保存）", kind: "storage"},
      {id: "st", x: 216, y: 144, w: 126, h: 48, label: "AWSの\nストレージ", kind: "storage"},
    ],
    edges: [
      {from: "f", to: "s3"},
      {from: "v", to: "st"},
      {from: "t", to: "st"},
    ],
    caption: "S3 File GatewayはSMB/NFSのファイル共有を提供し、ファイルをS3オブジェクトとして1対1で保存する。よく使うデータはローカルキャッシュから低レイテンシーで返す。ボリュームゲートウェイはiSCSIのブロックストレージ、テープゲートウェイは仮想テープを提供する。FSx for Windows File ServerもSMB共有だが、データはFSxに保存され、S3オブジェクトにはならない。",
    sources: [
      "https://docs.aws.amazon.com/filegateway/latest/files3/what-is-file-s3.html",
      "https://docs.aws.amazon.com/storagegateway/latest/vgw/WhatIsStorageGateway.html",
      "https://docs.aws.amazon.com/fsx/latest/WindowsGuide/what-is.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "vpc.sharing": {
    title: "VPCの共有（AWS RAM）",
    width: 360,
    height: 240,
    areas: [
      {x: 2, y: 4, w: 356, h: 232, label: "所有者アカウントのVPC（ルートテーブル・NATなどを管理）", kind: "vpc"},
      {x: 12, y: 30, w: 164, h: 152, label: "共有サブネット", kind: "private"},
      {x: 184, y: 30, w: 164, h: 152, label: "共有サブネット", kind: "private"},
    ],
    nodes: [
      {id: "r1", x: 24, y: 64, w: 140, h: 44, label: "参加者Aの\nリソース", kind: "compute"},
      {id: "r2", x: 196, y: 64, w: 140, h: 44, label: "参加者Bの\nリソース", kind: "compute"},
      {id: "n1", x: 24, y: 124, w: 140, h: 42, label: "費用は参加者A", kind: "external"},
      {id: "n2", x: 196, y: 124, w: 140, h: 42, label: "費用は参加者B", kind: "external"},
      {id: "nat", x: 80, y: 194, w: 200, h: 32, label: "NAT Gateway（費用は所有者）", kind: "network"},
    ],
    edges: [

    ],
    caption: "所有者アカウントがVPC・サブネット・ルートテーブル・NAT Gatewayなどを管理し、AWS RAMで同じ組織の参加者アカウントとサブネットを共有する。参加者は共有サブネットに自分のリソースを作り、その費用を負担する。NAT GatewayやVPCエンドポイントなどの料金は所有者が負担する。参加者は所有者のルートテーブルやNAT Gatewayを変更できない。同じVPC内の通信なので、Transit Gatewayのデータ処理料金はかからない。",
    sources: [
      "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-sharing.html",
      "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-share-limitations.html",
      "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-share-billing.html",
    ],
    verifiedOn: "2026-12-23",
  },

  "s3.multipart-upload": {
    title: "S3のマルチパートアップロード",
    width: 360,
    height: 190,
    nodes: [
      {id: "file", x: 6, y: 64, w: 80, h: 56, label: "大きな\nファイル", kind: "storage"},
      {id: "p1", x: 122, y: 10, w: 96, h: 32, label: "パート1", kind: "compute"},
      {id: "p2", x: 122, y: 54, w: 96, h: 32, label: "パート2", kind: "compute"},
      {id: "p3", x: 122, y: 98, w: 96, h: 32, label: "パート3（失敗）", kind: "external"},
      {id: "p4", x: 122, y: 142, w: 96, h: 32, label: "パート4", kind: "compute"},
      {id: "s3", x: 266, y: 64, w: 88, h: 56, label: "S3で1つの\nオブジェクト\nにまとめる", kind: "storage"},
    ],
    edges: [
      {from: "file", to: "p1"},
      {from: "file", to: "p2"},
      {from: "file", to: "p3"},
      {from: "file", to: "p4"},
      {from: "p1", to: "s3"},
      {from: "p2", to: "s3"},
      {from: "p3", to: "s3", dashed: true, label: "このパート\nだけ再送", lx: 250, ly: 150},
      {from: "p4", to: "s3"},
    ],
    caption: "マルチパートアップロードは、大きなオブジェクトを複数のパートに分けて並列にアップロードする。スループットが上がり、失敗したパートだけを再送すればよい。長距離のアップロードは、Transfer Accelerationと組み合わせるとさらに改善できる。",
    sources: [
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html",
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/transfer-acceleration.html",
    ],
    verifiedOn: "2026-12-23",
  },
};

