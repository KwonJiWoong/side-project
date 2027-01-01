// 실시간: 같은 계곡(방)에 있는 사람에게 돌 위치를 그대로 넘겨줘요. 내용은 저장하지 않아요
// 접속 목록만 잠깐 저장해요 (접속 번호와 방 번호, 2시간 뒤 자동 삭제)
import { ApiGatewayManagementApiClient, PostToConnectionCommand } from '@aws-sdk/client-apigatewaymanagementapi';
import { db } from './db.mjs';

const ROOM_SIZE = 6, MAX_BYTES = 12000, MAX_PER_SEC = 4;
const seen = new Map();          // 접속마다 최근 보낸 시각들 (이 실행 환경 안에서만, 대충 막는 용도)
let api;

export const handler = async (event) => {
  const { routeKey, connectionId: me, domainName, stage } = event.requestContext;
  if (routeKey === '$connect') {
    const all = await db.query('CONN', 500);
    const count = new Map();
    for (const c of all) count.set(c.room, (count.get(c.room) || 0) + 1);
    let room = [...count.entries()].filter(([, n]) => n < ROOM_SIZE).sort((a, b) => b[1] - a[1])[0]?.[0];     // 사람이 많은 방부터 채워요
    room ??= Math.random().toString(36).slice(2, 10);
    await db.put({ pk: 'CONN', sk: me, room, expireAt: Math.floor(Date.now() / 1000) + 7500 });
    return { statusCode: 200 };
  }
  if (routeKey === '$disconnect') { await db.del('CONN', me); seen.delete(me); return { statusCode: 200 }; }

  const body = event.body || '';
  if (body.length > MAX_BYTES) return { statusCode: 413 };
  const now = Date.now(), mine = (seen.get(me) || []).filter((t) => now - t < 1000);
  if (mine.length >= MAX_PER_SEC) return { statusCode: 429 };
  mine.push(now); seen.set(me, mine);
  if (seen.size > 5000) seen.clear();

  const all = await db.query('CONN', 500);
  const room = all.find((c) => c.sk === me)?.room;
  if (!room) return { statusCode: 200 };
  api ??= new ApiGatewayManagementApiClient({ endpoint: `https://${domainName}/${stage}` });
  await Promise.all(all.filter((c) => c.room === room && c.sk !== me).map(async (c) => {
    try { await api.send(new PostToConnectionCommand({ ConnectionId: c.sk, Data: body })); }
    catch (e) { if (e.$metadata?.httpStatusCode === 410) await db.del('CONN', c.sk); }      // 이미 나간 사람
  }));
  return { statusCode: 200 };
};
