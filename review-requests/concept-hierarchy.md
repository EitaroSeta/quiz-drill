# 依頼: 学習概念の階層（大分類・中分類）のレビュー

作成日: 2026-12-02　／　対象: AWS Certified Solutions Architect - Associate（SAA-C03）向けの非公式の学習ドリル「AWS SAA-C03 学習ドリル」

## 背景

この学習ドリルは、144問の各問題に「主に問う概念」（詳細概念、全247件）を登録し、利用者の解答から苦手な概念を判定します。判定には**異なる3問以上**の解答が必要ですが、詳細概念の多くは1〜2問にしか登録されていないため、単独では判定できません（判定できるのは 4/247件）。

そこで詳細概念を**中分類**にまとめ、さらに**大分類**にまとめました（大分類 10、中分類 44）。中分類の単位なら 30/44 の分類で判定できます。この階層はAIが1人で作ったもので、まだ誰もレビューしていません。

画面では「あなたは『○○（中分類名）』の問題で誤答が多い。復習を勧める」のように表示する想定です。**中分類は、学習者がその名前を見て何を復習すればよいか分かる、まとまった学習単位**である必要があります。

## レビューの観点

1. **所属**: 各詳細概念は、今の中分類に置くのが最も自然か。もっと適切な中分類があれば移動を提案する。
2. **まとまり**: 各中分類の中身は、1つの学習テーマとして筋が通っているか。無関係なものが混ざっていないか。分けるべきか、他と統合すべきか。
3. **名前**: 中分類・大分類の名前は、中身を正しく表し、学習者に分かるか。
4. **大分類**: 中分類の大分類への振り分けは妥当か。
5. **判定のしやすさ（従）**: 主問題数（`primaryQuestions`）が3未満の中分類は判定できない。ただし、**問題数を増やすためだけに意味の違うものを統合する提案はしないでください**。意味のまとまりを優先し、そのうえで統合しても自然なら提案してください。

## 守ってほしい前提

- 階層は「大分類 → 中分類 → 詳細概念」の3段（中分類の下に中分類は作らない）。
- 1つの詳細概念は、ちょうど1つの中分類に属する（重複所属はできない）。
- 詳細概念のIDと内容は変えない（このレビューの対象外）。
- 新しい分類のIDは、英小文字・数字・ハイフンのみ（ドット不可）。
- `examDomainsOfPrimaryQuestions` は、その概念を主に問う問題の試験分野（1: セキュア、2: 弾力性、3: 高パフォーマンス、4: コスト最適化）の内訳で、参考情報です。大分類は試験分野ではなく技術領域で切っています。

## 結果の書式

結果は **JSONファイル1つ**（ファイル名: `concept-hierarchy.result.json`）で返してください。

```json
{
  "reviewer": "使ったAIのモデル名と版",
  "reviewedOn": "YYYY-MM-DD",
  "overall": "階層全体への評価（3〜5文）",
  "categoryAssessments": {
    "<すべての中分類と大分類のID>": { "verdict": "ok | issues", "comment": "issues のときは問題点" }
  },
  "moves": [
    { "conceptId": "詳細概念ID", "from": "今の中分類ID", "to": "移動先の中分類ID（新設なら newCategories のID）", "reason": "理由" }
  ],
  "renames": [
    { "categoryId": "分類ID", "newName": "新しい名前", "reason": "理由" }
  ],
  "merges": [
    { "categoryIds": ["統合する中分類ID", "..."], "newId": "統合後のID", "newName": "統合後の名前", "parentId": "大分類ID", "reason": "理由" }
  ],
  "splits": [
    { "categoryId": "分ける中分類ID", "into": [{ "newId": "...", "newName": "...", "members": ["詳細概念ID", "..."] }], "reason": "理由" }
  ],
  "newCategories": [
    { "id": "新しい分類ID", "name": "名前", "parentId": "大分類ID（大分類を新設するなら null）", "reason": "理由" }
  ],
  "parentChanges": [
    { "categoryId": "中分類ID", "fromParent": "今の大分類ID", "toParent": "新しい大分類ID", "reason": "理由" }
  ],
  "otherComments": ["上の書式に収まらない指摘"]
}
```

- `categoryAssessments` は**すべての分類**について書いてください（54件）。
- 提案がない項目は空の配列にしてください。
- `splits` の `members` は、元の中分類の詳細概念をすべて、どれか1つに割り当ててください。
- JSONとして正しいこと（コメント・末尾のカンマなし）。

## 現在の階層

`primaryQuestions` は、その分類（配下の概念のいずれか）を主に問う問題の数（同じ問題は1回だけ数える）。`wrongOptionRefs` は誤答の確認ポイントとして参照している問題の数で、主問題数が0の概念（66件）は誤答の分析だけで使われます。

```json
[
  {
    "id": "security",
    "name": "セキュリティとID",
    "primaryQuestions": 33,
    "middle": [
      {
        "id": "security-iam",
        "name": "IAMとアクセス制御",
        "primaryQuestions": 5,
        "concepts": [
          {
            "id": "iam.access-analyzer-external-access",
            "name": "IAM Access Analyzerの外部アクセス分析",
            "summary": "信頼ゾーン（アカウントまたは組織）を設定し、S3バケット、IAMロール、KMSキー、Lambda関数、SQSキューなどのリソースポリシーから、ゾーン外部からアクセスできるリソースを検出する。ポリシー変更時に自動で再評価する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "iam.access-analyzer-policy-generation",
            "name": "IAM Access Analyzerのポリシー生成",
            "summary": "CloudTrailのアクセスアクティビティから、実際に使われた操作に基づく最小権限のポリシーを生成する支援機能。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "iam.cross-account-access",
            "name": "クロスアカウントアクセスの方式",
            "summary": "他アカウントのリソースへのアクセスは、リソースベースのポリシーで相手のプリンシパルを許可する方式と、相手アカウントのロールを引き受ける方式がある。リソースベースのポリシーの場合、リソース側とプリンシパル側の両方で許可が必要。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "1": 2
            }
          },
          {
            "id": "iam.ec2-role",
            "name": "EC2のIAMロールとインスタンスプロファイル",
            "summary": "EC2上のアプリケーションに、インスタンスプロファイル経由で一時的な認証情報を渡す構成。認証情報は自動的に発行・更新される。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "iam.least-privilege",
            "name": "最小権限の原則",
            "summary": "必要なリソースとアクションだけを許可する。ポリシーのResourceにARNを指定して範囲を絞る。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "iam.permissions-boundary",
            "name": "アクセス許可の境界",
            "summary": "IAMユーザーやロールが持てる最大の権限を設定する仕組み。アカウント内の管理者が設定・変更できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "iam.temporary-credentials",
            "name": "一時的な認証情報と長期的な認証情報",
            "summary": "IAMロールの一時的な認証情報は有効期限があり自動で更新される。アクセスキーはローテーションしても長期的な認証情報のまま。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 4,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "iam.workload-identity",
            "name": "ワークロードの場所に応じた認証方式",
            "summary": "AWS上のEC2はインスタンスプロファイル、AWSの外のサーバーはIAM Roles Anywhere（証明書を使う）で一時的な認証情報を得る。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          }
        ]
      },
      {
        "id": "security-user-auth",
        "name": "利用者の認証（Cognito・IAM Identity Center）",
        "primaryQuestions": 3,
        "concepts": [
          {
            "id": "cognito.identity-pool-policy-variables",
            "name": "IDプールのロールとポリシー変数による利用者ごとの制限",
            "summary": "Cognito IDプールは利用者にIAMロールに関連付けた一時的なAWS認証情報を発行する。ロールのアクセスポリシーで${cognito-identity.amazonaws.com:sub}を用いて、S3の利用者別プレフィックスへのアクセスを許可できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "cognito.user-pool-vs-identity-pool",
            "name": "CognitoユーザープールとIDプールの違い",
            "summary": "ユーザープールは会員登録・ログイン・MFA・ソーシャルログインなどを提供するユーザーディレクトリで、JWTを発行する。IDプールは認証済みのユーザーにAWSの一時的な認証情報を発行する。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "1": 2
            }
          },
          {
            "id": "cognito.user-pools",
            "name": "Cognitoユーザープールの用途",
            "summary": "Webアプリやモバイルアプリの利用者のサインアップ・サインインを提供するユーザーディレクトリ。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "identity-center.identity-source",
            "name": "IAM Identity Centerと外部IDソース",
            "summary": "IAM Identity CenterはOrganizationsと統合して複数アカウントへのアクセスを一元管理する。AD ConnectorやAWS Managed Microsoft ADで既存のActive DirectoryをIDソースにし、グループに許可セットとアカウントを割り当てられる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "identity-center.workforce-access",
            "name": "IAM Identity Centerの用途（従業員向けアクセス管理）",
            "summary": "IAM Identity Centerは社員などの従業員に、複数のAWSアカウントや業務アプリケーションへのシングルサインオンを提供する。一般消費者向けアプリの会員管理には使わない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          }
        ]
      },
      {
        "id": "security-multi-account",
        "name": "アカウント統制と設定の評価・修復",
        "primaryQuestions": 3,
        "concepts": [
          {
            "id": "org.scp-scope",
            "name": "SCPの適用範囲",
            "summary": "SCPは組織のメンバーアカウントだけに効き、管理アカウントのユーザーやロールには効かない。サービスにリンクされたロールの操作も制限できない。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 4,
            "examDomainsOfPrimaryQuestions": {
              "1": 2
            }
          },
          {
            "id": "org.region-restriction",
            "name": "aws:RequestedRegionによるリージョン制限とグローバルサービス",
            "summary": "CloudFront、IAM、Route 53、Supportなどのグローバルサービスへのリクエストはus-east-1に対して行われるため、リージョンで一律に拒否すると使えなくなる。AWSのポリシー例はNotActionでこれらを拒否の対象から外している。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "governance.preventive-vs-detective",
            "name": "予防的な統制と発見的な統制",
            "summary": "SCPなどの予防的な統制は操作そのものを防ぐ。AWS Configのルールなどの発見的な統制は、作成後に検出して修復する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 7,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "config.managed-rules",
            "name": "AWS Configのマネージドルール",
            "summary": "リソースの設定が望ましい状態かを評価し、非準拠を検出するルール。設定の変更そのものを防いだり、設定を有効化したりする機能ではない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "config.rules-remediation",
            "name": "Configルールによる検出と自動修復",
            "summary": "Configルールは設定変更をトリガーにリソースを評価し、非準拠をEventBridgeで通知できる。修復アクションにSystems Manager Automationドキュメントを指定すると自動修復できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          }
        ]
      },
      {
        "id": "security-encryption",
        "name": "データ暗号化・鍵管理・TLS",
        "primaryQuestions": 8,
        "concepts": [
          {
            "id": "kms.aws-managed-vs-customer-managed",
            "name": "カスタマーマネージドキーとAWSマネージドキー",
            "summary": "カスタマーマネージドキーはキーポリシーの編集、有効化・無効化、ローテーション設定を利用者が管理できる。AWSマネージドキーはAWSサービスが管理し、キーポリシーの編集や無効化はできない。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "1": 2
            }
          },
          {
            "id": "kms.key-material-origin",
            "name": "KMSキーのキーマテリアルの出所（インポート・カスタムキーストア）",
            "summary": "KMSにはキーマテリアルをインポートでき、カスタムキーストアとしてCloudHSMクラスターを使うもの（CloudHSMキーストア）と、AWS外の自社HSMなどを使うもの（外部キーストア、XKS）も作れる。インポートとCloudHSMキーストアではキーマテリアルはAWS内のHSMに置かれる。外部キーストアではキーマテリアルはAWSの外に留まるが、SSE-KMSなどのサーバー側の暗号化では平文のデータはAWS側のサービスが扱う。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "kms.key-rotation",
            "name": "KMSキーの自動ローテーション",
            "summary": "カスタマーマネージドキーの自動ローテーションは新しいキーマテリアルを生成するが、キーID・ARN・キーポリシーは変わらず、古いキーマテリアルも保持されるため既存データの再暗号化は不要。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "s3.encryption-options",
            "name": "S3のサーバー側暗号化の方式（SSE-S3・SSE-KMS・SSE-C）",
            "summary": "SSE-S3はS3がキーを完全に管理し、SSE-KMSはKMSのキーでキーポリシーによる利用制御とCloudTrailによる監査ができ、SSE-Cは利用者が毎回リクエストでキーを渡す。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "1": 2
            }
          },
          {
            "id": "s3.encryption-enforcement",
            "name": "S3の暗号化方式の強制",
            "summary": "デフォルト暗号化は暗号化ヘッダーのないアップロードに適用されるだけで、リクエストで別の方式やキーを指定すればそちらが優先される。特定のキーを強制するにはバケットポリシーで条件に合わないPutObjectを拒否する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "s3.bucket-keys",
            "name": "S3バケットキー",
            "summary": "SSE-KMSでバケット単位のキーを使い、KMSへのリクエスト数とコストを削減する機能。KMSへの呼び出しが減るため、CloudTrailのKMSイベントはオブジェクトごとの呼び出し元を示さなくなる。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "s3.secure-transport",
            "name": "aws:SecureTransportによるHTTPS強制",
            "summary": "バケットポリシーでaws:SecureTransportがfalseのリクエストを拒否すると、HTTPによるアクセスを禁止できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "ebs.default-encryption",
            "name": "EBSのデフォルト暗号化",
            "summary": "アカウントのリージョンごとの設定で、有効にするとそのリージョンで新しく作成されるEBSボリュームとスナップショットのコピーが自動的に暗号化される。デフォルトのキーにカスタマーマネージドキーを指定できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "rds.encrypt-existing-instance",
            "name": "暗号化されていないRDSインスタンスの暗号化",
            "summary": "既存の暗号化されていないDBインスタンスを後から暗号化することはできない。スナップショットをKMSキーを指定してコピーして暗号化し、そこから新しいDBインスタンスを復元する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "acm.certificate-types-renewal",
            "name": "ACMの証明書の種類と自動更新",
            "summary": "ACMが発行するパブリック証明書は主要ブラウザに信頼され、DNS検証の証明書はAWSサービスで使用中かつACMのCNAMEレコードが残っていれば自動更新される。インポートした証明書は自動更新されない。AWS Private CAの証明書は社内のTLS通信や認証に使うプライベートPKIの証明書である。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          }
        ]
      },
      {
        "id": "security-threat-detection",
        "name": "セキュリティ評価・脅威検出・調査",
        "primaryQuestions": 6,
        "concepts": [
          {
            "id": "guardduty.protection-plans",
            "name": "GuardDutyの保護プラン",
            "summary": "基本の脅威検出に加え、S3 Protection、EKS Protection、Malware Protection、RDS Protection、Lambda Protectionなど対象別の保護プランを有効にして監視範囲を広げる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "guardduty.threat-detection",
            "name": "GuardDutyによる脅威検出",
            "summary": "VPCフローログ、DNSログ、CloudTrailなどをエージェントなしで分析し、暗号資産マイニングや不正アクセスなどの不審な挙動を検出する。Organizationsの委任管理者から全アカウントで有効化できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 5,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "inspector.vulnerability-scanning",
            "name": "Inspectorによる脆弱性とネットワーク到達性の評価",
            "summary": "EC2インスタンスなどのソフトウェアの既知の脆弱性（CVE）とネットワーク到達性を継続的に評価し、新しいリソースや新しいCVEの公開に応じて自動で再評価する。ハイブリッドスキャンモードではエージェントのないインスタンスもエージェントレスでスキャンできる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "detective.behavior-graph",
            "name": "Detectiveの行動グラフによる調査",
            "summary": "DetectiveはCloudTrail管理イベント、VPCフローログ、GuardDutyの検出結果などを自動で取り込み、エンティティごとの行動グラフとして関連付ける。クエリを書かずに検出結果から調査できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "macie.custom-data-identifiers",
            "name": "Macieのカスタムデータ識別子",
            "summary": "マネージドデータ識別子で検出できない独自形式のデータを、正規表現やキーワードで定義して検出対象に加える機能。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "macie.discovery-methods",
            "name": "Macieの自動化された機密データ検出と検出ジョブ",
            "summary": "Macieの自動化された機密データ検出はS3バケットを継続的に評価し、代表的なオブジェクトをサンプリングして検査する。検出ジョブでは検査範囲と実行頻度を指定できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "securityhub.cross-region-aggregation",
            "name": "Security Hub CSPMのクロスリージョン集約",
            "summary": "Security Hub CSPMの検出結果はリージョンごとに管理されるため、複数リージョンの結果を1か所で見るには集約リージョンを指定したクロスリージョン集約を設定する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "securityhub.insights",
            "name": "Security Hub CSPMのインサイト",
            "summary": "検出結果をリソースなどの属性でグループ化・集計して表示する機能。API呼び出しや通信の履歴そのものは扱わない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "securityhub.security-standards",
            "name": "Security Hub CSPMのセキュリティ標準と検出結果の集約",
            "summary": "Security Hub CSPMはベストプラクティスに対する設定の準拠状況を評価し、GuardDuty、Inspector、Macieなどの検出結果を集約して重要度ごとに表示する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "security.automated-response",
            "name": "検出結果をきっかけにした自動対応",
            "summary": "GuardDutyなどの検出結果をEventBridgeのルールで受け取り、Lambda関数などで隔離や通知を自動実行する構成。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "trusted-advisor.security-checks",
            "name": "Trusted Advisorのセキュリティチェック",
            "summary": "ベストプラクティスに基づき、一部のリソースの公開状態やセキュリティ設定を確認するチェック。組織外アカウントへの共有を網羅的・継続的に分析するものではない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          }
        ]
      },
      {
        "id": "security-edge-protection",
        "name": "境界の防御（WAF・Shield・Network Firewall）",
        "primaryQuestions": 5,
        "concepts": [
          {
            "id": "waf.managed-rule-groups",
            "name": "WAFのAWSマネージドルールグループの選択",
            "summary": "AWSマネージドルールグループは攻撃の種類ごとに用意されている。SQLデータベースルールグループはSQLインジェクション、Amazon IP評価リストは悪意あるIP、匿名IPリストはVPNやプロキシなどを対象にし、Bot Controlは追加料金がかかる。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "1": 2
            }
          },
          {
            "id": "waf.protected-resources",
            "name": "WAFが保護する対象",
            "summary": "WAFはCloudFront、ALB、API Gatewayなどに関連付け、受信するHTTP(S)リクエストを検査する。インスタンスからのアウトバウンド通信は検査できない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "waf.rate-based-rules",
            "name": "WAFのレートベースルール",
            "summary": "IPアドレス（転送元IPを含む）や、ヘッダー・クエリ文字列などのカスタム集計キーの単位で、評価期間（1・2・5・10分）内のリクエスト数を制限する。超過時のアクションはAllow以外（Block、Count、CAPTCHA、Challenge）から選ぶ。毎秒単位の制限や月単位のクォータは設定できない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "shield.standard-vs-advanced",
            "name": "Shield StandardとShield Advanced",
            "summary": "Shield Standardは追加料金なしでレイヤー3/4の一般的なDDoS攻撃を自動緩和する。Shield Advancedは高度な検知・緩和、SRTによる24時間365日の支援、DDoSに起因する利用料金増加のコスト保護を提供する。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "1": 2
            }
          },
          {
            "id": "fms.prerequisites",
            "name": "Firewall Managerの前提条件",
            "summary": "AWS Organizationsのすべての機能の有効化、管理アカウントからのFirewall Manager管理者アカウントの指定、対象のアカウントとリージョンでのAWS Configの有効化が必要。ウェブACLはポリシーが自動で作成・関連付ける。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "network-firewall.use-cases",
            "name": "AWS Network Firewallの用途",
            "summary": "VPCに配置してトラフィックを検査・フィルタリングする、ステートフルなマネージドファイアウォール兼侵入検知・防止（IPS）サービス。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "route53.dns-firewall",
            "name": "Route 53 Resolver DNS Firewall",
            "summary": "VPCからのDNSクエリをドメインリストで許可・ブロックする機能。名前解決の段階での制御のため、IPアドレスを直接指定した通信は防げない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          }
        ]
      },
      {
        "id": "security-secrets",
        "name": "認証情報・設定値の保管と更新",
        "primaryQuestions": 2,
        "concepts": [
          {
            "id": "secretsmanager.rotation-strategies",
            "name": "Secrets Managerのローテーション戦略（単一ユーザーと交代ユーザー）",
            "summary": "単一ユーザー戦略では更新中に認証が拒否されるリスクがある。交代ユーザー戦略ではローテーション中に取得したシークレットに有効な認証情報が含まれる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "secretsmanager.vs-parameter-store",
            "name": "Secrets ManagerとParameter Storeの使い分け",
            "summary": "Secrets ManagerはRDSなどの認証情報の自動ローテーションを備える。Parameter StoreのSecureStringは暗号化保存できるがローテーション機能はない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "systems-manager.parameter-store-tiers",
            "name": "Parameter Storeの標準パラメータとアドバンスドパラメータ",
            "summary": "標準パラメータは追加料金なし、アドバンスドパラメータはパラメータごとに月額料金がかかり、大きな値やパラメータポリシー（有効期限の通知など）が使える。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          }
        ]
      },
      {
        "id": "security-content-access",
        "name": "コンテンツのアクセス認可（S3・CloudFront）",
        "primaryQuestions": 2,
        "concepts": [
          {
            "id": "cloudfront.origin-access-control",
            "name": "CloudFrontのオリジンアクセスコントロール（OAC）",
            "summary": "S3オリジンへのアクセスをCloudFrontディストリビューション経由のみに制限する仕組み。S3バケットへの直接アクセスを防げる。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1,
              "3": 1
            }
          },
          {
            "id": "cloudfront.signed-urls-vs-cookies",
            "name": "CloudFrontの署名付きURLと署名付きCookie",
            "summary": "署名付きURLは個別ファイルへのアクセス制限に使い、署名付きCookieは複数の制限付きファイルへのアクセスを許可する際や既存URLを変えたくない際に使う。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "s3.presigned-urls",
            "name": "S3の署名付きURL",
            "summary": "署名者の権限で特定のオブジェクトへの一時的なアクセスを許可するURL。発行するにはバックエンドなどで認証情報を持つ処理が必要。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {}
          }
        ]
      }
    ]
  },
  {
    "id": "networking",
    "name": "ネットワークとコンテンツ配信",
    "primaryQuestions": 17,
    "middle": [
      {
        "id": "networking-vpc",
        "name": "VPCの経路とトラフィックの制御",
        "primaryQuestions": 2,
        "concepts": [
          {
            "id": "vpc.route-table-longest-prefix",
            "name": "VPCルートテーブルの最長プレフィックス一致",
            "summary": "VPCのルート選択では、原則として宛先に一致する最も具体的なルート（最長プレフィックス一致）が優先される。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "vpc.security-group-references",
            "name": "セキュリティグループの参照",
            "summary": "セキュリティグループのルールの送信元・宛先に別のセキュリティグループを指定でき、IPアドレスが変わる環境でもそのグループに属するリソースだけを許可できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "vpc.security-group-vs-nacl",
            "name": "セキュリティグループとネットワークACLの違い",
            "summary": "セキュリティグループはインスタンス単位のステートフルなファイアウォールで許可ルールのみ。ネットワークACLはサブネット単位のステートレスなファイアウォールで、許可と拒否のルールをルール番号の小さい順に評価する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "vpc.nat-gateway-vs-nat-instance",
            "name": "NAT GatewayとNATインスタンス",
            "summary": "NAT Gatewayはマネージドで可用性が高い。NATインスタンスは自前のEC2で運用負荷がかかる。どちらもインターネット向けの経路である。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          }
        ]
      },
      {
        "id": "networking-private-access",
        "name": "VPCエンドポイントとプライベート接続",
        "primaryQuestions": 3,
        "concepts": [
          {
            "id": "vpc.endpoint-policy",
            "name": "VPCエンドポイントポリシーの効果範囲",
            "summary": "エンドポイントポリシーは、そのエンドポイントを経由するリクエストだけを制限する。IAMの権限を付与するものではない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "vpc.gateway-endpoint-scope",
            "name": "ゲートウェイエンドポイントを利用できる範囲",
            "summary": "S3やDynamoDBのゲートウェイエンドポイントはVPC内のリソースからの通信に使うもので、オンプレミスからVPNやDirect Connect経由では利用できない。オンプレミスからはインターフェイスエンドポイントを使う。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "vpc.gateway-vs-interface-endpoint",
            "name": "ゲートウェイエンドポイントとインターフェースエンドポイント",
            "summary": "S3とDynamoDB向けのゲートウェイエンドポイントはルートテーブルにルートを追加する方式で追加料金がかからない。インターフェースエンドポイント（PrivateLink）はサブネットにENIを作成し、時間料金とデータ処理料金がかかる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "privatelink.endpoint-services",
            "name": "VPCエンドポイントサービス（PrivateLink）による提供",
            "summary": "PrivateLinkではNLBやGWLBを使ったエンドポイントサービスを公開し、利用者はインターフェースVPCエンドポイントで接続する。NLBを用いる第三者サービスとの接続ではCIDR重複に対応し、利用者への許可と接続承認を設定できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "s3.source-vpce-condition",
            "name": "aws:SourceVpceによるアクセス元VPCエンドポイントの制限",
            "summary": "バケットポリシーでaws:SourceVpceが特定のエンドポイントIDと一致しないリクエストを拒否し、特定のVPCエンドポイント経由のアクセスだけに限定する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          }
        ]
      },
      {
        "id": "networking-interconnect",
        "name": "VPC共有・VPC間接続・ハイブリッド接続",
        "primaryQuestions": 3,
        "concepts": [
          {
            "id": "vpc.peering-vs-transit-gateway",
            "name": "VPCピアリングとTransit Gatewayの使い分け",
            "summary": "Transit Gatewayは多数のVPCを集約して接続できるがデータ処理料金がかかり、VPCピアリングは2つのVPCを直接接続してデータ処理料金がかからない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "transit-gateway.use-cases",
            "name": "Transit Gatewayの用途と制約",
            "summary": "Transit GatewayはVPCとオンプレミスネットワークを接続するネットワークハブ。CIDRが同一または重複するVPC間のルーティングには対応せず、アタッチメントと処理トラフィックに課金する。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "vpc.sharing",
            "name": "VPCの共有（AWS RAM）",
            "summary": "所有者アカウントがVPC・サブネット・ルートテーブル・NATゲートウェイなどを管理し、AWS RAMで同じ組織の参加者アカウントとサブネットを共有する。参加者は共有サブネットに自分のリソースを作成してその費用を負担し、NATゲートウェイやVPCエンドポイントなどの料金は所有者が負担する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "direct-connect.vs-vpn",
            "name": "Direct ConnectとSite-to-Site VPNの使い分け",
            "summary": "Direct Connectはインターネットを経由しない専用接続で、帯域幅とレイテンシーが安定する。導入に数週間以上かかることがある。Site-to-Site VPNはすぐに構築できるが、インターネットを経由するため性能が変動する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          }
        ]
      },
      {
        "id": "networking-load-balancing",
        "name": "ロードバランシング",
        "primaryQuestions": 4,
        "concepts": [
          {
            "id": "elb.alb-vs-nlb",
            "name": "ALBとNLBの使い分け",
            "summary": "ALBはレイヤー7でHTTP/HTTPSを扱い、パスやホストによるルーティングができる。NLBはレイヤー4でTCP/UDP/TLSを扱い、高スループット・低レイテンシで、AZごとにElastic IPアドレスを割り当てて固定IPを提供できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "elb.cross-zone-load-balancing",
            "name": "クロスゾーン負荷分散",
            "summary": "ロードバランサーのノードが、自身のAZだけでなくすべての有効なAZのターゲットにリクエストを分散する設定。ALBでは既定で有効。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "elb.deregistration-delay",
            "name": "ターゲットグループの登録解除の遅延（Connection Draining）",
            "summary": "登録解除中のターゲットには新しいリクエストを送らず、処理中のリクエストは設定した時間まで完了を待ってから接続を閉じる。既定値は300秒。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "elb.idle-timeout",
            "name": "ロードバランサーの接続アイドルタイムアウト",
            "summary": "データの送受信がない状態が続いた接続をロードバランサーが閉じるまでの時間。ターゲットの登録解除時の動作には影響しない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "elb.listener-rules",
            "name": "ALBのリスナールール（パス・ホストベースのルーティング）",
            "summary": "ALBのリスナールールでは、URLパスやホスト名、ヘッダーなどの条件に応じて異なるターゲットグループにリクエストを転送できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "elb.load-balancer-types",
            "name": "ALB・NLB・GWLBの使い分け",
            "summary": "ALBはレイヤー7（HTTP/HTTPS/gRPC）でパスやホストによる振り分けができる。NLBはレイヤー4（TCP/UDP/TLS）で動作し、AZごとにElastic IPを割り当てて固定IPを提供できる。GWLBはファイアウォールなどの仮想アプライアンスにトラフィックを透過的に通すためのもの。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "elb.sticky-sessions",
            "name": "ロードバランサーのスティッキーセッション",
            "summary": "Cookieを使って同じ利用者のリクエストを同じターゲットに送り続ける機能。セッション情報自体はインスタンス上に残るため、インスタンスが失われるとセッションも失われる。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "elb.tls-termination",
            "name": "ロードバランサーでのTLS終端とパススルー",
            "summary": "ALBのHTTPSリスナーやNLBのTLSリスナーはロードバランサーでTLSを復号する。エンドツーエンドで途中復号させないには、NLBのTCPリスナーでそのまま転送し、ターゲットでTLSを終端する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "elb.weighted-target-groups",
            "name": "ALBの加重ターゲットグループ",
            "summary": "ALBのリスナールールのforwardアクションでは、複数のターゲットグループに重みを指定して、一致するリクエストを重みに応じて振り分ける。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          }
        ]
      },
      {
        "id": "networking-dns",
        "name": "DNSとルーティング（Route 53）",
        "primaryQuestions": 3,
        "concepts": [
          {
            "id": "route53.alias-records",
            "name": "Route 53のエイリアスレコード",
            "summary": "エイリアスレコードはゾーンの頂点にも作成でき、ALBやCloudFrontなどのAWSリソースを指すと、IPアドレスが変わっても自動的に最新のアドレスを返す。AWSのリソースを指すエイリアスレコードへのクエリは無料。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "route53.evaluate-target-health",
            "name": "Route 53のヘルスチェックとターゲットのヘルスの評価",
            "summary": "レコードにヘルスチェックを関連付けるか、エイリアスレコードでターゲットのヘルスの評価を有効にすると、異常なリソースを指すレコードは応答されなくなり、自動的に別のレコードに切り替わる。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 2
            }
          },
          {
            "id": "route53.routing-policies",
            "name": "Route 53のルーティングポリシーの使い分け",
            "summary": "フェイルオーバー（アクティブ-パッシブ）、レイテンシーベース、加重、位置情報、複数値回答などのポリシーがあり、平常時にどこへトラフィックを流すかと障害時の挙動が異なる。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 5,
            "examDomainsOfPrimaryQuestions": {
              "2": 2
            }
          }
        ]
      },
      {
        "id": "networking-edge-delivery",
        "name": "エッジ配信・キャッシュ・高速化",
        "primaryQuestions": 3,
        "concepts": [
          {
            "id": "cloudfront.data-transfer-cost",
            "name": "CloudFrontによるデータ転送費用の削減",
            "summary": "S3からCloudFrontへのデータ転送には料金がかからず、エッジでキャッシュされたコンテンツはオリジンから取得されないため、繰り返し配信されるコンテンツの転送費用と速度を改善できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "cloudfront.dynamic-content-caching",
            "name": "CloudFrontでキャッシュできるコンテンツ",
            "summary": "CloudFrontのキャッシュは多くの利用者に共通する静的なコンテンツで効果が大きい。ログインしたユーザーごとに異なる動的コンテンツはキャッシュしにくく、オリジンの負荷はほとんど減らない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "cloudfront.origin-failover",
            "name": "CloudFrontのオリジンフェイルオーバー",
            "summary": "プライマリとセカンダリのオリジンを持つオリジングループを作成し、プライマリが指定したステータスコードを返す（503・504を指定すれば接続失敗やタイムアウトも含む）と、CloudFrontが同じリクエストをセカンダリに送り直す。対象はGET・HEAD・OPTIONSのリクエストに限られる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "cloudfront.origin-shield",
            "name": "CloudFrontのOrigin Shield",
            "summary": "オリジンの前段に追加のキャッシュ層を置いてリクエストを集約し、キャッシュヒット率を高めてオリジンの負荷を減らす機能。オリジン障害時の切り替えは行わない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "global-accelerator.vs-cloudfront",
            "name": "Global AcceleratorとCloudFrontの使い分け",
            "summary": "Global Acceleratorは2つの静的なエニーキャストIPアドレスでAWSのグローバルネットワークを経由させ、TCP・UDPの通信を安定させ、異常なエンドポイントを1分未満で検出して切り離す。CloudFrontはHTTP/HTTPSのキャッシュ可能なコンテンツと動的コンテンツを配信するCDN。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          }
        ]
      }
    ]
  },
  {
    "id": "compute",
    "name": "コンピューティング",
    "primaryQuestions": 20,
    "middle": [
      {
        "id": "compute-ec2",
        "name": "EC2の選定・配置・容量確保・状態監視",
        "primaryQuestions": 3,
        "concepts": [
          {
            "id": "ec2.burstable-instances",
            "name": "バースト可能なインスタンス",
            "summary": "T系などのバースト可能なインスタンスは、CPUクレジットの範囲でベースラインを超える性能を出せる。クレジットを使い切ると性能が落ち（標準モード）、アクセスがない時間も料金はかかる。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "ec2.placement-groups",
            "name": "EC2の配置グループ（クラスター・スプレッド・パーティション）",
            "summary": "クラスター配置グループは1つのAZ内で近くにまとめて低レイテンシー・高スループットを実現する。スプレッド配置グループは各インスタンスを異なるラックに置き（1AZあたり最大7台）、パーティション配置グループはHDFSやCassandraなど大規模分散システム向けにラックのグループ単位で分離する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "ec2.rightsizing-instance-selection",
            "name": "使用率に基づくインスタンスタイプの選定",
            "summary": "ピーク時のCPUとメモリの使用量を算出し、余裕を残して賄える最小のインスタンスを、ファミリーごとのvCPU・メモリ比とアーキテクチャの制約を踏まえて選ぶ。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "ec2.status-checks",
            "name": "EC2のステータスチェック",
            "summary": "EC2のシステム・インスタンスのステータスチェックは、ホスト（ハードウェアなど）とインスタンス（OS・ネットワーク設定など）の問題を検知するもので、アプリケーションの応答は確認しない。アプリケーションの監視には任意で設定するアプリケーションステータスチェック（HTTP/HTTPS）があり、CloudWatchアラームで復旧などを自動化できる。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "ec2.capacity-reservations",
            "name": "EC2オンデマンドキャパシティ予約",
            "summary": "特定のAZで指定したインスタンスタイプの容量を確保する仕組み。期間のコミットメントは不要だが、予約が有効な間は使用の有無にかかわらずオンデマンド料金と同額が発生する。Savings Plansやリージョンのリザーブドインスタンスの割引を組み合わせられる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          }
        ]
      },
      {
        "id": "compute-auto-scaling",
        "name": "Auto Scaling",
        "primaryQuestions": 7,
        "concepts": [
          {
            "id": "autoscaling.cooldown",
            "name": "Auto Scalingのクールダウン期間",
            "summary": "クールダウン期間は、シンプルスケーリングでスケーリングの後に次のスケーリングを開始するまでの待ち時間。新しいインスタンスの初期化時間は変わらない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "autoscaling.grace-period-vs-warmup",
            "name": "ヘルスチェックの猶予期間とインスタンスウォームアップ",
            "summary": "ヘルスチェックの猶予期間は起動直後のインスタンスがヘルスチェック不合格で置き換えられるのを防ぐ設定。インスタンスウォームアップは起動直後のメトリクスをスケーリングの判断から除外する設定。どちらもトラフィックの送信タイミングは変えない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "autoscaling.health-checks",
            "name": "Auto Scalingグループのヘルスチェックの種類と猶予期間",
            "summary": "Auto Scalingグループは既定でEC2のステータスチェックだけを使う。ELBのヘルスチェックを有効にすると、ターゲットグループで異常と判定されたインスタンスも置き換えられる。猶予期間は起動直後の判定を遅らせる設定。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "autoscaling.lifecycle-hooks",
            "name": "Auto Scalingのライフサイクルフック",
            "summary": "起動時のライフサイクルフックはインスタンスをPending:Waitに置き、カスタム処理を実行する。処理完了またはタイムアウトで起動処理が進み、ELB連携時はInServiceに達する前に登録される。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "2": 2
            }
          },
          {
            "id": "autoscaling.mixed-instances-policy",
            "name": "Auto Scalingの混合インスタンスポリシー",
            "summary": "1つのAuto Scalingグループで複数のインスタンスタイプとオンデマンド・スポットの購入オプションを組み合わせる設定。多数のタイプとAZを指定するとスポットの容量プールが増え、容量不足の影響を受けにくくなる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "autoscaling.predictive-scaling",
            "name": "Auto Scalingの予測スケーリング",
            "summary": "過去のメトリクスから日次・週次の周期的な負荷を予測し、需要が増える前に容量を確保するスケーリングポリシー。事前起動の時間を指定でき、ターゲット追跡スケーリングと併用できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "autoscaling.queue-backlog-scaling",
            "name": "SQSのバックログに基づくAuto Scaling",
            "summary": "キューに滞留しているメッセージ数をインスタンス数で割った「インスタンスあたりのバックログ」をメトリクスにして、処理待ちの量に応じてワーカーのAuto Scalingグループを増減させる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "autoscaling.scaling-policies",
            "name": "Auto Scalingのスケーリングポリシーの種類",
            "summary": "ターゲット追跡は目標値を指定するだけでアラームと調整量を自動管理する。ステップ・シンプルスケーリングはアラームと調整量を自分で設計する。スケジュールされたアクションは予測可能な周期的変動向け。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "autoscaling.scheduled-actions",
            "name": "スケジュールされたスケーリングとターゲット追跡",
            "summary": "スケジュールされたスケーリングは予測できる時刻に容量を変え、ターゲット追跡はメトリクスを目標値に保つよう負荷に応じて容量を増減する。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "autoscaling.warm-pools",
            "name": "Auto Scalingのウォームプール",
            "summary": "ウォームプールは事前に初期化したインスタンスを待機させ、スケールアウト時の初期化時間を省く機能。待機状態はStopped・Running・Hibernatedから選べ、Stoppedではインスタンスの料金がかからず、ボリュームとアタッチしたElastic IPアドレスの料金だけになる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          }
        ]
      },
      {
        "id": "compute-lambda",
        "name": "Lambdaの実行モデルと失敗時の扱い",
        "primaryQuestions": 7,
        "concepts": [
          {
            "id": "lambda.execution-limits",
            "name": "Lambdaの実行時間とリソースの上限",
            "summary": "Lambda関数の1回の実行は最大30分（1,800秒）で、メモリ（最大10,240MB）やエフェメラルストレージ（最大10,240MB）にも上限がある。長時間・大量データの処理はGlue、ECS/Fargate、EMRなどを検討する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "lambda.provisioned-concurrency",
            "name": "Lambdaのプロビジョニングされた同時実行数",
            "summary": "事前に初期化された実行環境を確保してコールドスタートを減らす機能。設定中は呼び出しの有無にかかわらず料金が発生し、関数のバージョンやエイリアス単位で設定する。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {
              "2": 1,
              "4": 1
            }
          },
          {
            "id": "lambda.reserved-concurrency",
            "name": "Lambdaの予約された同時実行数",
            "summary": "関数全体の同時実行数の上限と確保を設定する。呼び出し元ごとの制限やリクエスト数のクォータには使えない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 5,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "lambda.snapstart",
            "name": "Lambda SnapStart",
            "summary": "発行したバージョンの初期化済み実行環境のスナップショットから再開してコールドスタートを短縮する。スナップショットは複数の実行環境で再利用されるため、接続や乱数の状態などの一意性が必要なものはランタイムフック（afterRestore）で復元後に再初期化する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "lambda.event-source-mapping",
            "name": "Lambdaのイベントソースマッピング",
            "summary": "SQS、Kinesis、DynamoDB Streamsなどからレコードを読み取って関数を呼び出す。フィルター条件に合わないレコードでは関数が呼び出されない。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "2": 1,
              "4": 1
            }
          },
          {
            "id": "lambda.partial-batch-response",
            "name": "部分的なバッチレスポンス",
            "summary": "SQSなどのイベントソースマッピングで、関数が失敗したメッセージのIDだけを返すと、成功したメッセージは再処理されない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "lambda.failure-handling",
            "name": "Lambdaの失敗時の扱い（呼び出し方式ごと）",
            "summary": "非同期呼び出しでは失敗時の送信先や関数のデッドレターキューを使う。イベントソースマッピングでは、Kinesis・DynamoDB Streamsなどはマッピング側の失敗時の送信先を使い、SQSはキュー側のリドライブポリシーによるデッドレターキューで隔離する。いずれの場合も、関数の非同期呼び出しのデッドレターキューは使われない。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "2": 2
            }
          },
          {
            "id": "lambda.destinations-vs-dlq",
            "name": "Lambdaの非同期呼び出しの送信先とデッドレターキュー",
            "summary": "非同期呼び出しの失敗時の送信先（Destinations）には、元のイベントに加えて失敗の条件や呼び出し回数、関数の応答（エラーの内容）を含む記録が送られる。関数のデッドレターキューに送られるのはイベントと、リクエストID・エラーコード・エラーメッセージの属性だけ。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          }
        ]
      },
      {
        "id": "compute-containers-batch",
        "name": "コンテナとバッチ処理",
        "primaryQuestions": 3,
        "concepts": [
          {
            "id": "containers.ecs-vs-eks",
            "name": "ECSとEKSの使い分け",
            "summary": "ECSはAWS独自のシンプルなコンテナオーケストレーション。EKSはマネージドKubernetesで、Kubernetesのエコシステムを使えるが、マニフェストやアドオン、クラスターのバージョンアップの管理が必要で、コントロールプレーンの料金もかかる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "ecs.launch-types",
            "name": "ECSのFargateとEC2起動タイプ",
            "summary": "Fargateではサーバーやクラスター容量を管理せず、タスク定義ごとにCPUとメモリを指定してコンテナを実行できる。EC2起動タイプではインスタンスのAMI更新やパッチ適用が利用者の責任として残る。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "ecs.service-auto-scaling",
            "name": "ECSサービスのAuto Scaling",
            "summary": "ECSサービスのAuto Scalingでは、目標メトリクス、CloudWatchアラーム、スケジュールなどに基づいて実行するタスク数を増減できる。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "eks.compute-options",
            "name": "EKSのノードの選択肢（マネージド型ノードグループ・セルフマネージド型・Fargate）",
            "summary": "マネージド型ノードグループはEC2ノードのプロビジョニングとライフサイクルをEKSが管理し、更新時にPodを退避させながら順次入れ替える。起動テンプレートでカスタムAMIも指定できる。セルフマネージド型は更新を自分で行う。FargateはノードがなくDaemonSetやカスタムAMIを使えない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "batch.compute-environments",
            "name": "AWS Batchのコンピューティング環境",
            "summary": "AWS Batchのマネージドコンピューティング環境では、オンデマンドやスポットのインスタンスをBatchが起動・管理し、ジョブの再試行も設定できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          }
        ]
      }
    ]
  },
  {
    "id": "storage",
    "name": "ストレージ",
    "primaryQuestions": 22,
    "middle": [
      {
        "id": "storage-s3-classes",
        "name": "S3ストレージクラス・ライフサイクル・使用状況",
        "primaryQuestions": 9,
        "concepts": [
          {
            "id": "s3.storage-classes",
            "name": "S3ストレージクラスの選択",
            "summary": "S3のストレージクラスは保管料金・取り出し料金・取り出し時間・最低保存期間が異なり、アクセス頻度と取り出しの即時性の要件で選ぶ。",
            "primaryQuestions": 4,
            "wrongOptionRefs": 7,
            "examDomainsOfPrimaryQuestions": {
              "4": 4
            }
          },
          {
            "id": "s3.intelligent-tiering",
            "name": "S3 Intelligent-Tiering",
            "summary": "オブジェクトごとのアクセス状況を監視し、アクセス頻度に応じて階層を自動で移動するストレージクラス。階層間の移動に取り出し料金はかからないが、オブジェクトごとの監視・自動化料金がかかる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "s3.lifecycle-rules",
            "name": "S3ライフサイクルルール",
            "summary": "ライフサイクルルールで、一定期間後のストレージクラスの移行やオブジェクトの失効を自動化できる。NoncurrentVersionExpirationを使うと、最新ではなくなったバージョンを指定日数後に削除できる。",
            "primaryQuestions": 5,
            "wrongOptionRefs": 6,
            "examDomainsOfPrimaryQuestions": {
              "2": 1,
              "4": 4
            }
          },
          {
            "id": "s3.glacier-retrieval-tiers",
            "name": "S3 Glacierの取り出し階層",
            "summary": "Glacier Flexible Retrievalからの復元では、迅速（Expedited、通常1〜5分）、標準（Standard、通常3〜5時間）、大容量（Bulk、通常5〜12時間）を選べ、速いほど高価になる。復元したコピーを利用できる日数を指定でき、S3バッチオペレーションで大量のオブジェクトの復元を一括で要求できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "s3.incomplete-multipart-upload",
            "name": "未完了のマルチパートアップロードの削除",
            "summary": "未完了のマルチパートアップロードではアップロード済みパートのストレージ料金が発生する。AbortIncompleteMultipartUploadのライフサイクルルールで、開始から指定日数後に中止・削除の対象にできる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "s3.storage-lens",
            "name": "S3 Storage Lensによる使用状況の可視化",
            "summary": "Organizationsと統合して全アカウント・全リージョンのS3の使用状況とアクティビティを1つのダッシュボードに集約し、コスト最適化やデータ保護の推奨事項を示す機能。高度なメトリクスは有料。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          }
        ]
      },
      {
        "id": "storage-s3-protection",
        "name": "S3のデータ保護とレプリケーション",
        "primaryQuestions": 6,
        "concepts": [
          {
            "id": "s3.versioning",
            "name": "S3のバージョニング",
            "summary": "バージョニングを有効にすると、上書き時に以前のバージョンが保持され、削除時は削除マーカーが追加されるだけになるため、以前のバージョンから復元できる。通常の更新操作はそのまま行える。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "s3.mfa-delete",
            "name": "S3のMFA Delete",
            "summary": "バージョニングされたバケットで、バージョンの完全削除やバージョニング状態の変更にMFA認証を要求する機能。保持期間の強制はできない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "s3.object-lock-modes",
            "name": "S3オブジェクトロックの保持モード",
            "summary": "コンプライアンスモードでは保持期間中、ルートユーザーを含めて誰も削除・上書きできない。ガバナンスモードは特別な権限があれば保持を解除できる。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 4,
            "examDomainsOfPrimaryQuestions": {
              "1": 2
            }
          },
          {
            "id": "s3.replication-rtc",
            "name": "S3レプリケーションとS3 RTC",
            "summary": "S3レプリケーションには同一リージョン（SRR）とクロスリージョン（CRR）があり、どちらも両バケットのバージョニングが必要で、ルール設定後に保存されたオブジェクトが対象になる（既存オブジェクトはS3バッチレプリケーション）。S3 RTCを有効にすると、ほとんどのオブジェクトを数秒で、99.9%を15分以内に複製するとされ、SLAでは月間の割合が下回った場合にサービスクレジットが提供される。レプリケーションメトリクスと、15分を超えた場合のイベント通知（OperationMissedThresholdなど）が使える。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 5,
            "examDomainsOfPrimaryQuestions": {
              "2": 2
            }
          },
          {
            "id": "s3.delete-marker-replication",
            "name": "削除マーカーのレプリケーション",
            "summary": "削除マーカーを複製すると、レプリカ側でもオブジェクトが削除されたように見える。複製しなければ、レプリカ側では元のオブジェクトをそのまま読み取れる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          }
        ]
      },
      {
        "id": "storage-s3-performance",
        "name": "S3の性能とデータ転送",
        "primaryQuestions": 2,
        "concepts": [
          {
            "id": "s3.multipart-upload",
            "name": "S3のマルチパートアップロード",
            "summary": "マルチパートアップロードは大きなオブジェクトを複数のパートに分けて並列にアップロードする方法。スループットが向上し、失敗したパートだけを再送すればよい。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "s3.byte-range-fetches",
            "name": "S3のバイト範囲指定GET",
            "summary": "Rangeヘッダーでバイト範囲を指定した複数のGETリクエストを並列に実行し、大きなオブジェクトの読み込みスループットを高める手法。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "s3.prefix-request-rate",
            "name": "S3のプレフィックスごとのリクエストレート",
            "summary": "S3はパーティション化されたプレフィックスごとに1秒あたり少なくとも3,500件のPUT/COPY/POST/DELETEと11,000件のGET/HEADを処理でき、リクエストを多数のプレフィックスに分散すると全体のリクエストレートを高められる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "s3.transfer-acceleration",
            "name": "S3 Transfer Acceleration",
            "summary": "エッジロケーションを経由して、遠隔地のクライアントとS3バケットの間のアップロードとダウンロードを高速化する機能で、追加料金がかかる。データ転送の費用そのものは減らない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 5,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          }
        ]
      },
      {
        "id": "storage-block-file",
        "name": "ブロック・ファイルストレージの選定と性能",
        "primaryQuestions": 5,
        "concepts": [
          {
            "id": "ebs.volume-types",
            "name": "EBSボリュームタイプの選定",
            "summary": "io2 Block Expressは高いIOPSと安定したサブミリ秒のレイテンシーが必要なデータベース向けのSSD。st1は大きなデータの順次読み書きを安価に処理するHDD、sc1はアクセス頻度の低いデータ向けで最も低コスト・低性能。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "ebs.multi-attach",
            "name": "EBSマルチアタッチ",
            "summary": "EBSマルチアタッチは、io1・io2のボリュームを同じアベイラビリティーゾーン内の複数のインスタンスにアタッチする機能。複数のインスタンスから同時に書き込むにはクラスター対応のファイルシステムが必要。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "efs.performance-modes",
            "name": "EFSのパフォーマンスモード",
            "summary": "EFSのパフォーマンスモードには汎用と最大I/Oがあり、最大I/Oは高度な並列アクセス向けだがレイテンシーが高くなる。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "efs.throughput-modes",
            "name": "EFSのスループットモード",
            "summary": "EFSのスループットモードにはElastic、プロビジョンド、バーストがあり、Elasticは負荷に応じて自動で拡張・縮小し、読み書きしたデータ量に応じて課金される。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "fsx.lustre-s3-integration",
            "name": "FSx for LustreとS3の連携（データリポジトリの関連付け）",
            "summary": "FSx for LustreはHPCや機械学習向けの高性能な並列ファイルシステムで、S3バケットとデータリポジトリを関連付けるとS3のオブジェクトをファイルとして読み込み、結果をS3にエクスポートできる。スクラッチは短期処理向けで低コスト、永続は長期利用向け。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "storage.efs-vs-fsx-vs-ebs",
            "name": "共有ファイルストレージの選定（EFS・FSx・EBS・S3）",
            "summary": "LinuxのPOSIX準拠の共有ファイルシステムで容量の自動増減が必要ならEFS、WindowsのSMB・Active Directory・NTFSのアクセス許可・DFS名前空間ならFSx for Windows File Server、HPCや機械学習の高性能な並列処理ならFSx for Lustreを選ぶ。S3はオブジェクトストレージでマウント前提のアプリにはコード変更が必要。",
            "primaryQuestions": 3,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {
              "3": 3
            }
          }
        ]
      },
      {
        "id": "storage-hybrid",
        "name": "ハイブリッドストレージ（Storage Gateway）",
        "primaryQuestions": 1,
        "concepts": [
          {
            "id": "storage-gateway.gateway-types",
            "name": "Storage Gatewayの種類の使い分け",
            "summary": "S3 File GatewayはSMB/NFSのファイル共有を提供してファイルをS3オブジェクトとして1対1で保存し、よく使うデータをローカルキャッシュから低レイテンシーで提供する。ボリュームゲートウェイはiSCSIのブロックストレージ、テープゲートウェイは仮想テープを提供する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          }
        ]
      }
    ]
  },
  {
    "id": "database",
    "name": "データベース",
    "primaryQuestions": 24,
    "middle": [
      {
        "id": "database-rds-ha",
        "name": "RDSの可用性・負荷分散・接続管理",
        "primaryQuestions": 3,
        "concepts": [
          {
            "id": "rds.read-replica-vs-multi-az",
            "name": "RDSのリードレプリカとマルチAZの使い分け",
            "summary": "マルチAZ DBインスタンス配置は同期レプリケーションと自動フェイルオーバーによる可用性のための機能で、スタンバイは読み取りに使えない。リードレプリカは非同期レプリケーションによる読み取りのスケーリングのための機能。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "2": 2
            }
          },
          {
            "id": "rds.multi-az-instance-vs-cluster",
            "name": "マルチAZ DBインスタンス配置とマルチAZ DBクラスター配置",
            "summary": "マルチAZ DBインスタンス配置はスタンバイ1台がフェイルオーバー専用で読み取り不可。マルチAZ DBクラスター配置は読み取り可能なスタンバイ2台を持つ別の配置形態。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "rds.cross-region-read-replica",
            "name": "クロスリージョンリードレプリカ",
            "summary": "別リージョンに非同期で複製される読み取り専用のレプリカ。昇格は手動で、昇格すると独立したインスタンスになる。直前のトランザクションを失う可能性がある。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 4,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "rds.vertical-vs-horizontal-scaling",
            "name": "データベースの垂直スケーリングと読み取りの水平分散",
            "summary": "インスタンスクラスを大きくする垂直スケーリングには上限があり、変更時にダウンタイムが発生しうる。読み取りが多い負荷はリードレプリカなどに分散するほうが持続的に対応できる。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "rds.proxy-connection-pooling",
            "name": "RDS Proxyによる接続プーリング",
            "summary": "RDS Proxyはアプリケーションとデータベースの間で接続をプールして共有し、多数のLambda関数などからの接続を少数のデータベース接続に集約する。接続数の超過を防ぎ、接続確立の時間も短縮でき、Secrets ManagerやIAM認証と統合できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          }
        ]
      },
      {
        "id": "database-rds-operations",
        "name": "RDSの運用（復旧・監視・停止）",
        "primaryQuestions": 2,
        "concepts": [
          {
            "id": "rds.snapshot-sharing",
            "name": "RDSスナップショットのアカウント間共有",
            "summary": "スナップショットはアカウントIDを指定して共有できる。暗号化されたスナップショットはパブリックにできず、共有するにはカスタマーマネージドキーで暗号化し、共有先アカウントにキーの使用を許可する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "rds.point-in-time-recovery",
            "name": "RDSのポイントインタイムリカバリ",
            "summary": "自動バックアップとトランザクションログから、保持期間内の任意の時点の新しいDBインスタンスを復元する。復元できるのは最新の復元可能時刻（通常は数分前）までで、復元には時間がかかる。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "rds.stop-start",
            "name": "RDSのDBインスタンスの停止と起動",
            "summary": "RDSのDBインスタンスは一時的に停止でき、停止中はインスタンスの料金がかからない（ストレージの料金はかかる）。停止したインスタンスは7日後に自動的に起動される。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "rds.monitoring-options",
            "name": "RDSのモニタリング手段の使い分け",
            "summary": "CloudWatchの標準メトリクスはインスタンス全体の使用状況、拡張モニタリングはOSのプロセス単位の詳細、Database Insights（Performance Insights）はSQL文・待機イベント単位の負荷を示す。X-Rayはアプリケーション側から見たトレースである。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "cloudwatch.database-insights",
            "name": "CloudWatch Database Insights（Performance Insights）",
            "summary": "データベースの負荷（DB Load）をSQL文、待機イベント、ユーザー、ホストなどに分解して可視化し、負荷の原因を特定できる。Performance Insightsは2026年7月31日に提供終了となり、Database Insightsに移行された。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          }
        ]
      },
      {
        "id": "database-aurora",
        "name": "Aurora",
        "primaryQuestions": 5,
        "concepts": [
          {
            "id": "aurora.cloning",
            "name": "Auroraのクローン",
            "summary": "Auroraのクローンはコピーオンライトで作成時点のデータを持つ別のクラスターを素早く作成する。作成後に元のクラスターに加えられた変更は反映されない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "aurora.custom-endpoints",
            "name": "Auroraのエンドポイントの種類（カスタムエンドポイント）",
            "summary": "クラスターエンドポイントはライター、リーダーエンドポイントはすべてのレプリカに接続を振り分ける。カスタムエンドポイントは指定したインスタンスのグループだけに振り分けられ、ワークロードごとにインスタンスを分離できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "aurora.failover-priority",
            "name": "Auroraのフェイルオーバーの優先度（昇格の階層）",
            "summary": "Auroraレプリカには昇格の階層（tier 0〜15）を設定でき、ライターの障害時は優先度の高いレプリカが新しいライターに昇格する。昇格させたくないレプリカは優先度を最も低くする。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "aurora.global-database",
            "name": "Auroraグローバルデータベース",
            "summary": "ストレージレイヤーで専用インフラを使いリージョン間を複製し、通常1秒未満の遅延でセカンダリリージョンに読み取り可能なクラスターを提供する。障害時はセカンダリを数分以内にプライマリへ切り替えられる。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "2": 2
            }
          },
          {
            "id": "aurora.replica-auto-scaling",
            "name": "Aurora Auto Scaling（レプリカ数の自動増減）",
            "summary": "ターゲット追跡ポリシーでレプリカの平均CPU使用率や接続数を目標にAuroraレプリカの数を自動で増減する機能。追加されたレプリカはリーダーエンドポイントに自動で含まれる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "aurora.serverless-v2-capacity",
            "name": "Aurora Serverless v2の容量設定と自動一時停止",
            "summary": "Aurora Serverless v2は負荷に応じてACU単位で容量を自動調整する。最小容量を0 ACUにして自動一時停止を有効にすると、接続がない間は一時停止してコンピューティングの料金がかからない（再開に十数秒程度かかる）。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          }
        ]
      },
      {
        "id": "database-dynamodb",
        "name": "DynamoDB",
        "primaryQuestions": 8,
        "concepts": [
          {
            "id": "dynamodb.capacity-modes",
            "name": "DynamoDBのキャパシティモード",
            "summary": "オンデマンドキャパシティモードは容量の計画なしにリクエスト量に応じて自動で対応し、プロビジョニングされたキャパシティモードは読み書きの容量を事前に設定する（Auto Scalingで調整可能）。",
            "primaryQuestions": 3,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {
              "2": 2,
              "4": 1
            }
          },
          {
            "id": "dynamodb.dax",
            "name": "DynamoDB Accelerator（DAX）",
            "summary": "DynamoDBの前段に置くインメモリキャッシュで、読み取りをマイクロ秒単位に高速化する。数ミリ秒で足りる要件では不要な費用と管理が増える。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 5,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "dynamodb.global-tables",
            "name": "DynamoDBグローバルテーブル",
            "summary": "複数リージョンにレプリカを持つマルチアクティブ構成で、各リージョンでローカルに読み書きでき、変更は他リージョンに自動で複製される。既定の結果整合性モード（MREC）では、同じ項目への同時書き込みは最終書き込み者優先で解決される。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {
              "2": 2
            }
          },
          {
            "id": "dynamodb.point-in-time-recovery",
            "name": "DynamoDBのポイントインタイムリカバリ",
            "summary": "ポイントインタイムリカバリ（PITR）を有効にすると、復元期間（1〜35日で設定、最大35日）の任意の時点を秒単位で指定して復元できる。復元先は常に新しいテーブルになる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "dynamodb.query-vs-scan",
            "name": "DynamoDBのQueryとScan",
            "summary": "Queryはキー条件で対象のパーティションだけを読むため効率的で、Scanはテーブル全体を読んだ後にフィルターをかけるため、件数が多いと遅く、読み込みキャパシティも大きく消費する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "dynamodb.secondary-indexes",
            "name": "DynamoDBのGSIとLSI",
            "summary": "GSIはベーステーブルと異なるパーティションキー・ソートキーを持て、既存テーブルにも後から追加できる。LSIはパーティションキーがベーステーブルと同じで、ソートキーだけが異なり、テーブル作成時にしか定義できない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "dynamodb.streams",
            "name": "DynamoDB Streams",
            "summary": "テーブルの項目の変更を時系列で記録する。更新するアプリケーションを変えずに変更を取得でき、変更前後の値も含められる。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "dynamodb.table-classes",
            "name": "DynamoDBのテーブルクラス",
            "summary": "StandardとStandard-Infrequent Access（Standard-IA）がある。Standard-IAはストレージの料金が安い代わりに読み書きの料金が高く、アクセスの少ないデータを長く保存するテーブルに向く。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "dynamodb.ttl",
            "name": "DynamoDBのTTL（有効期限）",
            "summary": "項目に有効期限の属性を設定すると、期限切れの項目を追加費用なしで自動削除する。削除は期限を過ぎてから一定時間内に行われ即時ではないため、アプリケーション側でも期限を確認する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          }
        ]
      },
      {
        "id": "database-caching",
        "name": "キャッシュとインメモリデータ活用（ElastiCache）",
        "primaryQuestions": 4,
        "concepts": [
          {
            "id": "elasticache.async-replication",
            "name": "ElastiCacheのレプリケーションと耐久性",
            "summary": "ElastiCache（Valkey／Redis OSS）のレプリカへの複製は非同期のため、マルチAZと自動フェイルオーバーを有効にしても、フェイルオーバー時に直前の書き込みが失われる可能性がある（耐久性を有効にしたValkeyクラスターを除く）。ノードの種類と数の管理も必要。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "elasticache.caching-strategies",
            "name": "キャッシュの戦略とデータの鮮度",
            "summary": "代表的なキャッシュ戦略には、キャッシュにない場合だけデータベースから読み込んで保存する遅延読み込み（キャッシュアサイド）と、データベースへの書き込みと同時にキャッシュにも書き込む書き込みスルーがある。遅延読み込みは要求されたデータだけをキャッシュするためメモリを節約でき、キャッシュが空になっても動作し続けるが、更新の反映はTTLに依存する。書き込みスルーはキャッシュを常に最新に保てるが、読まれないデータもキャッシュに載る。キャッシュはTTLの間古いデータを返しうるため、常に最新が必要なデータには向かない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "elasticache.cluster-mode",
            "name": "ElastiCache（Redis OSS/Valkey）のクラスターモード",
            "summary": "クラスターモードを有効にするとキー空間が16,384個のハッシュスロットに分割され、各シャード（プライマリ1台＋レプリカ）が一部のスロットを担当する。シャードを追加するとメモリ容量と書き込みのスループットを水平に拡張できる。クライアントは設定エンドポイントから構成を取得する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "elasticache.global-datastore",
            "name": "ElastiCacheのグローバルデータストア",
            "summary": "リージョン間でクラスターを複製する機能。書き込みを受け付けるのはプライマリクラスターのみで、セカンダリは読み取り専用。キャッシュ用途が中心。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "elasticache.serverless-vs-node-based",
            "name": "ElastiCache Serverlessとノードベースのクラスター",
            "summary": "ElastiCache Serverlessはノードの種類や数を選ばずに作成でき、メモリ・コンピューティング・ネットワークの使用量に応じて容量が自動で拡張・縮小される。ノードベースのクラスターではノードの種類と数を自分で選ぶ必要があり、Auto ScalingはValkeyやRedis OSSのシャード・レプリカ、Memcachedクラスターのノード数が対象。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "elasticache.sorted-set-leaderboard",
            "name": "Redis OSS/Valkeyのソート済みセットによるランキング",
            "summary": "ソート済みセット（Sorted Set）は要素をスコア順に保つデータ構造で、上位N件の取得や特定メンバーの順位の取得を対数時間で処理できる。インメモリのため高頻度の更新とミリ秒単位の順位取得を両立できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          }
        ]
      },
      {
        "id": "database-selection",
        "name": "データベースの選定",
        "primaryQuestions": 2,
        "concepts": [
          {
            "id": "database.purpose-built-selection",
            "name": "目的別データベースの選定",
            "summary": "データモデルとアクセスパターンでデータベースを選ぶ。多段階の関係の探索はNeptune（グラフ）、柔軟なJSONドキュメントとMongoDB互換はDocumentDB、キーによる高速アクセスはDynamoDB、結合やトランザクションを伴う構造化データはRDS/Aurora。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "documentdb.mongodb-compatibility",
            "name": "DocumentDBのMongoDB互換性",
            "summary": "DocumentDBはMongoDBのAPIと互換性を持つフルマネージドなドキュメントデータベースで、多くの場合、既存のドライバーとクエリのまま接続先を変えて移行できる。レプリカインスタンスを追加して読み取りをスケールできる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          }
        ]
      }
    ]
  },
  {
    "id": "integration",
    "name": "アプリケーションの統合",
    "primaryQuestions": 10,
    "middle": [
      {
        "id": "integration-queues",
        "name": "キュー（SQS）と冪等性",
        "primaryQuestions": 5,
        "concepts": [
          {
            "id": "sqs.dead-letter-queue",
            "name": "SQSのデッドレターキューとリドライブ",
            "summary": "リドライブポリシーの最大受信数を超えたメッセージをデッドレターキューに移して隔離する。原因の修正後は、リドライブ機能でソースのキューに戻せる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "sqs.decoupling-buffer",
            "name": "SQSによる疎結合とバッファリング",
            "summary": "送信側と処理側の間にSQSキューを置くと、送信側はメッセージを送ってすぐに応答でき、メッセージは処理されるまでキューに保持される。大きなデータはS3に置きメッセージにはキーだけを入れる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "sqs.fifo-dedup",
            "name": "SQS FIFOキューの重複排除",
            "summary": "5分間の重複排除期間内に同じ重複排除IDで送信されたメッセージは、キューに重複して追加されない。重複排除IDは明示的に指定するか、本文のハッシュ（コンテンツに基づく重複排除）を使う。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "sqs.fifo-ordering",
            "name": "SQS FIFOキューのメッセージグループ",
            "summary": "SQS FIFOキューでは同じメッセージグループIDのメッセージを順序どおりに処理する。Lambdaとの連携では異なるグループを複数インスタンスで並行処理できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "sqs.message-retention",
            "name": "SQSのメッセージ保持期間",
            "summary": "SQSのメッセージは既定で4日間、最大14日間キューに保持される。処理側の停止中もメッセージが残り、再開後に処理できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "sqs.polling",
            "name": "SQSのショートポーリングとロングポーリング",
            "summary": "ロングポーリングはメッセージが届くまで最大20秒待って応答し、空の受信を減らしてコストを下げる。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "sqs.visibility-timeout",
            "name": "SQSの可視性タイムアウト",
            "summary": "受信されたメッセージは可視性タイムアウトの間ほかのコンシューマーから見えなくなるが、その間に削除されないと再びキューに表示され、別のコンシューマーが受信できる。既定は30秒。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "messaging.idempotency",
            "name": "コンシューマー側の冪等性",
            "summary": "同じメッセージを2回以上受け取っても結果が変わらないように処理する。AWSは、標準キューを使うアプリケーションを冪等に設計するよう案内している。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          }
        ]
      },
      {
        "id": "integration-event-routing",
        "name": "イベント通知・配送（SNS・EventBridge）",
        "primaryQuestions": 2,
        "concepts": [
          {
            "id": "messaging.fanout-pattern",
            "name": "SNSとSQSによるファンアウト",
            "summary": "SNSトピックから受信側ごとの専用SQSキューに配信すると、各受信側がすべてのメッセージを自分のペースで処理でき、ある受信側の遅れや停止がほかに影響しない。1つのSQSキューを共有すると各メッセージは1つのコンシューマーにしか届かない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "messaging.sns-vs-sqs",
            "name": "SNSとSQSの違い（プッシュとプル）",
            "summary": "SNSはサブスクライバーにメッセージをプッシュ配信するPub/Sub、SQSはメッセージを保持してコンシューマーが取りに行くキュー。SNSは再試行が尽きるとメッセージが失われる可能性がある。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "sns.message-filtering",
            "name": "SNSのメッセージフィルタリング",
            "summary": "サブスクリプションにフィルターポリシーを設定し、メッセージ属性や本文の値に一致したメッセージだけを受け取る。標準トピックにはアーカイブ・再送の機能はない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "eventbridge.archive-replay",
            "name": "EventBridgeのアーカイブとリプレイ",
            "summary": "イベントバスのイベントを指定期間アーカイブし、後からイベントバスに再送（リプレイ）できる。障害調査や新しいサービスの追加時に過去のイベントを流し直せる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "eventbridge.event-patterns",
            "name": "EventBridgeのルールとイベントパターン",
            "summary": "ルールのイベントパターンで、入れ子の項目の値や数値の範囲などを条件にイベントを絞り込み、一致したイベントだけを特定のターゲットに届ける。対応SaaSのイベントはパートナーイベントソースで受信できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "eventbridge.retry-policy",
            "name": "EventBridgeのターゲットへの再試行とデッドレターキュー",
            "summary": "EventBridgeはターゲットへの配信に失敗すると再試行するが、再試行期間は最大24時間。期限を過ぎたイベントはデッドレターキュー（設定時）に送られ、自動では再処理されない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          }
        ]
      },
      {
        "id": "integration-workflow",
        "name": "ワークフロー・状態管理（Step Functions）",
        "primaryQuestions": 1,
        "concepts": [
          {
            "id": "stepfunctions.callback-task-token",
            "name": "Step Functionsのタスクトークンによるコールバック",
            "summary": "タスクトークンを外部に渡してワークフローを一時停止し、外部の処理や担当者がトークンとともに結果を返すまで待機する（.waitForTaskToken）。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "stepfunctions.error-handling",
            "name": "Step FunctionsのRetryとCatch",
            "summary": "Task・Parallel・Mapステートに、Retry（間隔・回数・バックオフを指定した再試行）とCatch（エラー時の分岐先）を宣言的に定義できる。Choiceステートで条件分岐もできる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "stepfunctions.orchestration-vs-choreography",
            "name": "オーケストレーションとイベント駆動（コレオグラフィ）の使い分け",
            "summary": "Step Functionsは事前に定義した手順を中央で制御するオーケストレーションで、再試行・分岐・状態の追跡に向く。EventBridgeなどのイベントルーティングは発行側と受信側を疎結合にするコレオグラフィに向く。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "stepfunctions.standard-vs-express",
            "name": "Step Functionsの標準ワークフローとExpressワークフロー",
            "summary": "標準ワークフローは最大1年間実行でき、実行履歴が記録される。Expressワークフローは最大5分の大量・短時間処理向けで、タスクトークンによるコールバックパターンなどはサポートされない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          }
        ]
      },
      {
        "id": "integration-api",
        "name": "API Gateway",
        "primaryQuestions": 3,
        "concepts": [
          {
            "id": "apigw.authorizers",
            "name": "API Gatewayのオーソライザーの種類",
            "summary": "API Gatewayへのアクセス制御には、Cognitoユーザープールのオーソライザー（JWT検証）、IAM認証（SigV4）、Lambdaオーソライザーなどがある。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "apigw.caching",
            "name": "API Gatewayのキャッシュ",
            "summary": "ステージでAPIキャッシュを有効にすると、TTLの間は同じキャッシュキーのリクエストにキャッシュから応答し、バックエンドを呼び出さない。TTLは最大3,600秒で、パラメータをキャッシュキーに含めて応答を区別する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "apigw.throttling",
            "name": "API Gatewayのスロットリング",
            "summary": "API Gatewayはレートとバーストの上限を超えたリクエストを429エラーで拒否する。バックエンドを保護できるが、超過したリクエストは失われる。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "apigw.usage-plans",
            "name": "API Gatewayの使用量プラン",
            "summary": "APIキーごとにスロットリングとクォータを設定できる。ただし厳密な上限ではなくベストエフォートで適用され、コストの管理やアクセスの遮断に頼らないようAWSが注意している。APIキーを認証や認可に使わない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "apigw.websocket-api",
            "name": "API GatewayのWebSocket APIの制約",
            "summary": "API GatewayのWebSocket APIは双方向通信をサーバーレスで実現できるが、1つの接続を維持できる時間には上限（2時間）がある。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          }
        ]
      }
    ]
  },
  {
    "id": "analytics",
    "name": "分析と機械学習",
    "primaryQuestions": 10,
    "middle": [
      {
        "id": "analytics-streaming",
        "name": "ストリーミング（Kinesis・Firehose）",
        "primaryQuestions": 3,
        "concepts": [
          {
            "id": "kinesis.capacity-modes",
            "name": "Kinesis Data Streamsのキャパシティモード",
            "summary": "プロビジョニングモードではシャード数を自分で管理し、オンデマンドモードではスループットに応じて容量が自動で調整される。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "kinesis.data-retention",
            "name": "Kinesis Data Streamsのデータ保持と再処理",
            "summary": "レコードは保持期間（既定24時間、延長可能）の間ストリームに残り、コンシューマーは位置を指定してさかのぼって再処理できる。保持期間を過ぎたデータは失われる。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "kinesis.enhanced-fan-out",
            "name": "Kinesis Data Streamsの拡張ファンアウト",
            "summary": "拡張ファンアウトのコンシューマーにはシャードごとに専用の読み取りスループット（毎秒2MB）が割り当てられ、ほかのコンシューマーの読み取りの影響を受けない。GetRecordsの通常のコンシューマーはシャードの読み取りスループットを共有する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "kinesis.partition-key",
            "name": "Kinesis Data Streamsのパーティションキー",
            "summary": "同じパーティションキーのレコードは同じシャードに順番に格納される。順序を保ちたい単位をパーティションキーにする。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "kinesis.streams-vs-firehose",
            "name": "Kinesis Data StreamsとData Firehoseの違い",
            "summary": "Data Streamsはデータを保持期間（既定24時間、最大365日）の間保存し、コンシューマーがリアルタイムに処理し、複数のコンシューマーが同じデータを処理できる。Firehoseはコンシューマー不要で、バッファリングして配信先に自動でロードするフルマネージドな配信サービス。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "firehose.delivery-and-transform",
            "name": "Firehoseのバッファリング・変換・配信",
            "summary": "Amazon Data Firehoseはストリーミングデータを指定したサイズや時間でバッファリングし、Lambdaによる変換を挟んでS3、Redshift、OpenSearch Serviceなどの配信先へ自動でロードする。Redshiftへは中間のS3を経由してCOPYを自動実行する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "messaging.kinesis-vs-sqs",
            "name": "Kinesis Data StreamsとSQSの使い分け",
            "summary": "Kinesisはシャード内の順序を保ち複数のコンシューマーが再読み込みできるストリーム、SQSはメッセージを処理後に削除するキュー。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          }
        ]
      },
      {
        "id": "analytics-query",
        "name": "SQL分析・データウェアハウス・検索",
        "primaryQuestions": 4,
        "concepts": [
          {
            "id": "athena.partitioning",
            "name": "Athenaのパーティションと列指向形式によるスキャン量の削減",
            "summary": "日付などでパーティションを定義してクエリで条件を指定すると、必要なパーティションだけが読み込まれ、スキャン量（＝費用）と実行時間が減る。ParquetやORCなどの列指向形式への変換も効果的。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "athena.serverless-s3-query",
            "name": "AthenaによるS3上のログ分析",
            "summary": "S3に蓄積したログ（フローログ、CloudTrailログなど）にテーブルを定義し、SQLで集計する。パーティションで条件を絞るとスキャン量を抑えられる。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "1": 1,
              "3": 1
            }
          },
          {
            "id": "redshift.data-loading",
            "name": "Redshiftへのデータロード（COPYコマンド）",
            "summary": "Redshiftへの大量データの取り込みはS3などからCOPYコマンドで並列に一括ロードするのが効率的で、1件ずつのINSERTは列指向のデータウェアハウスでは非常に非効率。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "redshift.olap-vs-oltp",
            "name": "データウェアハウス（OLAP）とトランザクション処理（OLTP）",
            "summary": "Redshiftは列指向ストレージと超並列処理（MPP）で大量データの結合・集計を高速に実行するデータウェアハウス。RDSやAuroraは行指向のトランザクション処理向け、DynamoDBはキーによるアクセスに特化している。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "opensearch.log-analytics",
            "name": "OpenSearch Serviceによるログの全文検索と可視化",
            "summary": "OpenSearch ServiceはElasticsearchから派生したOpenSearchを実行するマネージドサービスで、大量のログの全文検索、OpenSearch Dashboardsでの可視化、アラートによる通知ができる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "analytics.service-selection",
            "name": "分析・検索サービスの選定",
            "summary": "S3上のアドホックなSQLはAthena、大規模な構造化データの集計はRedshift、Spark/Hadoopの柔軟な処理はEMR、ログの全文検索と可視化はOpenSearch Serviceというように、用途と利用頻度で選ぶ。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {}
          }
        ]
      },
      {
        "id": "analytics-processing",
        "name": "データ変換・分散処理（Glue・EMR）",
        "primaryQuestions": 2,
        "concepts": [
          {
            "id": "glue.crawler-data-catalog",
            "name": "GlueクローラーとData Catalog",
            "summary": "Glueクローラーはデータソースのスキーマを自動的に検出してGlue Data Catalogにテーブルとして登録する。カタログのテーブル定義はAthena、Redshift Spectrum、EMRなどから共通で利用できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "glue.serverless-etl",
            "name": "GlueのサーバーレスETLジョブ",
            "summary": "GlueのETLジョブはサーバーやクラスターを管理せずにSparkベースの変換処理を実行でき、Parquetなどの形式での出力やスケジュール実行に対応する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "emr.instance-fleets",
            "name": "EMRのインスタンスフリートと割り当て戦略",
            "summary": "インスタンスフリートでは1つのフリートに複数のインスタンスタイプを指定でき、容量を重視した割り当て戦略を選ぶと空き容量の多いプールから起動されて中断されにくくなる。インスタンスグループとはクラスター単位でどちらかを選ぶ。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "emr.node-types-spot",
            "name": "EMRのノードの種類とスポットインスタンスの使い分け",
            "summary": "プライマリノードはクラスターを管理し、コアノードはHDFSのデータを保持するため、中断されるとクラスターの停止やデータの喪失につながる。計算だけを担うタスクノードはスポットインスタンスに適する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          }
        ]
      },
      {
        "id": "analytics-ml",
        "name": "機械学習モデルの推論方式",
        "primaryQuestions": 1,
        "concepts": [
          {
            "id": "sagemaker.inference-options",
            "name": "SageMakerの推論方式の選択",
            "summary": "リアルタイム推論は常時起動で低レイテンシー、サーバーレス推論はアイドル時の費用がないがコールドスタートがある、非同期推論は大きなペイロードや長い処理をキューで処理して結果をS3に出力、バッチ変換はまとめて推論する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          }
        ]
      }
    ]
  },
  {
    "id": "operations",
    "name": "監視・記録・運用",
    "primaryQuestions": 4,
    "middle": [
      {
        "id": "operations-audit-logging",
        "name": "操作・通信の記録とログの管理・保管",
        "primaryQuestions": 3,
        "concepts": [
          {
            "id": "cloudtrail.cross-account-delivery",
            "name": "別アカウントのバケットへのログ配信",
            "summary": "CloudTrailが別のアカウントのS3バケットに書き込むには、配信先のバケットポリシーでCloudTrailのサービスプリンシパルに書き込みを許可する。条件で対象の証跡を絞れる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "cloudtrail.lake",
            "name": "CloudTrail Lake",
            "summary": "イベントデータストアにCloudTrailのイベントを集約し、SQLで検索できる機能。過去分を調べるには既存の証跡からイベントをコピーする必要があり、2026年5月31日以降は新規顧客の利用受付が終了している。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "cloudtrail.organization-trail",
            "name": "CloudTrailの組織の証跡",
            "summary": "管理アカウント（または委任管理者）で作成し、組織内のすべてのアカウントのイベントを記録する。新しく追加されたアカウントも自動的に対象になり、メンバーアカウントからは変更できない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "logging.cloudtrail-vs-config",
            "name": "CloudTrailとAWS Configの記録の違い",
            "summary": "CloudTrailは「誰がいつどのAPIを呼んだか」を記録し、Configは「リソースの設定がどう変わったか」を記録する。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "logging.cloudtrail-vs-flow-logs",
            "name": "CloudTrailとVPCフローログの記録の違い",
            "summary": "CloudTrailはAWS APIの呼び出し（誰が何の操作をしたか）を記録し、VPCフローログはENIを通るネットワーク通信を記録する。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "cloudwatch-logs.log-classes",
            "name": "CloudWatch Logsのログクラス",
            "summary": "StandardとEssentials（旧Infrequent Access）のログクラスがあり、Essentialsは機能を絞る代わりに取り込み料金が安い（保管料金は同じ）。ログクラスはロググループの作成時に指定し、後から変更できない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "cloudwatch-logs.retention",
            "name": "CloudWatch Logsの保持期間と長期保管",
            "summary": "CloudWatch Logsのログは既定で無期限に保持され、ロググループの保持期間を設定できる。S3へのエクスポートに対応し、継続的なアーカイブにはサブスクリプションが推奨される。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "vpc.flow-logs",
            "name": "VPCフローログの記録内容",
            "summary": "ENI単位で送信元・宛先のIPアドレス、ポート、バイト数などのIPトラフィック情報を記録する。S3やCloudWatch Logsに配信でき、過去の通信を後から分析できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 0,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "vpc.traffic-mirroring",
            "name": "VPCトラフィックミラーリング",
            "summary": "Traffic MirroringはENI（interfaceタイプ）のネットワークトラフィックを複製し、セキュリティ・監視用アプライアンスへ送る。内容検査やトラブルシューティングに使う。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          }
        ]
      },
      {
        "id": "operations-management",
        "name": "運用の効率化（Systems Manager・Trusted Advisor）",
        "primaryQuestions": 1,
        "concepts": [
          {
            "id": "systems-manager.session-manager",
            "name": "Session Managerによるインスタンス接続",
            "summary": "SSMエージェントがアウトバウンドで接続するため、インバウンドポートの開放やSSHキーが不要。接続はIAMで制御し、セッションの操作内容をS3やCloudWatch Logsに記録できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "1": 1
            }
          },
          {
            "id": "ec2.instance-connect",
            "name": "EC2 Instance ConnectとInstance Connectエンドポイント",
            "summary": "EC2 Instance Connectはインスタンスメタデータに60秒だけ置かれる一時的なSSH公開鍵で接続する。エンドポイントを使えばパブリックIPなしで接続できるが、いずれもインスタンス側でSSH（WindowsはRDP）のインバウンドを許可する必要があり、CloudTrailに記録されるのは接続の試行である。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "trusted-advisor.checks",
            "name": "Trusted Advisorのチェックの範囲",
            "summary": "Trusted Advisorはコスト最適化・パフォーマンス・セキュリティ・耐障害性・サービスの制限・運用上の優秀性のカテゴリでアカウントを点検し、推奨事項を示す。ソフトウェアの脆弱性（CVE）の評価はInspectorが担う。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "architecture.managed-services",
            "name": "マネージドサービスによる運用負荷の削減",
            "summary": "EC2上に自前でソフトウェアを構築すると、サーバー運用・パッチ適用・可用性確保が必要になる。運用負荷を避ける要件ではマネージドサービスを選ぶ。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          }
        ]
      }
    ]
  },
  {
    "id": "cost",
    "name": "コスト管理",
    "primaryQuestions": 13,
    "middle": [
      {
        "id": "cost-purchasing",
        "name": "購入オプションとコミットメント",
        "primaryQuestions": 6,
        "concepts": [
          {
            "id": "ec2.purchasing-options",
            "name": "EC2の購入オプションの使い分け",
            "summary": "オンデマンド・リザーブドインスタンス・Savings Plans・スポットインスタンスの特徴の違い。スポットは割引が最も大きいが中断され得るため、中断を許容できる処理に向く。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "ec2.reserved-instance-types",
            "name": "スタンダードとコンバーティブルのリザーブドインスタンス",
            "summary": "スタンダードRIは割引率が大きいが属性の変更が限られ、コンバーティブルRIは交換で属性を変えられるが割引率が低い。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 3,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "ec2.spot-instances",
            "name": "EC2スポットインスタンス",
            "summary": "EC2の余剰キャパシティを大幅な割引で利用できるが、中断される可能性があるインスタンス。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "ec2.spot-allocation-strategies",
            "name": "スポットインスタンスの割り当て戦略",
            "summary": "スポットインスタンスをどの容量プールから起動するかを決める戦略。price-capacity-optimizedは中断の可能性が低いプールの中から安いものを選び、多くのワークロードで推奨される。lowest-priceは最安のプールに集中するため中断されやすい。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "rds.reserved-db-instances",
            "name": "リザーブドDBインスタンス",
            "summary": "RDSやAuroraのDBインスタンスについて、リージョン・DBエンジン・インスタンスファミリーに1年または3年コミットして割引を受ける購入方法。Aurora MySQLなどではファミリー内のサイズの柔軟性がある。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "cost.savings-plans-types",
            "name": "Savings Plansの種類と適用範囲",
            "summary": "Compute Savings PlansはEC2のファミリーやリージョンの変更、Fargate、Lambdaにも適用される最も柔軟なプランで、EC2 Instance Savings Plansは特定リージョンのファミリーに限定する代わりに割引率が大きい。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 6,
            "examDomainsOfPrimaryQuestions": {
              "4": 2
            }
          },
          {
            "id": "cost.commitment-utilization",
            "name": "コミットメントの使用率と実質的な削減",
            "summary": "リザーブドインスタンスやSavings Plansは使用の有無にかかわらずコミットした分の料金がかかるため、使用率が低いと実質的な削減率は小さくなる。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "org.consolidated-billing-discount-sharing",
            "name": "一括請求とRI・Savings Plansの割引の共有",
            "summary": "Organizationsの一括請求では、リザーブドインスタンスとSavings Plansの割引の共有が有効な場合、購入したアカウントで使い切れなかった割引が組織内の他のアカウントの利用にも適用される。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          }
        ]
      },
      {
        "id": "cost-visibility",
        "name": "コスト可視化・管理・最適化ツール",
        "primaryQuestions": 5,
        "concepts": [
          {
            "id": "cost-explorer.granularity-and-grouping",
            "name": "Cost Explorerの粒度・グループ化・予測",
            "summary": "Cost Explorerは費用と使用量の分析、月次・日次の粒度、フィルターとグループ化、将来の費用予測に対応する。グループ化したチャートでは予測を利用できない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "cost.allocation-tags",
            "name": "コスト配分タグ",
            "summary": "リソースのタグをコスト配分タグとして有効化すると、そのタグが請求データに含まれ、Cost ExplorerやCost and Usage Reportでタグごとに費用を集計できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "cost.anomaly-detection",
            "name": "AWS Cost Anomaly Detectionによるコスト異常検知",
            "summary": "AWS Cost Anomaly Detectionは機械学習モデルで異常な支出パターンを検出して通知する。サービス、アカウント、リージョン、使用タイプ別に根本原因の候補を調査できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "cost.budgets-and-billing-alarms",
            "name": "AWS BudgetsとCloudWatch請求アラーム",
            "summary": "Budgetsは設定した予算額（固定額のほか、月ごとに増える変動額も設定可）に対する実績や予測の超過を通知し、CloudWatchの請求アラームはEstimatedChargesメトリクスが指定した閾値を超えたときに通知する。いずれも事前に決めた金額との比較で、利用傾向からの外れは検知しない。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "cost.cost-tool-selection",
            "name": "コスト管理ツールの使い分け",
            "summary": "Cost Explorerは過去の費用の分析と予測、AWS Budgetsは予算に対する実績・予測の通知、Cost Anomaly Detectionは費用の異常の検出に使う。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "cost.rightsizing-recommendation-tools",
            "name": "ライトサイジングの推奨事項を得るツール",
            "summary": "Compute Optimizerはリソースの構成と利用状況のメトリクスを分析し、EC2、Auto Scalingグループ、EBS、Lambdaなどの推奨事項と、推奨に従った場合の月額の削減見込み額を示す。Cost Explorerのライトサイジングの推奨事項はEC2インスタンスが対象。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "trusted-advisor.cost-optimization-checks",
            "name": "Trusted Advisorのコスト最適化チェック",
            "summary": "使用率の低いEC2インスタンス、関連付けられていないElastic IPアドレス、使用率の低いEBSボリューム、リザーブドインスタンスの最適化（Amazon EC2 Reserved Instance optimization）などを検出し、削減見込み額を示すチェック。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          }
        ]
      },
      {
        "id": "cost-architecture",
        "name": "使い方による費用の削減",
        "primaryQuestions": 2,
        "concepts": [
          {
            "id": "cost.serverless-vs-always-on",
            "name": "常時稼働のサーバーとサーバーレスの費用比較",
            "summary": "1日に短時間しか動かない処理は、常時稼働のインスタンスより、実行時間に応じて課金されるLambdaなどのサーバーレスのほうが費用を抑えやすい。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "ec2.scheduled-stop-start",
            "name": "使わない時間帯のインスタンスの自動停止",
            "summary": "利用時間が決まっている開発・検証環境では、Instance Scheduler on AWSやEventBridge Schedulerでタグを使って夜間・週末にEC2やRDSを自動停止・起動するのが効果的。停止中もEBSやストレージの料金はかかり、停止したRDSは7日後に自動起動する。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          }
        ]
      }
    ]
  },
  {
    "id": "resilience",
    "name": "移行・バックアップ・災害対策",
    "primaryQuestions": 5,
    "middle": [
      {
        "id": "resilience-backup-dr",
        "name": "バックアップと災害対策",
        "primaryQuestions": 4,
        "concepts": [
          {
            "id": "backup.backup-plans",
            "name": "AWS Backupのバックアッププランによる一元管理",
            "summary": "AWS Backupのバックアッププランで、EBS・RDS・EFS・DynamoDBなど複数サービスのバックアップの頻度・保持期間・コピー先を一元的に定義できる。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "backup.cross-account-copy",
            "name": "AWS Backupのクロスアカウントコピー",
            "summary": "AWS Backupは同一Organizations内の別アカウントのバックアップボールトにコピーできる。元のバックアップを誤って削除した場合、コピー先からコピーし直して復元を開始できる。",
            "primaryQuestions": 2,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 2
            }
          },
          {
            "id": "backup.vault-lock-modes",
            "name": "AWS Backup Vault Lockのモード",
            "summary": "Vault Lockのガバナンスモードは十分なIAM権限があれば解除や削除ができる。コンプライアンスモードは猶予期間が過ぎるとルートユーザーやAWSを含めて誰も解除できず、保持期間中の復旧ポイントは削除できない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "dr.strategies",
            "name": "災害対策の4つの戦略",
            "summary": "バックアップと復元、パイロットライト、ウォームスタンバイ、マルチサイト（アクティブ-アクティブ）の順にRTO・RPOが短くなり、コストが高くなる。要件を満たす中で最も安い戦略を選ぶ。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "2": 1
            }
          },
          {
            "id": "ebs.snapshot-archive",
            "name": "EBSスナップショットのアーカイブ階層",
            "summary": "ほとんど参照しないEBSスナップショットを標準の階層より安い料金で長期保管できる階層。復元には最大72時間程度かかり、最低90日間の保管が必要。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          },
          {
            "id": "ebs.dlm-snapshot-policies",
            "name": "Data Lifecycle Managerのスナップショットポリシー",
            "summary": "タグで指定したEBSボリュームのスナップショットを、複数のスケジュールで自動作成し、スケジュールごとの保持数や保持期間に従って自動削除する機能。追加料金はかからない。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "4": 1
            }
          }
        ]
      },
      {
        "id": "resilience-migration",
        "name": "データの移行と転送",
        "primaryQuestions": 1,
        "concepts": [
          {
            "id": "datasync.online-transfer",
            "name": "DataSyncによるオンラインのデータ転送",
            "summary": "DataSyncはオンプレミスに配置したエージェントがNFSやSMBのデータを読み取り、S3、EFS、FSxなどへ高速に転送するマネージドなサービス。転送中のデータはTLSで暗号化される。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "datasync.verification-incremental",
            "name": "DataSyncの転送データ検証と差分転送",
            "summary": "DataSyncのタスクはチェックサムで転送データの整合性を検証でき、タスクを再実行すると前回から変更されたデータだけを転送するため、切り替え直前に差分だけを再転送できる。",
            "primaryQuestions": 1,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {
              "3": 1
            }
          },
          {
            "id": "dms.ongoing-replication",
            "name": "DMSによる継続的なレプリケーション",
            "summary": "AWS DMSは移行中または初期ロード後の移行元の変更をCDCで継続的に複製する。CDCのレプリケーション遅延にはSLAがなく、ソースの負荷やネットワークなどの条件で変動する。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "migration.online-vs-offline",
            "name": "オンライン転送とオフライン転送（Snowファミリー）の選択",
            "summary": "データ量と回線の帯域幅から転送にかかる日数を見積もり、ネットワーク経由で転送できるならDataSyncなどのオンライン転送を選ぶ。Snowball Edgeによるオフライン転送は新規顧客には提供されておらず、新規の物理的な転送にはAWS Data Transfer Terminalなどが案内されている。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 1,
            "examDomainsOfPrimaryQuestions": {}
          },
          {
            "id": "snowball.offline-transfer",
            "name": "オフラインのデータ転送（Snowball Edge）",
            "summary": "Snowball Edgeはデバイスを配送してデータを物理的に運ぶ方法で、一度きりの大規模な移行やネットワークが乏しい環境に向く。毎日の継続的な転送には向かない。なお、現在は新規の顧客には提供されておらず、AWSはオンライン転送にDataSync、物理的な転送にAWS Data Transfer Terminalなどを案内している。",
            "primaryQuestions": 0,
            "wrongOptionRefs": 2,
            "examDomainsOfPrimaryQuestions": {}
          }
        ]
      }
    ]
  }
]
```
