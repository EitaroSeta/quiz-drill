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
};
