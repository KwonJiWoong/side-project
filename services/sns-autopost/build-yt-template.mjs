// yt-index.js를 인라인 코드로 넣은 CloudFormation 템플릿(yt-template.json) 만들기: node build-yt-template.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const code = readFileSync(new URL('./yt-index.js', import.meta.url), 'utf8');
if (code.length > 4096) throw new Error('인라인 코드는 4096자 이하여야 해요');
const ACC = '507974150416', R = 'ap-southeast-2';
const t = {
  AWSTemplateFormatVersion: '2010-09-09',
  Description: 'phonedownplz YouTube Shorts daily upload + SNS autopost alerts',
  Parameters: { AlertEmail: { Type: 'String', Default: 'kjwworks94@gmail.com' } },
  Resources: {
    Role: { Type: 'AWS::IAM::Role', Properties: {
      RoleName: 'phonedownplz-yt-post-role',
      AssumeRolePolicyDocument: { Version: '2012-10-17', Statement: [{ Effect: 'Allow', Principal: { Service: 'lambda.amazonaws.com' }, Action: 'sts:AssumeRole' }] },
      ManagedPolicyArns: ['arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole'],
      Policies: [{ PolicyName: 'ssm', PolicyDocument: { Version: '2012-10-17', Statement: [{ Effect: 'Allow', Action: 'ssm:GetParameters', Resource: `arn:aws:ssm:${R}:${ACC}:parameter/phonedownplz/yt/*` }] } }] } },
    Fn: { Type: 'AWS::Lambda::Function', Properties: {
      FunctionName: 'phonedownplz-yt-post', Runtime: 'nodejs22.x', Architectures: ['arm64'], Handler: 'index.handler',
      Role: { 'Fn::GetAtt': ['Role', 'Arn'] }, Timeout: 180, MemorySize: 512,
      Environment: { Variables: { SITE_URL: 'https://phonedownplz.com/' } }, Code: { ZipFile: code } } },
    SchedRole: { Type: 'AWS::IAM::Role', Properties: {
      AssumeRolePolicyDocument: { Version: '2012-10-17', Statement: [{ Effect: 'Allow', Principal: { Service: 'scheduler.amazonaws.com' }, Action: 'sts:AssumeRole' }] },
      Policies: [{ PolicyName: 'invoke', PolicyDocument: { Version: '2012-10-17', Statement: [{ Effect: 'Allow', Action: 'lambda:InvokeFunction', Resource: { 'Fn::GetAtt': ['Fn', 'Arn'] } }] } }] } },
    Daily: { Type: 'AWS::Scheduler::Schedule', Properties: {
      Name: 'phonedownplz-yt-daily', ScheduleExpression: 'cron(30 21 * * ? *)', ScheduleExpressionTimezone: 'Asia/Seoul',
      FlexibleTimeWindow: { Mode: 'OFF' }, Description: 'Daily 21:30 KST YouTube Shorts (retry 0 to avoid duplicates)',
      Target: { Arn: { 'Fn::GetAtt': ['Fn', 'Arn'] }, RoleArn: { 'Fn::GetAtt': ['SchedRole', 'Arn'] }, Input: '{"daily":true}', RetryPolicy: { MaximumRetryAttempts: 0 } } } },
    Alerts: { Type: 'AWS::SNS::Topic', Properties: { TopicName: 'phonedownplz-sns-alerts', Subscription: [{ Protocol: 'email', Endpoint: { Ref: 'AlertEmail' } }] } },
    YtAlarm: { Type: 'AWS::CloudWatch::Alarm', Properties: {
      AlarmName: 'phonedownplz-yt-post-failed', AlarmDescription: '유튜브 쇼츠 업로드 실패',
      Namespace: 'AWS/Lambda', MetricName: 'Errors', Dimensions: [{ Name: 'FunctionName', Value: { Ref: 'Fn' } }],
      Statistic: 'Sum', Period: 300, EvaluationPeriods: 1, Threshold: 1, ComparisonOperator: 'GreaterThanOrEqualToThreshold',
      TreatMissingData: 'notBreaching', AlarmActions: [{ Ref: 'Alerts' }] } },
    IgAlarm: { Type: 'AWS::CloudWatch::Alarm', Properties: {
      AlarmName: 'phonedownplz-instagram-post-failed', AlarmDescription: '인스타그램 게시 실패',
      Namespace: 'AWS/Lambda', MetricName: 'Errors', Dimensions: [{ Name: 'FunctionName', Value: 'phonedownplz-instagram-post' }],
      Statistic: 'Sum', Period: 300, EvaluationPeriods: 1, Threshold: 1, ComparisonOperator: 'GreaterThanOrEqualToThreshold',
      TreatMissingData: 'notBreaching', AlarmActions: [{ Ref: 'Alerts' }] } },
  },
};
writeFileSync(new URL('./yt-template.json', import.meta.url), JSON.stringify(t, null, 1));
console.log('ok', code.length);
