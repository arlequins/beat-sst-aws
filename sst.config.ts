/// <reference path="./.sst/platform/config.d.ts" />

const region = process.env.AWS_REGION ?? "ap-northeast-1";

export default $config({
  app(input) {
    return {
      name: "beat-aws-bootstrap",
      home: "aws",
      providers: { aws: { region } },
      removal: "retain-all",
      protect: input.stage === "production",
    };
  },
  async run() {
    const { createAccountBaseline } = await import(
      "aws-account-baseline-sst/baseline"
    );
    const {
      createAccessAnalyzer,
      createCostAnomalyAlerts,
      createGitHubOidcRole,
      createRuntimeSecret,
      standardTags,
    } = await import("aws-account-baseline-sst/account-addons");

    if ($app.stage !== "production") {
      throw new Error(
        "Deploy this account bootstrap only with --stage production.",
      );
    }
    if (process.env.ACKNOWLEDGE_ACCOUNT_BASELINE !== "true") {
      throw new Error(
        "Set ACKNOWLEDGE_ACCOUNT_BASELINE=true after reviewing the bootstrap plan.",
      );
    }

    const providerArn = required("AWS_OIDC_PROVIDER_ARN");
    const accountId = /^arn:aws:iam::([0-9]{12}):oidc-provider\/token\.actions\.githubusercontent\.com$/.exec(providerArn)?.[1];
    const { createHash } = await import("node:crypto");
    // Keep the bootstrap pinned to the original account even if the ARN changes.
    if (!accountId || createHash("sha256").update(accountId).digest("hex") !==
        "ac8141a49262c619dda1e4d8040f867e7ff703d767cc8bb2e9848a642b734c36") {
      throw new Error("Unexpected GitHub OIDC provider or AWS account");
    }
    const email = required("BUDGET_ALERT_EMAIL");
    const tags = standardTags({
      project: "beat",
      stage: $app.stage,
      owner: required("BEAT_OWNER"),
    });
    // The shared baseline computes the current month on every run. Preserve
    // the stored creation date instead of shifting an existing budget forward.
    $transform(aws.budgets.Budget, (_args, opts, name) => {
      if (name === "MonthlyCostBudget") {
        opts.ignoreChanges = [...(opts.ignoreChanges ?? []), "timePeriodStart"];
      }
    });
    const baseline = createAccountBaseline({
      stage: $app.stage,
      region,
      alertEmail: email,
      monthlyBudgetUsd: requiredPositiveNumber("MONTHLY_BUDGET_USD"),
      enableAuditTrail: process.env.ENABLE_AUDIT_TRAIL === "true",
    });
    const analyzer = createAccessAnalyzer("beat-account-access", tags);
    const cloudWatchAlarmEventsServiceLinkedRole =
      new aws.iam.ServiceLinkedRole("CloudWatchAlarmEventsServiceLinkedRole", {
        awsServiceName: "events.amazonaws.com",
        description:
          "Allows CloudWatch alarm actions to use CloudWatch Events.",
      });
    const deployRole = createGitHubOidcRole({
      name: "beat-github-production",
      repository: "arlequins/beat",
      environment: "production",
      providerArn,
      subject:
        "repo:arlequins@21003599/beat@1309360407:environment:production",
      tags,
    });
    const secret = createRuntimeSecret({
      name:
        process.env.BEAT_RUNTIME_SECRET_NAME ??
        "arlequin/beat/production/runtime",
      readerRoleArn: deployRole.arn,
      tags,
    });
    const runtimeSecretReadPolicy = aws.iam.getPolicyDocumentOutput({
      statements: [
        {
          effect: "Allow",
          actions: ["secretsmanager:GetSecretValue"],
          resources: [secret.arn],
        },
      ],
    });
    new aws.iam.RolePolicy("BeatRuntimeSecretRead", {
      role: deployRole.name,
      policy: runtimeSecretReadPolicy.json,
    });
    const sstBootstrapParameterReadPolicy = aws.iam.getPolicyDocumentOutput({
      statements: [
        {
          effect: "Allow",
          actions: ["ssm:GetParameter"],
          resources: [
            `arn:aws:ssm:ap-northeast-1:${accountId}:parameter/sst/bootstrap`,
            // SST state export resolves its control-plane bootstrap parameter
            // from SST's home region. Keep this exact, read-only ARN separate
            // from the workload-region bootstrap parameter above.
            `arn:aws:ssm:us-east-1:${accountId}:parameter/sst/bootstrap`,
          ],
        },
      ],
    });
    new aws.iam.RolePolicy("BeatSstBootstrapParameterRead", {
      role: deployRole.name,
      policy: sstBootstrapParameterReadPolicy.json,
    });
    const apiPassphraseParameterReadPolicy = aws.iam.getPolicyDocumentOutput({
      statements: [
        {
          effect: "Allow",
          actions: ["ssm:GetParameter", "ssm:PutParameter"],
          resources: [
            `arn:aws:ssm:ap-northeast-1:${accountId}:parameter/sst/passphrase/api/production`,
          ],
        },
      ],
    });
    const agentApiPassphraseParameterReadPolicy =
      aws.iam.getPolicyDocumentOutput({
        statements: [
          {
            effect: "Allow",
            actions: ["ssm:GetParameter", "ssm:PutParameter"],
            resources: [
              `arn:aws:ssm:ap-northeast-1:${accountId}:parameter/sst/passphrase/beat-agent-api/production`,
            ],
          },
        ],
      });
    new aws.iam.RolePolicy("BeatApiPassphraseParameterRead", {
      role: deployRole.name,
      policy: apiPassphraseParameterReadPolicy.json,
    });
    const sstStateBackendAccessPolicy = aws.iam.getPolicyDocumentOutput({
      statements: [
        {
          effect: "Allow",
          actions: [
            "s3:GetBucketLocation",
            "s3:ListBucket",
            "s3:ListBucketVersions",
          ],
          resources: ["arn:aws:s3:::sst-state-euxnnsccdfbs"],
        },
        {
          effect: "Allow",
          actions: [
            "s3:GetObject",
            "s3:GetObjectVersion",
            "s3:PutObject",
            "s3:DeleteObject",
          ],
          resources: ["arn:aws:s3:::sst-state-euxnnsccdfbs/*"],
        },
      ],
    });
    new aws.iam.RolePolicy("BeatSstStateBackendAccess", {
      role: deployRole.name,
      policy: sstStateBackendAccessPolicy.json,
    });
    const apiProductionDeploymentPolicy = aws.iam.getPolicyDocumentOutput({
      statements: [
        {
          sid: "ManageExactSstAssetBucket",
          effect: "Allow",
          actions: [
            "s3:GetBucketLocation",
            "s3:ListBucket",
            "s3:ListBucketMultipartUploads",
          ],
          resources: ["arn:aws:s3:::sst-asset-euxnnsccdfbs"],
        },
        {
          sid: "ManageExactSstAssetObjects",
          effect: "Allow",
          actions: [
            "s3:AbortMultipartUpload",
            "s3:DeleteObject",
            "s3:GetObject",
            "s3:GetObjectTagging",
            "s3:ListMultipartUploadParts",
            "s3:PutObject",
            "s3:PutObjectTagging",
          ],
          resources: ["arn:aws:s3:::sst-asset-euxnnsccdfbs/*"],
        },
        {
          sid: "ConfigureApiProductionBuckets",
          effect: "Allow",
          actions: [
            "s3:CreateBucket",
            "s3:GetAccelerateConfiguration",
            "s3:GetBucketAcl",
            "s3:GetBucketCORS",
            "s3:GetBucketLocation",
            "s3:GetBucketLogging",
            "s3:GetBucketObjectLockConfiguration",
            "s3:GetBucketOwnershipControls",
            "s3:GetBucketPolicy",
            "s3:GetBucketPolicyStatus",
            "s3:GetBucketPublicAccessBlock",
            "s3:GetBucketRequestPayment",
            "s3:GetBucketTagging",
            "s3:GetBucketVersioning",
            "s3:GetBucketWebsite",
            "s3:GetEncryptionConfiguration",
            "s3:GetLifecycleConfiguration",
            "s3:GetReplicationConfiguration",
            "s3:ListBucket",
            "s3:PutBucketCORS",
            "s3:PutBucketObjectLockConfiguration",
            "s3:PutBucketOwnershipControls",
            "s3:PutBucketPolicy",
            "s3:PutBucketPublicAccessBlock",
            "s3:PutBucketTagging",
            "s3:PutBucketVersioning",
            "s3:PutEncryptionConfiguration",
            "s3:PutLifecycleConfiguration",
          ],
          resources: ["arn:aws:s3:::api-production-*"],
        },
        {
          sid: "ManageApiProductionRuntimeRoles",
          effect: "Allow",
          actions: [
            "iam:CreateRole",
            "iam:DeleteRolePolicy",
            "iam:GetRole",
            "iam:GetRolePolicy",
            "iam:ListAttachedRolePolicies",
            "iam:ListRolePolicies",
            "iam:ListRoleTags",
            "iam:PutRolePolicy",
            "iam:TagRole",
            "iam:UntagRole",
            "iam:UpdateAssumeRolePolicy",
            "iam:UpdateRole",
          ],
          resources: [
            `arn:aws:iam::${accountId}:role/api-production-*`,
          ],
        },
        {
          sid: "ManageApiProductionLambdaLoggingPolicyAttachment",
          effect: "Allow",
          actions: ["iam:AttachRolePolicy", "iam:DetachRolePolicy"],
          resources: [
            `arn:aws:iam::${accountId}:role/api-production-*`,
          ],
          conditions: [
            {
              test: "ArnEquals",
              variable: "iam:PolicyARN",
              values: [
                "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole",
              ],
            },
          ],
        },
        {
          sid: "PassApiProductionRuntimeRolesToExpectedServices",
          effect: "Allow",
          actions: ["iam:PassRole"],
          resources: [
            `arn:aws:iam::${accountId}:role/api-production-*`,
          ],
          conditions: [
            {
              test: "StringEquals",
              variable: "iam:PassedToService",
              values: ["lambda.amazonaws.com", "scheduler.amazonaws.com"],
            },
          ],
        },
        {
          sid: "ManageApiProductionFunctions",
          effect: "Allow",
          actions: [
            "lambda:AddPermission",
            "lambda:CreateFunction",
            "lambda:CreateFunctionUrlConfig",
            "lambda:GetFunction",
            "lambda:GetFunctionCodeSigningConfig",
            "lambda:GetFunctionConfiguration",
            "lambda:GetFunctionUrlConfig",
            "lambda:GetPolicy",
            "lambda:ListTags",
            "lambda:ListVersionsByFunction",
            "lambda:RemovePermission",
            "lambda:TagResource",
            "lambda:UntagResource",
            "lambda:UpdateFunctionCode",
            "lambda:UpdateFunctionConfiguration",
            "lambda:UpdateFunctionUrlConfig",
          ],
          resources: [
            `arn:aws:lambda:ap-northeast-1:${accountId}:function:api-production-*`,
          ],
        },
        {
          sid: "ManageApiProductionReconciliationSchedule",
          effect: "Allow",
          actions: [
            "scheduler:CreateSchedule",
            "scheduler:GetSchedule",
            "scheduler:UpdateSchedule",
          ],
          resources: [
            `arn:aws:scheduler:ap-northeast-1:${accountId}:schedule/default/api-production-*`,
          ],
        },
        {
          sid: "ManageApiProductionLogGroups",
          effect: "Allow",
          actions: [
            "logs:CreateLogGroup",
            "logs:DescribeLogStreams",
            "logs:ListTagsForResource",
            "logs:PutRetentionPolicy",
            "logs:TagResource",
            "logs:UntagResource",
          ],
          resources: [
            `arn:aws:logs:ap-northeast-1:${accountId}:log-group:/aws/lambda/api-production-*`,
          ],
        },
        {
          sid: "ReadApiProductionLambdaDiagnostics",
          effect: "Allow",
          actions: ["logs:FilterLogEvents"],
          resources: [
            `arn:aws:logs:ap-northeast-1:${accountId}:log-group:/aws/lambda/api-production-*:*`,
          ],
        },
        {
          sid: "DiscoverRegionalLogGroups",
          effect: "Allow",
          actions: ["logs:DescribeLogGroups"],
          resources: ["*"],
          conditions: [
            {
              test: "StringEquals",
              variable: "aws:RequestedRegion",
              values: ["ap-northeast-1"],
            },
          ],
        },
        {
          sid: "ManageApiProductionAlarms",
          effect: "Allow",
          actions: [
            "cloudwatch:DescribeAlarmHistory",
            "cloudwatch:DescribeAlarms",
            "cloudwatch:ListTagsForResource",
            "cloudwatch:PutMetricAlarm",
            "cloudwatch:TagResource",
            "cloudwatch:UntagResource",
          ],
          resources: [
            `arn:aws:cloudwatch:ap-northeast-1:${accountId}:alarm:api-production-*`,
          ],
        },
        {
          sid: "ManageExactApiProductionDashboard",
          effect: "Allow",
          actions: [
            "cloudwatch:GetDashboard",
            "cloudwatch:ListTagsForResource",
            "cloudwatch:PutDashboard",
            "cloudwatch:TagResource",
            "cloudwatch:UntagResource",
          ],
          resources: [
            `arn:aws:cloudwatch::${accountId}:dashboard/api-production`,
          ],
        },
      ],
    });
    new aws.iam.RolePolicy("BeatApiProductionDeployment", {
      role: deployRole.name,
      policy: apiProductionDeploymentPolicy.json,
    });

    const authStateRecoveryMetadataReadPolicy = aws.iam.getPolicyDocumentOutput({
      statements: [
        {
          effect: "Allow",
          actions: ["s3:ListBucketVersions"],
          resources: [
            "arn:aws:s3:::api-production-authstatebucket-odbkoebe",
          ],
        },
      ],
    });
    new aws.iam.RolePolicy("BeatAuthStateRecoveryMetadataRead", {
      role: deployRole.name,
      policy: authStateRecoveryMetadataReadPolicy.json,
    });

    // Beat Agent is a separate application and therefore receives a separate
    // OIDC trust boundary and a resource-prefix-scoped deployment policy. Do
    // not broaden the Beat role to cover the Agent stack.
    const agentDeployRole = createGitHubOidcRole({
      name: "beat-agent-github-production",
      repository: "arlequins/beat-agent",
      environment: "production",
      providerArn,
      subject:
        "repo:arlequins@21003599/beat-agent@1312374527:environment:production",
      tags: { ...tags, Project: "beat-agent" },
    });
    new aws.iam.RolePolicy("BeatAgentSstBootstrapParameterRead", {
      role: agentDeployRole.name,
      policy: sstBootstrapParameterReadPolicy.json,
    });
    new aws.iam.RolePolicy("BeatAgentApiPassphraseParameterRead", {
      role: agentDeployRole.name,
      policy: agentApiPassphraseParameterReadPolicy.json,
    });
    new aws.iam.RolePolicy("BeatAgentSstStateBackendAccess", {
      role: agentDeployRole.name,
      policy: sstStateBackendAccessPolicy.json,
    });
    const agentApiProductionDeploymentPolicy =
      aws.iam.getPolicyDocumentOutput({
        statements: [
          {
            sid: "ManageExactSstAssetBucket",
            effect: "Allow",
            actions: [
              "s3:GetBucketLocation",
              "s3:ListBucket",
              "s3:ListBucketMultipartUploads",
            ],
            resources: ["arn:aws:s3:::sst-asset-euxnnsccdfbs"],
          },
          {
            sid: "ManageExactSstAssetObjects",
            effect: "Allow",
            actions: [
              "s3:AbortMultipartUpload",
              "s3:DeleteObject",
              "s3:GetObject",
              "s3:GetObjectTagging",
              "s3:ListMultipartUploadParts",
              "s3:PutObject",
              "s3:PutObjectTagging",
            ],
            resources: ["arn:aws:s3:::sst-asset-euxnnsccdfbs/*"],
          },
          {
            sid: "ConfigureAgentProductionBuckets",
            effect: "Allow",
            actions: [
              "s3:CreateBucket",
              "s3:GetAccelerateConfiguration",
              "s3:GetBucketAcl",
              "s3:GetBucketCORS",
              "s3:GetBucketLocation",
              "s3:GetBucketLogging",
              "s3:GetBucketObjectLockConfiguration",
              "s3:GetBucketOwnershipControls",
              "s3:GetBucketPolicy",
              "s3:GetBucketPolicyStatus",
              "s3:GetBucketPublicAccessBlock",
              "s3:GetBucketRequestPayment",
              "s3:GetBucketTagging",
              "s3:GetBucketVersioning",
              "s3:GetBucketWebsite",
              "s3:GetEncryptionConfiguration",
              "s3:GetLifecycleConfiguration",
              "s3:GetReplicationConfiguration",
              "s3:ListBucket",
              "s3:PutBucketCORS",
              "s3:PutBucketObjectLockConfiguration",
              "s3:PutBucketOwnershipControls",
              "s3:PutBucketPolicy",
              "s3:PutBucketPublicAccessBlock",
              "s3:PutBucketTagging",
              "s3:PutBucketVersioning",
              "s3:PutEncryptionConfiguration",
              "s3:PutLifecycleConfiguration",
            ],
            resources: ["arn:aws:s3:::beat-agent-api-production-data"],
          },
          {
            sid: "ManageAgentProductionDataObjects",
            effect: "Allow",
            actions: [
              "s3:AbortMultipartUpload",
              "s3:DeleteObject",
              "s3:GetObject",
              "s3:ListMultipartUploadParts",
              "s3:PutObject",
            ],
            resources: ["arn:aws:s3:::beat-agent-api-production-data/*"],
          },
          {
            // The Agent deployment workflow performs a read-only preflight for
            // the exact foundation models before invoking SST.
            sid: "ReadAgentBedrockFoundationModels",
            effect: "Allow",
            actions: ["bedrock:GetFoundationModel"],
            resources: [
              "arn:aws:bedrock:ap-northeast-1::foundation-model/amazon.nova-lite-v1:0",
              "arn:aws:bedrock:ap-northeast-1::foundation-model/amazon.titan-embed-text-v2:0",
            ],
            conditions: [
              {
                test: "StringEquals",
                variable: "aws:RequestedRegion",
                values: ["ap-northeast-1"],
              },
            ],
          },
          {
            sid: "ManageAgentProductionRuntimeRoles",
            effect: "Allow",
            actions: [
              "iam:CreateRole",
              "iam:DeleteRolePolicy",
              "iam:GetRole",
              "iam:GetRolePolicy",
              "iam:ListAttachedRolePolicies",
              "iam:ListRolePolicies",
              "iam:ListRoleTags",
              "iam:PutRolePolicy",
              "iam:TagRole",
              "iam:UntagRole",
              "iam:UpdateAssumeRolePolicy",
              "iam:UpdateRole",
            ],
            resources: [
              `arn:aws:iam::${accountId}:role/beat-agent-api-production-*`,
            ],
          },
          {
            sid: "ManageAgentProductionLambdaLoggingPolicyAttachment",
            effect: "Allow",
            actions: ["iam:AttachRolePolicy", "iam:DetachRolePolicy"],
            resources: [
              `arn:aws:iam::${accountId}:role/beat-agent-api-production-*`,
            ],
            conditions: [
              {
                test: "ArnEquals",
                variable: "iam:PolicyARN",
                values: [
                  "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole",
                ],
              },
            ],
          },
          {
            sid: "PassAgentProductionRuntimeRolesToLambda",
            effect: "Allow",
            actions: ["iam:PassRole"],
            resources: [
              `arn:aws:iam::${accountId}:role/beat-agent-api-production-*`,
            ],
            conditions: [
              {
                test: "StringEquals",
                variable: "iam:PassedToService",
                values: ["lambda.amazonaws.com"],
              },
            ],
          },
          {
            sid: "ManageAgentProductionFunctions",
            effect: "Allow",
            actions: [
              "lambda:AddPermission",
              "lambda:CreateFunction",
              "lambda:CreateFunctionUrlConfig",
              "lambda:GetFunction",
              "lambda:GetFunctionCodeSigningConfig",
              "lambda:GetFunctionConfiguration",
              "lambda:GetFunctionUrlConfig",
              "lambda:GetPolicy",
              "lambda:ListTags",
              "lambda:ListVersionsByFunction",
              "lambda:RemovePermission",
              "lambda:TagResource",
              "lambda:UntagResource",
              "lambda:UpdateFunctionCode",
              "lambda:UpdateFunctionConfiguration",
              "lambda:UpdateFunctionUrlConfig",
            ],
            resources: [
              `arn:aws:lambda:ap-northeast-1:${accountId}:function:beat-agent-api-production-*`,
            ],
          },
          {
            // CreateEventSourceMapping has no resource ARN. Restrict the
            // account-wide authorization to the Agent worker function prefix.
            sid: "CreateAgentProductionEventSourceMappings",
            effect: "Allow",
            actions: ["lambda:CreateEventSourceMapping"],
            resources: ["*"],
            conditions: [
              {
                test: "ArnLike",
                variable: "lambda:FunctionArn",
                values: [
                  `arn:aws:lambda:ap-northeast-1:${accountId}:function:beat-agent-api-production-*`,
                ],
              },
            ],
          },
          {
            // Lambda assigns mapping UUIDs, so this is the narrowest ARN
            // boundary available before the mapping exists.
            sid: "ManageAgentProductionEventSourceMappings",
            effect: "Allow",
            actions: [
              "lambda:GetEventSourceMapping",
              "lambda:ListTags",
              "lambda:TagResource",
              "lambda:UntagResource",
              "lambda:UpdateEventSourceMapping",
            ],
            resources: [
              `arn:aws:lambda:ap-northeast-1:${accountId}:event-source-mapping:*`,
            ],
          },
          {
            sid: "DiscoverAgentProductionEventSourceMappings",
            effect: "Allow",
            actions: ["lambda:ListEventSourceMappings"],
            resources: ["*"],
            conditions: [
              {
                test: "StringEquals",
                variable: "aws:RequestedRegion",
                values: ["ap-northeast-1"],
              },
            ],
          },
          {
            // SQS CreateQueue authorizes against `*`; keep the queue-name
            // condition so this does not become an account-wide create grant.
            sid: "CreateAgentProductionQueues",
            effect: "Allow",
            actions: ["sqs:CreateQueue"],
            resources: ["*"],
            conditions: [
              {
                test: "StringLike",
                variable: "sqs:QueueName",
                values: ["beat-agent-api-production-jobs*"],
              },
            ],
          },
          {
            sid: "ManageAgentProductionQueues",
            effect: "Allow",
            actions: [
              "sqs:GetQueueAttributes",
              "sqs:GetQueueUrl",
              "sqs:ListQueueTags",
              "sqs:SetQueueAttributes",
              "sqs:TagQueue",
              "sqs:UntagQueue",
            ],
            resources: [
              `arn:aws:sqs:ap-northeast-1:${accountId}:beat-agent-api-production-jobs*`,
            ],
          },
          {
            sid: "ManageExactAgentWeeklyEvaluationRule",
            effect: "Allow",
            actions: [
              "events:DescribeRule",
              "events:ListTagsForResource",
              "events:ListTargetsByRule",
              "events:PutRule",
              "events:PutTargets",
              "events:TagResource",
              "events:UntagResource",
            ],
            resources: [
              `arn:aws:events:ap-northeast-1:${accountId}:rule/beat-agent-api-production-weekly-evaluation`,
            ],
          },
          {
            sid: "ManageAgentProductionLogGroups",
            effect: "Allow",
            actions: [
              "logs:CreateLogGroup",
              "logs:DescribeLogStreams",
              "logs:ListTagsForResource",
              "logs:PutRetentionPolicy",
              "logs:TagResource",
              "logs:UntagResource",
            ],
            resources: [
              `arn:aws:logs:ap-northeast-1:${accountId}:log-group:/aws/lambda/beat-agent-api-production-*`,
            ],
          },
          {
            sid: "ReadAgentProductionLambdaDiagnostics",
            effect: "Allow",
            actions: ["logs:FilterLogEvents"],
            resources: [
              `arn:aws:logs:ap-northeast-1:${accountId}:log-group:/aws/lambda/beat-agent-api-production-*:*`,
            ],
          },
          {
            sid: "DiscoverRegionalLogGroups",
            effect: "Allow",
            actions: ["logs:DescribeLogGroups"],
            resources: ["*"],
            conditions: [
              {
                test: "StringEquals",
                variable: "aws:RequestedRegion",
                values: ["ap-northeast-1"],
              },
            ],
          },
          {
            // CloudWatch evaluates both actions while creating a tagged alarm.
            // The exact alarm ARN grants below remain the steady-state boundary;
            // this create-only path is constrained by explicit application and
            // stage tags that Beat Agent places on every reviewed alarm.
            sid: "CreateTaggedAgentProductionAlarms",
            effect: "Allow",
            actions: [
              "cloudwatch:PutMetricAlarm",
              "cloudwatch:TagResource",
            ],
            resources: ["*"],
            conditions: [
              {
                test: "StringEquals",
                variable: "aws:RequestTag/Application",
                values: ["beat-agent"],
              },
              {
                test: "StringEquals",
                variable: "aws:RequestTag/Stage",
                values: ["production"],
              },
              {
                test: "StringEquals",
                variable: "aws:RequestedRegion",
                values: ["ap-northeast-1"],
              },
            ],
          },
          {
            // CloudWatch's DescribeAlarms API authorizes account-level
            // discovery even when the request filters by an exact alarm name.
            // Keep this read-only exception within the production region.
            sid: "DiscoverAgentProductionAlarms",
            effect: "Allow",
            actions: ["cloudwatch:DescribeAlarms"],
            resources: ["*"],
            conditions: [
              {
                test: "StringEquals",
                variable: "aws:RequestedRegion",
                values: ["ap-northeast-1"],
              },
            ],
          },
          {
            sid: "ManageAgentProductionAlarms",
            effect: "Allow",
            actions: [
              "cloudwatch:DescribeAlarmHistory",
              "cloudwatch:ListTagsForResource",
              "cloudwatch:PutMetricAlarm",
              "cloudwatch:UntagResource",
            ],
            resources: [
              `arn:aws:cloudwatch:ap-northeast-1:${accountId}:alarm:beat-agent-api-production-server-errors`,
              `arn:aws:cloudwatch:ap-northeast-1:${accountId}:alarm:beat-agent-api-production-latency`,
              `arn:aws:cloudwatch:ap-northeast-1:${accountId}:alarm:beat-agent-api-production-jobs-dlq`,
              `arn:aws:cloudwatch:ap-northeast-1:${accountId}:alarm:beat-agent-api-production-daily-model-tokens`,
            ],
          },
          {
            sid: "ManageExactAgentProductionDashboard",
            effect: "Allow",
            actions: [
              "cloudwatch:GetDashboard",
              "cloudwatch:ListTagsForResource",
              "cloudwatch:PutDashboard",
              "cloudwatch:TagResource",
              "cloudwatch:UntagResource",
            ],
            resources: [
              `arn:aws:cloudwatch::${accountId}:dashboard/beat-agent-api-production`,
            ],
          },
        ],
      });
    new aws.iam.RolePolicy("BeatAgentApiProductionDeployment", {
      role: agentDeployRole.name,
      policy: agentApiProductionDeploymentPolicy.json,
    });
    const anomaly = createCostAnomalyAlerts({
      email,
      monitorArn: required("COST_ANOMALY_MONITOR_ARN"),
    });

    return {
      ...baseline,
      accessAnalyzer: analyzer.arn,
      anomalySubscription: anomaly.arn,
      cloudWatchAlarmEventsServiceLinkedRoleArn:
        cloudWatchAlarmEventsServiceLinkedRole.arn,
      githubProductionRoleArn: deployRole.arn,
      agentGithubProductionRoleArn: agentDeployRole.arn,
      runtimeSecretArn: secret.arn,
    };
  },
});

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is required.`);
  return value;
}

function requiredPositiveNumber(name: string): number {
  const value = Number(required(name));
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${name} must be a positive number.`);
  }
  return value;
}
