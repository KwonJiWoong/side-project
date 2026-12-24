// 소소 우체국 사서함 API: 잠긴 기록(blob)만 보관. 열쇠·내용은 받지 않음
const { DynamoDBClient, GetItemCommand, PutItemCommand } = require('@aws-sdk/client-dynamodb');
const { createHash } = require('node:crypto');
const db = new DynamoDBClient({});
const T = process.env.TABLE_NAME;
const MAX = 90000;
const TTL = 400 * 86400;
const hits = new Map();
const res = (code, body) => ({ statusCode: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(body) });
const get = async (pk) => {
  const r = await db.send(new GetItemCommand({ TableName: T, Key: { pk: { S: pk } }, ConsistentRead: true }));
  if (!r.Item) return null;
  return r.Item.cleared ? { cleared: true } : { blob: r.Item.blob.S, version: Number(r.Item.version.N) };
};
exports.handler = async (event) => {
  if (event.requestContext?.http?.method !== 'POST') return res(405, { error: 'method' });
  let b;
  try {
    b = JSON.parse(event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString() : event.body || '');
  } catch {
    return res(400, { error: 'json' });
  }
  if (!/^[0-9a-f]{64}$/.test(b?.id || '')) return res(400, { error: 'id' });
  // 같은 사서함 1분 30회 (컨테이너 안에서만, 큰 제한은 WAF)
  const now = Date.now();
  const h = (hits.get(b.id) || []).filter((t) => now - t < 60000);
  if (h.length >= 30) return res(429, { error: 'slow' });
  h.push(now);
  hits.set(b.id, h);
  if (hits.size > 5000) hits.clear();
  const pk = createHash('sha256').update(b.id).digest('hex');
  try {
    if (b.op === 'get') {
      const it = await get(pk);
      return res(200, it || { empty: true });
    }
    if (b.op === 'put') {
      const v = Number.isInteger(b.version) ? b.version : -1;
      if (typeof b.blob !== 'string' || !b.blob || b.blob.length > MAX || !/^[A-Za-z0-9+/=]+$/.test(b.blob) || v < 0) return res(400, { error: 'blob' });
      try {
        await db.send(new PutItemCommand({
          TableName: T,
          Item: { pk: { S: pk }, blob: { S: b.blob }, version: { N: String(v + 1) }, ttl: { N: String(Math.floor(now / 1000) + TTL) } },
          ConditionExpression: v === 0 ? 'attribute_not_exists(pk)' : 'version = :v AND attribute_not_exists(cleared)',
          ExpressionAttributeValues: v === 0 ? undefined : { ':v': { N: String(v) } }
        }));
        return res(200, { version: v + 1 });
      } catch (e) {
        if (e.name === 'ConditionalCheckFailedException') return res(409, (await get(pk)) || { empty: true });
        throw e;
      }
    }
    if (b.op === 'delete') {
      // 내용은 지우고 '지움' 표시만 남겨서, 같은 사서함을 쓰는 다른 기기도 지우게 함
      await db.send(new PutItemCommand({ TableName: T, Item: { pk: { S: pk }, cleared: { BOOL: true }, version: { N: '0' }, ttl: { N: String(Math.floor(now / 1000) + TTL) } } }));
      return res(200, { ok: true });
    }
    return res(400, { error: 'op' });
  } catch (e) {
    console.error('box error', e.name);
    return res(500, { error: 'server' });
  }
};
