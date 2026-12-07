// CloudFormation 템플릿 만들기: node build-template.mjs → template.json
// 스택 tinyevent-yt-daily-post (시드니)에 UpdateStack으로 올림. 역할·SSM 값은 스택 밖에서 따로 만듦
import { readFile, writeFile } from 'node:fs/promises';

const code = await readFile(new URL('./index.js', import.meta.url), 'utf8');
if (code.length > 4096) throw new Error(`인라인 코드는 4096자 이하여야 해요 (지금 ${code.length})`);

const t = {
  AWSTemplateFormatVersion: '2010-09-09',
  Description: '소소 우체국 유튜브 쇼츠 매일 업로드 (07:30 KST)',
  Resources: {
    Fn: {
      Type: 'AWS::Lambda::Function',
      Properties: {
        FunctionName: 'tinyevent-yt-daily-post', Runtime: 'nodejs22.x', Handler: 'index.handler', Architectures: ['arm64'],
        Role: 'arn:aws:iam::843012954327:role/tinyevent-yt-daily-post-role', Timeout: 180, MemorySize: 512,
        Environment: { Variables: {
          SHORTS_BASE: 'https://raw.githubusercontent.com/KwonJiWoong/side-project/yt-shorts/',
          START_DATE: '2026-12-09',
        } },
        Tags: [{ Key: 'project', Value: 'tinyevent' }],
        Code: { ZipFile: code },
      },
    },
    // 실패해도 다시 시도하지 않음 (같은 영상이 두 번 올라가는 것 방지)
    NoRetry: { Type: 'AWS::Lambda::EventInvokeConfig', Properties: { FunctionName: { Ref: 'Fn' }, Qualifier: '$LATEST', MaximumRetryAttempts: 0 } },
    Daily: {
      Type: 'AWS::Events::Rule',
      Properties: {
        Name: 'tinyevent-yt-daily-post', Description: '매일 07:30 KST', ScheduleExpression: 'cron(30 22 * * ? *)', State: 'ENABLED',
        Targets: [{ Id: 'fn', Arn: { 'Fn::GetAtt': ['Fn', 'Arn'] }, Input: '{"daily":true}', RetryPolicy: { MaximumRetryAttempts: 0 } }],
      },
    },
    DailyPermission: {
      Type: 'AWS::Lambda::Permission',
      Properties: { FunctionName: { Ref: 'Fn' }, Action: 'lambda:InvokeFunction', Principal: 'events.amazonaws.com', SourceArn: { 'Fn::GetAtt': ['Daily', 'Arn'] } },
    },
    // 실패하면 메일 (구독 확인 메일을 한 번 눌러야 받음)
    Alerts: {
      Type: 'AWS::SNS::Topic',
      Properties: { TopicName: 'tinyevent-yt-alerts', Subscription: [{ Protocol: 'email', Endpoint: 'kjwworks92@gmail.com' }], Tags: [{ Key: 'project', Value: 'tinyevent' }] },
    },
    FailAlarm: {
      Type: 'AWS::CloudWatch::Alarm',
      Properties: {
        AlarmName: 'tinyevent-yt-daily-post-failed', AlarmDescription: '쇼츠 업로드 실패 — CloudWatch 로그 /aws/lambda/tinyevent-yt-daily-post 확인',
        Namespace: 'AWS/Lambda', MetricName: 'Errors', Dimensions: [{ Name: 'FunctionName', Value: { Ref: 'Fn' } }],
        Statistic: 'Sum', Period: 3600, EvaluationPeriods: 1, Threshold: 1, ComparisonOperator: 'GreaterThanOrEqualToThreshold',
        TreatMissingData: 'notBreaching', AlarmActions: [{ Ref: 'Alerts' }],
      },
    },
  },
};
await writeFile(new URL('./template.json', import.meta.url), JSON.stringify(t));
console.log(`template.json (${code.length}자)`);
