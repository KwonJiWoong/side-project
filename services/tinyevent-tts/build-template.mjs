// index.js를 CloudFormation 인라인 코드로 넣어 template.json을 만든다 (스택 이름: tinyevent-tts)
import fs from 'fs';
const code = fs.readFileSync(new URL('./index.js', import.meta.url), 'utf8');
if (code.length > 4096) throw new Error(`인라인 코드는 4096자까지 (${code.length}자)`);
const t = {
  AWSTemplateFormatVersion: '2010-09-09',
  Description: '소소 우체국 TTS (구글 TTS -> S3)',
  Resources: {
    Role: { Type: 'AWS::IAM::Role', Properties: {
      RoleName: 'tinyevent-tts-role',
      AssumeRolePolicyDocument: { Version: '2012-10-17', Statement: [{ Effect: 'Allow', Principal: { Service: 'lambda.amazonaws.com' }, Action: 'sts:AssumeRole' }] },
      ManagedPolicyArns: ['arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole'],
      Policies: [{ PolicyName: 'tts', PolicyDocument: { Version: '2012-10-17', Statement: [
        { Effect: 'Allow', Action: 'ssm:GetParameter', Resource: { 'Fn::Sub': 'arn:aws:ssm:${AWS::Region}:${AWS::AccountId}:parameter/tinyevent/tts/api-key' } },
        { Effect: 'Allow', Action: ['s3:PutObject', 's3:GetObject'], Resource: 'arn:aws:s3:::tinyevent-yt-videos/tts/*' },
      ] } }],
    } },
    Fn: { Type: 'AWS::Lambda::Function', Properties: {
      FunctionName: 'tinyevent-tts', Runtime: 'nodejs22.x', Handler: 'index.handler', Timeout: 120, MemorySize: 256,
      Role: { 'Fn::GetAtt': ['Role', 'Arn'] },
      Environment: { Variables: { KEY_PARAM: '/tinyevent/tts/api-key', BUCKET: 'tinyevent-yt-videos' } },
      Code: { ZipFile: code },
    } },
  },
};
fs.writeFileSync(new URL('./template.json', import.meta.url), JSON.stringify(t));
console.log('template.json', code.length, '자');
