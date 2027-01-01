// DynamoDB를 lib.mjs의 저장소 모양(put/get/del/query)으로 감싸요
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand, DeleteCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';

const doc = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TableName = process.env.TABLE_NAME;

export const db = {
  put: (Item) => doc.send(new PutCommand({ TableName, Item })),
  get: async (pk, sk) => (await doc.send(new GetCommand({ TableName, Key: { pk, sk } }))).Item ?? null,
  del: (pk, sk) => doc.send(new DeleteCommand({ TableName, Key: { pk, sk } })),
  count: async (pk) => (await doc.send(new QueryCommand({ TableName, KeyConditionExpression: 'pk = :p', ExpressionAttributeValues: { ':p': pk }, Select: 'COUNT' }))).Count ?? 0,
  // 그 날짜 탑들의 높이만 모두 읽어요 (돌 모양은 안 읽어서 가벼워요)
  cms: async (pk) => {
    const out = []; let ExclusiveStartKey;
    do {
      const r = await doc.send(new QueryCommand({ TableName, KeyConditionExpression: 'pk = :p', ExpressionAttributeValues: { ':p': pk }, ProjectionExpression: 'cm', ExclusiveStartKey }));
      for (const it of r.Items ?? []) out.push(Number(it.cm) || 0);
      ExclusiveStartKey = r.LastEvaluatedKey;
    } while (ExclusiveStartKey && out.length < 5000);
    return out;
  },
  query: async (pk, Limit) => (await doc.send(new QueryCommand({ TableName, KeyConditionExpression: 'pk = :p', ExpressionAttributeValues: { ':p': pk }, Limit }))).Items ?? [],
};
