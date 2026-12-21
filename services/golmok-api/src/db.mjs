/* DynamoDB: 가게 하나 = pk SHOP#<가게 코드>
   sk META: 가게 이름 · PIN 해시 · 틀린 횟수 · 잠금 · 토큰 버전
   sk C#<시작 날짜>#<id>: 휴무 한 건 (마지막 날 이틀 뒤 자동 삭제, expireAt) */
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand, QueryCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';

const TABLE = process.env.TABLE_NAME;
export const doc = DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } });
const pkOf = (shop) => 'SHOP#' + shop;

export async function getShop(shop) {
  const res = await doc.send(new GetCommand({ TableName: TABLE, Key: { pk: pkOf(shop), sk: 'META' } }));
  return res.Item || null;
}

export async function putShop(shop, fields) {
  await doc.send(new PutCommand({ TableName: TABLE, Item: { pk: pkOf(shop), sk: 'META', ...fields } }));
}

export async function setLoginState(shop, fails, lockUntil) {
  await doc.send(new UpdateCommand({
    TableName: TABLE, Key: { pk: pkOf(shop), sk: 'META' },
    UpdateExpression: 'SET fails = :f, lockUntil = :l',
    ExpressionAttributeValues: { ':f': fails, ':l': lockUntil }
  }));
}

/* 시작 날짜가 since 이후인 휴무 + 아직 안 끝난 휴무 */
export async function listClosures(shop) {
  const res = await doc.send(new QueryCommand({
    TableName: TABLE,
    KeyConditionExpression: 'pk = :pk AND begins_with(sk, :c)',
    ExpressionAttributeValues: { ':pk': pkOf(shop), ':c': 'C#' }
  }));
  return res.Items || [];
}

export async function putClosure(shop, item) {
  await doc.send(new PutCommand({ TableName: TABLE, Item: { pk: pkOf(shop), sk: `C#${item.from}#${item.id}`, ...item } }));
}

export async function deleteClosure(shop, sk) {
  await doc.send(new DeleteCommand({ TableName: TABLE, Key: { pk: pkOf(shop), sk } }));
}
