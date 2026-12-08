// CloudFormation 템플릿 만들기: node build-template.mjs → template.json
// 스택 tinyevent-ig-daily-post (시드니, CAPABILITY_NAMED_IAM). SSM 토큰 · 사용자 ID는 사용자가 직접 저장
import { readFile, writeFile } from 'node:fs/promises';

const code = await readFile(new URL('./index.js', import.meta.url), 'utf8');
if (code.length > 4096) throw new Error(`인라인 코드는 4096자 이하여야 해요 (지금 ${code.length})`);
const ACC = '843012954327';
const R = 'ap-southeast-2';
const FN = 'tinyevent-ig-daily-post';
const tag = [{ Key: 'project', Value: 'tinyevent' }];

const t = {
  AWSTemplateFormatVersion: '2010-09-09',
  Description: '소소 우체국 인스타 매일 게시 (07:30 KST)',
  Resources: {
    Role: {
      Type: 'AWS::IAM::Role',
      Properties: {
        RoleName: `${FN}-role`, Tags: tag,
        AssumeRolePolicyDocument: { Version: '2012-10-17', Statement: [{ Effect: 'Allow', Principal: { Service: 'lambda.amazonaws.com' }, Action: 'sts:AssumeRole' }] },
        Policies: [{ PolicyName: FN, PolicyDocument: JSON.parse(await readFile(new URL('./iam-policy.json', import.meta.url), 'utf8')) }],
      },
    },
    Fn: {
      Type: 'AWS::Lambda::Function',
      Properties: {
        FunctionName: FN, Runtime: 'nodejs22.x', Handler: 'index.handler', Architectures: ['arm64'],
        Role: { 'Fn::GetAtt': ['Role', 'Arn'] }, Timeout: 120, MemorySize: 256,
        Environment: { Variables: { START_DATE: '2026-12-06' } }, Tags: tag, Code: { ZipFile: code },
      },
    },
    // 재시도 없음 (last-posted로도 막지만 이중 안전장치)
    NoRetry: { Type: 'AWS::Lambda::EventInvokeConfig', Properties: { FunctionName: { Ref: 'Fn' }, Qualifier: '$LATEST', MaximumRetryAttempts: 0 } },
    Daily: {
      Type: 'AWS::Events::Rule',
      Properties: {
        Name: FN, Description: '매일 07:30 KST', ScheduleExpression: 'cron(30 22 * * ? *)', State: 'ENABLED',
        Targets: [{ Id: 'fn', Arn: { 'Fn::GetAtt': ['Fn', 'Arn'] }, Input: '{}', RetryPolicy: { MaximumRetryAttempts: 0 } }],
      },
    },
    DailyPermission: {
      Type: 'AWS::Lambda::Permission',
      Properties: { FunctionName: { Ref: 'Fn' }, Action: 'lambda:InvokeFunction', Principal: 'events.amazonaws.com', SourceArn: { 'Fn::GetAtt': ['Daily', 'Arn'] } },
    },
    // 실패하면 유튜브와 같은 메일 주제로 알림
    FailAlarm: {
      Type: 'AWS::CloudWatch::Alarm',
      Properties: {
        AlarmName: `${FN}-failed`, AlarmDescription: `인스타 게시 실패 — CloudWatch 로그 /aws/lambda/${FN} 확인`,
        Namespace: 'AWS/Lambda', MetricName: 'Errors', Dimensions: [{ Name: 'FunctionName', Value: { Ref: 'Fn' } }],
        Statistic: 'Sum', Period: 3600, EvaluationPeriods: 1, Threshold: 1, ComparisonOperator: 'GreaterThanOrEqualToThreshold',
        TreatMissingData: 'notBreaching', AlarmActions: [`arn:aws:sns:${R}:${ACC}:tinyevent-yt-alerts`],
      },
    },
  },
};
await writeFile(new URL('./template.json', import.meta.url), JSON.stringify(t));
console.log(`template.json (${code.length}자)`);
