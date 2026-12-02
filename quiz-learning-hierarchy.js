// quiz-drill 概念の階層（大分類 → 中分類 → 詳細概念）
// 詳細概念（CONCEPT_MASTER）は1問か2問にしか出てこないものが多く、単独では弱点判定の材料（異なる3問）がそろいにくい。
// そこで詳細概念を中分類にまとめ、分類単位でも問題数を数えられるようにする。教材（quiz-learning-data.js）は変更しない。
// - categories: 分類の一覧（配列なので同じIDの重複を検証できる）。parentId が null なら大分類、大分類のIDなら中分類
// - members: 中分類に属する詳細概念のID（CONCEPT_MASTER のキー）。1つの詳細概念は1つの中分類だけに属する
// 分類のIDは詳細概念のID（「サービス.論点」のドット区切り）と重ならないよう、ドットを使わない。
// 検証: node scripts/validate-learning-data.js --require-all（現時点ではアプリの分析には使っていない）

const CONCEPT_HIERARCHY = {
  categories: [
    { id: 'security', name: 'セキュリティとID', parentId: null },
    { id: 'security-iam', name: 'IAMとアクセス制御', parentId: 'security', members: [
      'iam.access-analyzer-external-access', 'iam.access-analyzer-policy-generation', 'iam.cross-account-access', 'iam.ec2-role',
      'iam.least-privilege', 'iam.permissions-boundary', 'iam.temporary-credentials', 'iam.workload-identity'] },
    { id: 'security-user-auth', name: '利用者の認証（Cognito・IAM Identity Center）', parentId: 'security', members: [
      'cognito.identity-pool-policy-variables', 'cognito.user-pool-vs-identity-pool', 'cognito.user-pools',
      'identity-center.identity-source', 'identity-center.workforce-access'] },
    { id: 'security-multi-account', name: 'マルチアカウントの統制（Organizations・Config）', parentId: 'security', members: [
      'org.scp-scope', 'org.region-restriction', 'governance.preventive-vs-detective', 'config.managed-rules', 'config.rules-remediation'] },
    { id: 'security-encryption', name: '暗号化と鍵・シークレットの管理', parentId: 'security', members: [
      'kms.aws-managed-vs-customer-managed', 'kms.key-material-origin', 'kms.key-rotation', 's3.encryption-options',
      's3.encryption-enforcement', 's3.bucket-keys', 's3.secure-transport', 'ebs.default-encryption', 'rds.encrypt-existing-instance',
      'acm.certificate-types-renewal', 'secretsmanager.rotation-strategies', 'secretsmanager.vs-parameter-store',
      'systems-manager.parameter-store-tiers'] },
    { id: 'security-threat-detection', name: '脅威の検出と検出結果の管理', parentId: 'security', members: [
      'guardduty.protection-plans', 'guardduty.threat-detection', 'inspector.vulnerability-scanning', 'detective.behavior-graph',
      'macie.custom-data-identifiers', 'macie.discovery-methods', 'securityhub.cross-region-aggregation', 'securityhub.insights',
      'securityhub.security-standards', 'security.automated-response'] },
    { id: 'security-edge-protection', name: '境界の防御（WAF・Shield・Network Firewall）', parentId: 'security', members: [
      'waf.managed-rule-groups', 'waf.protected-resources', 'waf.rate-based-rules', 'shield.standard-vs-advanced',
      'fms.prerequisites', 'network-firewall.use-cases', 'route53.dns-firewall'] },

    { id: 'networking', name: 'ネットワークとコンテンツ配信', parentId: null },
    { id: 'networking-vpc', name: 'VPCの経路とトラフィックの制御', parentId: 'networking', members: [
      'vpc.route-table-longest-prefix', 'vpc.security-group-references', 'vpc.security-group-vs-nacl',
      'vpc.nat-gateway-vs-nat-instance', 'vpc.flow-logs', 'vpc.traffic-mirroring'] },
    { id: 'networking-private-access', name: 'VPCエンドポイントとプライベート接続', parentId: 'networking', members: [
      'vpc.endpoint-policy', 'vpc.gateway-endpoint-scope', 'vpc.gateway-vs-interface-endpoint', 'privatelink.endpoint-services',
      's3.source-vpce-condition'] },
    { id: 'networking-interconnect', name: 'VPC間・オンプレミスとの接続', parentId: 'networking', members: [
      'vpc.peering-vs-transit-gateway', 'transit-gateway.use-cases', 'vpc.sharing', 'direct-connect.vs-vpn'] },
    { id: 'networking-load-balancing', name: 'ロードバランシング', parentId: 'networking', members: [
      'elb.alb-vs-nlb', 'elb.cross-zone-load-balancing', 'elb.deregistration-delay', 'elb.idle-timeout', 'elb.listener-rules',
      'elb.load-balancer-types', 'elb.sticky-sessions', 'elb.tls-termination', 'elb.weighted-target-groups'] },
    { id: 'networking-dns', name: 'DNSとルーティング（Route 53）', parentId: 'networking', members: [
      'route53.alias-records', 'route53.evaluate-target-health', 'route53.routing-policies'] },
    { id: 'networking-edge-delivery', name: 'エッジでの配信（CloudFront・Global Accelerator）', parentId: 'networking', members: [
      'cloudfront.data-transfer-cost', 'cloudfront.dynamic-content-caching', 'cloudfront.origin-access-control',
      'cloudfront.origin-failover', 'cloudfront.origin-shield', 'cloudfront.signed-urls-vs-cookies', 'global-accelerator.vs-cloudfront'] },

    { id: 'compute', name: 'コンピューティング', parentId: null },
    { id: 'compute-ec2', name: 'EC2インスタンスの選定と配置', parentId: 'compute', members: [
      'ec2.burstable-instances', 'ec2.placement-groups', 'ec2.rightsizing-instance-selection', 'ec2.status-checks',
      'ec2.capacity-reservations'] },
    { id: 'compute-auto-scaling', name: 'Auto Scaling', parentId: 'compute', members: [
      'autoscaling.cooldown', 'autoscaling.grace-period-vs-warmup', 'autoscaling.health-checks', 'autoscaling.lifecycle-hooks',
      'autoscaling.mixed-instances-policy', 'autoscaling.predictive-scaling', 'autoscaling.queue-backlog-scaling',
      'autoscaling.scaling-policies', 'autoscaling.scheduled-actions', 'autoscaling.warm-pools'] },
    { id: 'compute-lambda', name: 'Lambdaの実行モデルと失敗時の扱い', parentId: 'compute', members: [
      'lambda.execution-limits', 'lambda.provisioned-concurrency', 'lambda.reserved-concurrency', 'lambda.snapstart',
      'lambda.event-source-mapping', 'lambda.partial-batch-response', 'lambda.failure-handling', 'lambda.destinations-vs-dlq'] },
    { id: 'compute-containers-batch', name: 'コンテナとバッチ処理', parentId: 'compute', members: [
      'containers.ecs-vs-eks', 'ecs.launch-types', 'ecs.service-auto-scaling', 'eks.compute-options', 'batch.compute-environments'] },

    { id: 'storage', name: 'ストレージ', parentId: null },
    { id: 'storage-s3-classes', name: 'S3のストレージクラスとライフサイクル', parentId: 'storage', members: [
      's3.storage-classes', 's3.intelligent-tiering', 's3.lifecycle-rules', 's3.glacier-retrieval-tiers',
      's3.incomplete-multipart-upload', 's3.storage-lens'] },
    { id: 'storage-s3-protection', name: 'S3のデータ保護とレプリケーション', parentId: 'storage', members: [
      's3.versioning', 's3.mfa-delete', 's3.object-lock-modes', 's3.replication-rtc', 's3.delete-marker-replication'] },
    { id: 'storage-s3-performance', name: 'S3の性能・転送とアクセスの共有', parentId: 'storage', members: [
      's3.multipart-upload', 's3.byte-range-fetches', 's3.prefix-request-rate', 's3.transfer-acceleration', 's3.presigned-urls'] },
    { id: 'storage-block-file', name: 'ブロック・ファイルストレージとハイブリッド', parentId: 'storage', members: [
      'ebs.volume-types', 'ebs.multi-attach', 'ebs.snapshot-archive', 'ebs.dlm-snapshot-policies', 'efs.performance-modes',
      'efs.throughput-modes', 'fsx.lustre-s3-integration', 'storage.efs-vs-fsx-vs-ebs', 'storage-gateway.gateway-types'] },

    { id: 'database', name: 'データベース', parentId: null },
    { id: 'database-rds-ha', name: 'RDSの可用性と読み取りの拡張', parentId: 'database', members: [
      'rds.read-replica-vs-multi-az', 'rds.multi-az-instance-vs-cluster', 'rds.cross-region-read-replica',
      'rds.vertical-vs-horizontal-scaling', 'rds.proxy-connection-pooling'] },
    { id: 'database-rds-operations', name: 'RDSの運用（復旧・監視・停止）', parentId: 'database', members: [
      'rds.snapshot-sharing', 'rds.point-in-time-recovery', 'rds.stop-start', 'rds.monitoring-options', 'cloudwatch.database-insights'] },
    { id: 'database-aurora', name: 'Aurora', parentId: 'database', members: [
      'aurora.cloning', 'aurora.custom-endpoints', 'aurora.failover-priority', 'aurora.global-database',
      'aurora.replica-auto-scaling', 'aurora.serverless-v2-capacity'] },
    { id: 'database-dynamodb', name: 'DynamoDB', parentId: 'database', members: [
      'dynamodb.capacity-modes', 'dynamodb.dax', 'dynamodb.global-tables', 'dynamodb.point-in-time-recovery', 'dynamodb.query-vs-scan',
      'dynamodb.secondary-indexes', 'dynamodb.streams', 'dynamodb.table-classes', 'dynamodb.ttl'] },
    { id: 'database-caching', name: 'キャッシュ（ElastiCache）', parentId: 'database', members: [
      'elasticache.async-replication', 'elasticache.caching-strategies', 'elasticache.cluster-mode', 'elasticache.global-datastore',
      'elasticache.serverless-vs-node-based', 'elasticache.sorted-set-leaderboard'] },
    { id: 'database-selection', name: 'データベースの選定', parentId: 'database', members: [
      'database.purpose-built-selection', 'documentdb.mongodb-compatibility'] },

    { id: 'integration', name: 'アプリケーションの統合', parentId: null },
    { id: 'integration-queues', name: 'キュー（SQS）と冪等性', parentId: 'integration', members: [
      'sqs.dead-letter-queue', 'sqs.decoupling-buffer', 'sqs.fifo-dedup', 'sqs.fifo-ordering', 'sqs.message-retention', 'sqs.polling',
      'sqs.visibility-timeout', 'messaging.idempotency'] },
    { id: 'integration-events-workflow', name: 'イベント駆動とワークフロー（SNS・EventBridge・Step Functions）', parentId: 'integration', members: [
      'messaging.fanout-pattern', 'messaging.sns-vs-sqs', 'sns.message-filtering', 'eventbridge.archive-replay',
      'eventbridge.event-patterns', 'eventbridge.retry-policy', 'stepfunctions.callback-task-token', 'stepfunctions.error-handling',
      'stepfunctions.orchestration-vs-choreography', 'stepfunctions.standard-vs-express'] },
    { id: 'integration-api', name: 'API Gateway', parentId: 'integration', members: [
      'apigw.authorizers', 'apigw.caching', 'apigw.throttling', 'apigw.usage-plans', 'apigw.websocket-api'] },

    { id: 'analytics', name: '分析と機械学習', parentId: null },
    { id: 'analytics-streaming', name: 'ストリーミング（Kinesis・Firehose）', parentId: 'analytics', members: [
      'kinesis.capacity-modes', 'kinesis.data-retention', 'kinesis.enhanced-fan-out', 'kinesis.partition-key',
      'kinesis.streams-vs-firehose', 'firehose.delivery-and-transform', 'messaging.kinesis-vs-sqs'] },
    { id: 'analytics-query', name: 'クエリとデータウェアハウス', parentId: 'analytics', members: [
      'athena.partitioning', 'athena.serverless-s3-query', 'redshift.data-loading', 'redshift.olap-vs-oltp',
      'opensearch.log-analytics', 'analytics.service-selection'] },
    { id: 'analytics-processing', name: 'データ処理と機械学習（Glue・EMR・SageMaker）', parentId: 'analytics', members: [
      'glue.crawler-data-catalog', 'glue.serverless-etl', 'emr.instance-fleets', 'emr.node-types-spot', 'sagemaker.inference-options'] },

    { id: 'operations', name: '監視・記録・運用', parentId: null },
    { id: 'operations-audit-logging', name: '操作と設定の記録（CloudTrail・ログ）', parentId: 'operations', members: [
      'cloudtrail.cross-account-delivery', 'cloudtrail.lake', 'cloudtrail.organization-trail', 'logging.cloudtrail-vs-config',
      'logging.cloudtrail-vs-flow-logs', 'cloudwatch-logs.log-classes', 'cloudwatch-logs.retention'] },
    { id: 'operations-management', name: '運用の効率化（Systems Manager・Trusted Advisor）', parentId: 'operations', members: [
      'systems-manager.session-manager', 'ec2.instance-connect', 'trusted-advisor.checks', 'trusted-advisor.security-checks',
      'architecture.managed-services'] },

    { id: 'cost', name: 'コスト管理', parentId: null },
    { id: 'cost-purchasing', name: '購入オプションとコミットメント', parentId: 'cost', members: [
      'ec2.purchasing-options', 'ec2.reserved-instance-types', 'ec2.spot-instances', 'ec2.spot-allocation-strategies',
      'rds.reserved-db-instances', 'cost.savings-plans-types', 'cost.commitment-utilization', 'org.consolidated-billing-discount-sharing'] },
    { id: 'cost-visibility', name: 'コストの可視化と管理ツール', parentId: 'cost', members: [
      'cost-explorer.granularity-and-grouping', 'cost.allocation-tags', 'cost.anomaly-detection', 'cost.budgets-and-billing-alarms',
      'cost.cost-tool-selection', 'cost.rightsizing-recommendation-tools', 'trusted-advisor.cost-optimization-checks'] },
    { id: 'cost-architecture', name: '使い方による費用の削減', parentId: 'cost', members: [
      'cost.serverless-vs-always-on', 'ec2.scheduled-stop-start'] },

    { id: 'resilience', name: '移行・バックアップ・災害対策', parentId: null },
    { id: 'resilience-backup-dr', name: 'バックアップと災害対策', parentId: 'resilience', members: [
      'backup.backup-plans', 'backup.cross-account-copy', 'backup.vault-lock-modes', 'dr.strategies'] },
    { id: 'resilience-migration', name: 'データの移行と転送', parentId: 'resilience', members: [
      'datasync.online-transfer', 'datasync.verification-incremental', 'dms.ongoing-replication', 'migration.online-vs-offline',
      'snowball.offline-transfer'] },
  ],
};
