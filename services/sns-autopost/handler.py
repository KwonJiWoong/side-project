# 도파민 메뉴판 인스타그램 자동 게시 (AWS Lambda, Python 3.12, 표준 라이브러리만 사용)
# - 매일 밤 EventBridge Scheduler가 {"mode": "post"}로 부름 → 오늘(KST) 날짜의 게시물을 올림
# - {"mode": "check"} → 토큰으로 계정 정보만 읽어 연결을 확인 (아무것도 올리지 않음)
# - {"mode": "dry", "date": "2026-12-14"} → 그날 게시물을 인스타 서버에 준비만 해 보고 게시하지 않음
# - 게시물 목록: s3://BUCKET/sns/queue.json  [{"date": "2026-12-14", "images": ["sns/2026-12-14/1.jpg", ...], "caption": "..."}]
# - 올린 기록: s3://BUCKET/sns/posted/<date>.json (같은 날 두 번 올리지 않음)
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

import boto3

GRAPH = 'https://graph.facebook.com/v23.0'
BUCKET = os.environ['BUCKET']
SITE = os.environ.get('SITE_URL', 'https://phonedownplz.com/')
IG_USER_ID = os.environ['IG_USER_ID']
SECRET_ID = os.environ.get('SECRET_ID', 'phonedownplz/instagram')
KST = timezone(timedelta(hours=9))

s3 = boto3.client('s3')
_token = None


def token():
    global _token
    if _token is None:
        _token = boto3.client('secretsmanager').get_secret_value(SecretId=SECRET_ID)['SecretString'].strip()
    return _token


def graph(method, path, params=None):
    params = dict(params or {})
    params['access_token'] = token()
    data = urllib.parse.urlencode(params).encode()
    url = f'{GRAPH}/{path}'
    if method == 'GET':
        req = urllib.request.Request(f'{url}?{data.decode()}')
    else:
        req = urllib.request.Request(url, data=data, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=30) as res:
            return json.loads(res.read())
    except urllib.error.HTTPError as e:
        # 토큰이 기록에 남지 않게 오류 본문만 돌려줌
        raise RuntimeError(f'Graph API {e.code}: {e.read().decode()[:500]}') from None


def wait_ready(container_id, tries=20):
    for _ in range(tries):
        st = graph('GET', container_id, {'fields': 'status_code'}).get('status_code')
        if st == 'FINISHED':
            return
        if st in ('ERROR', 'EXPIRED'):
            raise RuntimeError(f'미디어 처리 실패: {container_id} {st}')
        time.sleep(3)
    raise RuntimeError(f'미디어 처리 시간 초과: {container_id}')


def s3_json(key, default=None):
    try:
        return json.loads(s3.get_object(Bucket=BUCKET, Key=key)['Body'].read())
    except s3.exceptions.NoSuchKey:
        return default


def post(item, dry=False):
    urls = [SITE + k for k in item['images']]
    if len(urls) == 1:
        cid = graph('POST', f'{IG_USER_ID}/media', {'image_url': urls[0], 'caption': item['caption']})['id']
    else:
        children = []
        for u in urls[:10]:
            c = graph('POST', f'{IG_USER_ID}/media', {'image_url': u, 'is_carousel_item': 'true'})['id']
            children.append(c)
        for c in children:
            wait_ready(c)
        cid = graph('POST', f'{IG_USER_ID}/media', {
            'media_type': 'CAROUSEL', 'children': ','.join(children), 'caption': item['caption']})['id']
    wait_ready(cid)
    if dry:
        return f'dry-run container {cid} (게시 안 함)'
    return graph('POST', f'{IG_USER_ID}/media_publish', {'creation_id': cid})['id']


def lambda_handler(event, context):
    mode = (event or {}).get('mode', 'post')
    if mode == 'check':
        me = graph('GET', IG_USER_ID, {'fields': 'username,media_count'})
        limit = graph('GET', f'{IG_USER_ID}/content_publishing_limit', {'fields': 'quota_usage,config'})
        return {'ok': True, 'username': me.get('username'), 'media_count': me.get('media_count'), 'limit': limit.get('data')}

    day = (event or {}).get('date') or datetime.now(KST).strftime('%Y-%m-%d')
    dry = mode == 'dry'  # 이미지·본문 검사만 하고 게시하지 않음
    done_key = f'sns/posted/{day}.json'
    if not dry and s3_json(done_key):
        return {'ok': True, 'skipped': 'already posted', 'date': day}
    queue = s3_json('sns/queue.json', []) or []
    item = next((q for q in queue if q['date'] == day), None)
    if not item:
        return {'ok': True, 'skipped': 'nothing queued', 'date': day}
    media_id = post(item, dry)
    if dry:
        return {'ok': True, 'date': day, 'dry_run': media_id}
    s3.put_object(Bucket=BUCKET, Key=done_key, ContentType='application/json',
                  Body=json.dumps({'date': day, 'media_id': media_id, 'at': datetime.now(KST).isoformat()}))
    return {'ok': True, 'date': day, 'media_id': media_id}
