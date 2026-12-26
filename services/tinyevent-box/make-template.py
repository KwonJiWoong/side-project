"""src/index.js를 넣은 CloudFormation 템플릿(template.json)을 만든다. 코드가 4KB를 넘으면 실패."""
import json, pathlib
here = pathlib.Path(__file__).parent
code = (here / 'src/index.js').read_text(encoding='utf-8')
assert len(code.encode()) < 4096, '인라인 코드는 4KB 미만이어야 해요'
DIST_ARN = 'arn:aws:cloudfront::843012954327:distribution/EDYZ0WUAEAW9V'
t = {
  'AWSTemplateFormatVersion': '2010-09-09',
  'Description': '소소 우체국 사서함 API (Lambda 함수 URL + DynamoDB, 무료 범위)',
  'Parameters': {'AlertEmail': {'Type': 'String', 'Description': '예산 알림 받을 이메일'}},
  'Resources': {
    'BoxTable': {'Type': 'AWS::DynamoDB::Table', 'Properties': {
      'TableName': 'tinyevent-box',
      'BillingMode': 'PROVISIONED',
      'ProvisionedThroughput': {'ReadCapacityUnits': 5, 'WriteCapacityUnits': 5},
      'AttributeDefinitions': [{'AttributeName': 'pk', 'AttributeType': 'S'}],
      'KeySchema': [{'AttributeName': 'pk', 'KeyType': 'HASH'}],
      'TimeToLiveSpecification': {'AttributeName': 'ttl', 'Enabled': True}}},
    'BoxLogs': {'Type': 'AWS::Logs::LogGroup', 'Properties': {
      'LogGroupName': '/aws/lambda/tinyevent-box', 'RetentionInDays': 14}},
    'BoxRole': {'Type': 'AWS::IAM::Role', 'Properties': {
      'RoleName': 'tinyevent-box-role',
      'AssumeRolePolicyDocument': {'Version': '2012-10-17', 'Statement': [{'Effect': 'Allow', 'Principal': {'Service': 'lambda.amazonaws.com'}, 'Action': 'sts:AssumeRole'}]},
      'Policies': [{'PolicyName': 'box', 'PolicyDocument': {'Version': '2012-10-17', 'Statement': [
        {'Effect': 'Allow', 'Action': ['dynamodb:GetItem', 'dynamodb:PutItem', 'dynamodb:DeleteItem'], 'Resource': {'Fn::GetAtt': ['BoxTable', 'Arn']}},
        {'Effect': 'Allow', 'Action': ['logs:CreateLogStream', 'logs:PutLogEvents'], 'Resource': {'Fn::GetAtt': ['BoxLogs', 'Arn']}}]}}]}},
    'BoxFunction': {'Type': 'AWS::Lambda::Function', 'DependsOn': 'BoxLogs', 'Properties': {
      'FunctionName': 'tinyevent-box',
      'Runtime': 'nodejs22.x', 'Handler': 'index.handler', 'Architectures': ['arm64'],
      'MemorySize': 256, 'Timeout': 5,
      'Role': {'Fn::GetAtt': ['BoxRole', 'Arn']},
      'Environment': {'Variables': {'TABLE_NAME': {'Ref': 'BoxTable'}}},
      'Code': {'ZipFile': code}}},
    'BoxUrl': {'Type': 'AWS::Lambda::Url', 'Properties': {
      'TargetFunctionArn': {'Fn::GetAtt': ['BoxFunction', 'Arn']}, 'AuthType': 'AWS_IAM'}},
    'BoxUrlPermission': {'Type': 'AWS::Lambda::Permission', 'Properties': {
      'FunctionName': {'Ref': 'BoxFunction'}, 'Action': 'lambda:InvokeFunctionUrl',
      'Principal': 'cloudfront.amazonaws.com', 'SourceArn': DIST_ARN, 'FunctionUrlAuthType': 'AWS_IAM'}},
    'BoxInvokePermission': {'Type': 'AWS::Lambda::Permission', 'Properties': {
      'FunctionName': {'Ref': 'BoxFunction'}, 'Action': 'lambda:InvokeFunction',
      'Principal': 'cloudfront.amazonaws.com', 'SourceArn': DIST_ARN}},
    'BoxBudget': {'Type': 'AWS::Budgets::Budget', 'Properties': {
      'Budget': {'BudgetName': 'tinyevent-monthly-1usd', 'BudgetType': 'COST', 'CostTypes': {'IncludeCredit': False, 'IncludeRefund': False}, 'TimeUnit': 'MONTHLY',
                 'BudgetLimit': {'Amount': 10, 'Unit': 'USD'}},
      'NotificationsWithSubscribers': [{
        'Notification': {'NotificationType': 'ACTUAL', 'ComparisonOperator': 'GREATER_THAN', 'Threshold': 100, 'ThresholdType': 'PERCENTAGE'},
        'Subscribers': [{'SubscriptionType': 'EMAIL', 'Address': {'Ref': 'AlertEmail'}}]}]}}
  },
  'Outputs': {'FunctionUrl': {'Value': {'Fn::GetAtt': ['BoxUrl', 'FunctionUrl']}}}
}
(here / 'template.json').write_text(json.dumps(t, ensure_ascii=False, indent=2), encoding='utf-8')
print('template.json', len(json.dumps(t)))
