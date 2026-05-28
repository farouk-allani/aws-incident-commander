import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as cwActions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as subscriptions from 'aws-cdk-lib/aws-sns-subscriptions';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import * as ssm from 'aws-cdk-lib/aws-ssm';

/**
 * SAMPLE OUTPUT of the AWS Incident Commander agent.
 *
 * Scenario answered interactively by the agent:
 *   - Workload: public REST API on API Gateway + Lambda
 *   - Worst symptom: "checkout API returns 5xx"
 *   - Environment: prod (strict guardrails)
 *   - Paging: email (swap the subscription for a Slack/PagerDuty webhook)
 *
 * This is illustrative of the structure the agent produces, not a turnkey stack.
 * Replace the placeholder ARNs/values the agent collects during discovery.
 */
export interface IncidentResponseStackProps extends cdk.StackProps {
  readonly apiName: string;          // API Gateway name to watch
  readonly environment: 'dev' | 'staging' | 'prod';
  readonly pageEmail: string;        // on-call destination (replace with webhook in prod)
  readonly latencyP99Ms: number;     // SLO ceiling, e.g. 1500
}

export class IncidentResponseStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: IncidentResponseStackProps) {
    super(scope, id, props);

    const isProd = props.environment === 'prod';

    // ---- ROUTING LAYER: severity-tiered SNS topics --------------------------
    const sev1 = new sns.Topic(this, 'Sev1Topic', {
      displayName: `${props.apiName}-SEV1 (page immediately)`,
    });
    const sev2 = new sns.Topic(this, 'Sev2Topic', {
      displayName: `${props.apiName}-SEV2 (notify on-call)`,
    });

    // In prod, prefer a Slack/PagerDuty HTTPS subscription over email.
    sev1.addSubscription(new subscriptions.EmailSubscription(props.pageEmail));
    sev2.addSubscription(new subscriptions.EmailSubscription(props.pageEmail));

    // ---- DETECTION LAYER: golden-signal metrics & alarms --------------------
    const errorMetric = new cloudwatch.Metric({
      namespace: 'AWS/ApiGateway',
      metricName: '5XXError',
      dimensionsMap: { ApiName: props.apiName },
      statistic: 'Sum',
      period: cdk.Duration.minutes(1),
    });

    const latencyMetric = new cloudwatch.Metric({
      namespace: 'AWS/ApiGateway',
      metricName: 'Latency',
      dimensionsMap: { ApiName: props.apiName },
      statistic: 'p99',
      period: cdk.Duration.minutes(1),
    });

    const errorAlarm = new cloudwatch.Alarm(this, 'Api5xxAlarm', {
      alarmName: `${props.apiName}-5xx-errors`,
      alarmDescription:
        'API 5xx errors elevated. Runbook: examples/runbooks/api-5xx-spike.md',
      metric: errorMetric,
      threshold: 5,
      evaluationPeriods: 3,
      datapointsToAlarm: 2,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });

    const latencyAlarm = new cloudwatch.Alarm(this, 'ApiLatencyAlarm', {
      alarmName: `${props.apiName}-p99-latency`,
      alarmDescription: 'API p99 latency above SLO ceiling.',
      metric: latencyMetric,
      threshold: props.latencyP99Ms,
      evaluationPeriods: 5,
      datapointsToAlarm: 3,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });

    // Composite alarm: one root cause should not produce ten separate pages.
    const sev1Composite = new cloudwatch.CompositeAlarm(this, 'Sev1Composite', {
      compositeAlarmName: `${props.apiName}-SEV1`,
      alarmRule: cloudwatch.AlarmRule.anyOf(
        cloudwatch.AlarmRule.fromAlarm(errorAlarm, cloudwatch.AlarmState.ALARM),
        cloudwatch.AlarmRule.fromAlarm(latencyAlarm, cloudwatch.AlarmState.ALARM),
      ),
      actionsEnabled: true,
    });
    sev1Composite.addAlarmAction(new cwActions.SnsAction(sev1));

    // ---- ROUTING: classify alarm state changes via EventBridge --------------
    new events.Rule(this, 'AlarmStateRouting', {
      description: 'Route CloudWatch alarm state changes for incident classification',
      eventPattern: {
        source: ['aws.cloudwatch'],
        detailType: ['CloudWatch Alarm State Change'],
        detail: { state: { value: ['ALARM'] } },
      },
      targets: [new targets.SnsTopic(sev2)],
    });

    // ---- OBSERVABILITY LAYER: one golden-signals dashboard ------------------
    const dashboard = new cloudwatch.Dashboard(this, 'IncidentDashboard', {
      dashboardName: `${props.apiName}-incident-response`,
    });
    dashboard.addWidgets(
      new cloudwatch.GraphWidget({ title: 'Errors (5xx)', left: [errorMetric] }),
      new cloudwatch.GraphWidget({ title: 'Latency p99', left: [latencyMetric] }),
      new cloudwatch.AlarmStatusWidget({
        title: 'Incident status',
        alarms: [sev1Composite, errorAlarm, latencyAlarm],
      }),
    );

    // ---- RESPONSE LAYER: SSM runbook with prod approval gate ----------------
    // Diagnosis steps are read-only. In prod, any state change is gated by aws:approve.
    const runbookSteps: any[] = [
      {
        name: 'CaptureContext',
        action: 'aws:executeAwsApi',
        description: 'Read-only: snapshot current alarm state for the timeline.',
        inputs: {
          Service: 'cloudwatch',
          Api: 'DescribeAlarms',
          AlarmNames: [`${props.apiName}-SEV1`],
        },
      },
    ];

    if (isProd) {
      runbookSteps.push({
        name: 'ApproveRemediation',
        action: 'aws:approve',
        timeoutSeconds: 900,
        inputs: {
          Message: `Approve remediation for ${props.apiName}? Review blast radius first.`,
          MinRequiredApprovals: 1,
          Approvers: ['{{ ApproverArn }}'],
        },
      });
    }

    runbookSteps.push({
      name: 'NotifyResponders',
      action: 'aws:executeAwsApi',
      description: 'Publish an actionable notification linking the human runbook.',
      inputs: {
        Service: 'sns',
        Api: 'Publish',
        TopicArn: sev1.topicArn,
        Message:
          `Remediation step ready for ${props.apiName}. ` +
          'Runbook: examples/runbooks/api-5xx-spike.md',
      },
    });

    new ssm.CfnDocument(this, 'Api5xxRunbook', {
      name: `${props.apiName}-api-5xx-remediation`,
      documentType: 'Automation',
      documentFormat: 'JSON',
      content: {
        schemaVersion: '0.3',
        description:
          'Diagnose and remediate an API 5xx spike. Production remediation is gated by approval.',
        assumeRole: '{{ AutomationAssumeRole }}',
        parameters: {
          AutomationAssumeRole: { type: 'String', description: 'Least-privilege automation role ARN' },
          ApproverArn: { type: 'String', default: '', description: 'Approver IAM principal (prod only)' },
        },
        mainSteps: runbookSteps,
      },
    });

    new cdk.CfnOutput(this, 'Sev1TopicArn', { value: sev1.topicArn });
    new cdk.CfnOutput(this, 'DashboardName', { value: dashboard.dashboardName });
  }
}
