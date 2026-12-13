# 쇼츠에 배경음 + TTS 대사 입히기 (CodeBuild에서 실행)
# 대사 sns/tts/<s>-<n>.mp3 는 자막 시작 시각(<s>.json)에 맞춰 넣고, 앞 대사와 겹치지 않게 민다
import json, subprocess, sys, os
FF = sys.argv[1]
out_dir = sys.argv[2]
os.makedirs(out_dir, exist_ok=True)
def dur(f):
    r = subprocess.run([FF, '-i', f], capture_output=True, text=True).stderr
    h, m, s = r.split('Duration: ')[1].split(',')[0].split(':')
    return int(h) * 3600 + int(m) * 60 + float(s)
for s in ['s1', 's2', 's3']:
    marks = [m for m in json.load(open(f'{s}.json')) if m['text'] not in ('start', 'end')]
    clips, t_prev = [], 0
    for i, m in enumerate(marks):
        f = f'tts/{s}-{i + 1}.mp3'
        st = max(m['t'] + 0.15, t_prev + 0.1)
        d = dur(f)
        clips.append((f, st))
        t_prev = st + d
        print(s, i + 1, round(st, 2), round(d, 2))
    vdur = dur(f'{s}.mp4') + 1.0  # 영상 끝 1초 늘림 (마지막 장면 그대로)
    args = [FF, '-v', 'error', '-y', '-i', f'{s}.mp4', '-i', 'bed.mp3']
    for f, _ in clips:
        args += ['-i', f]
    fl = [f'[1:a]volume=0.17,atrim=0:{vdur:.2f},afade=t=out:st={vdur - 1:.2f}:d=1[bed]']
    for k, (_, st) in enumerate(clips):
        ms = int(st * 1000)
        fl.append(f'[{k + 2}:a]adelay={ms}|{ms},volume=1.25[v{k}]')
    fl.append('[bed]' + ''.join(f'[v{k}]' for k in range(len(clips))) + f'amix=inputs={len(clips) + 1}:normalize=0,alimiter=limit=0.9[a]')
    fl.insert(0, '[0:v]tpad=stop_mode=clone:stop_duration=1[vv]')
    args += ['-filter_complex', ';'.join(fl), '-map', '[vv]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-ac', '2', '-shortest', f'{out_dir}/{s}.mp4']
    subprocess.run(args, check=True)
    print(s, 'ok', t_prev, vdur)
