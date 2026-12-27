# 소개 영상 소리 만들기: 배경음(쇼츠와 같은 낮은 건반, 직접 합성) + 내레이션(구글 TTS)을 장면 시작에 맞춰 얹는다
# 실행: python3 marketing/intro-video/mix.py <목소리 이름> → out/audio-<목소리>.wav
#   내레이션 파일은 out/voice/<목소리>.wav (Lambda tinyevent-tts의 join 결과, 문장 사이 0.6초)
import numpy as np, wave, sys, os, json

HERE = os.path.dirname(os.path.abspath(__file__))
CFG = json.load(open(os.path.join(HERE, 'timing.json'), encoding='utf-8'))
D = CFG['scenes']                     # 장면 길이(초) — record.mjs의 D와 같아야 한다
voice = sys.argv[1]
secs = CFG['voices'][voice]           # 문장별 길이(초)
SR = 44100
TOTAL = sum(D)
out = np.zeros(int(SR * TOTAL))

def note(freq, start, length=1.6, vol=0.18):
    n = int(SR * length); t = np.arange(n) / SR
    w = np.sin(2 * np.pi * freq * t) + 0.12 * np.sin(2 * np.pi * freq * 2 * t)
    env = np.exp(-t * 2.0) * np.minimum(1, t * 60)
    s = int(SR * start); e = min(len(out), s + n)
    if s < len(out): out[s:e] += (w * env * vol)[: e - s]

C, Dn, E, G, A = 261.63, 293.66, 329.63, 392.00, 440.00
melody = [(E, 0), (G, .5), (A, 1.0), (G, 1.5), (E, 2.0), (Dn, 2.5), (C, 3.0), (Dn, 3.5), (E, 4.0), (G, 4.5), (E, 5.0), (Dn, 5.5),
          (E, 6.0), (G, 6.5), (A, 7.0), (G, 7.5), (Dn, 8.0), (C, 8.5)]
for loop in range(int(TOTAL // 9) + 1):
    for f, s in melody: note(f, loop * 9 + s, vol=0.14)
    for f, s in [(C / 2, 0), (A / 2, 3.0), (G / 2, 6.0)]: note(f, loop * 9 + s, length=3.0, vol=0.09)
k = 24
out = np.convolve(out, np.ones(k) / k, mode='same')
out = out / np.max(np.abs(out)) * 0.16     # 목소리 뒤에 깔리게 작게

rng = np.random.default_rng(7)
def rustle(at):
    s, e = int(SR * at), int(SR * (at + .55)); nz = rng.standard_normal(e - s)
    nz = np.convolve(nz, np.ones(30) / 30, mode='same') - np.convolve(nz, np.ones(300) / 300, mode='same')
    out[s:e] += nz * np.hanning(e - s) * 0.5
def thud(at):
    s = int(SR * at); n = int(SR * .35); t = np.arange(n) / SR
    out[s:s + n] += np.sin(2 * np.pi * (110 - 60 * t) * t) * np.exp(-t * 18) * 0.35 + rng.standard_normal(n) * np.exp(-t * 80) * 0.1
starts = np.concatenate([[0], np.cumsum(D)[:-1]])
rustle(starts[0] + CFG['openAt'])          # 봉투 열 때
thud(starts[3] + CFG['stampAt'])           # 소인 찍을 때

# 내레이션: 이어 붙인 파일을 문장별로 잘라 장면 시작 0.5초 뒤에 놓는다
with wave.open(os.path.join(HERE, 'out', 'voice', voice + '.wav')) as w:
    vsr = w.getframerate(); pcm = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float64) / 32768
pos = 0.0
for i, sec in enumerate(secs):
    seg = pcm[int(round(pos * vsr)): int(round((pos + sec) * vsr))]
    seg = np.interp(np.arange(int(len(seg) * SR / vsr)) * vsr / SR, np.arange(len(seg)), seg)
    s = int(SR * (starts[i] + 0.5))
    assert s + len(seg) <= int(SR * (starts[i] + D[i])) + SR * 0.2, f'{i + 1}번 문장이 장면보다 길어요'
    out[s:s + len(seg)] += seg * 0.9
    pos += sec + 0.6
fade = int(SR * 1.5); out[-fade:] *= np.linspace(1, 0, fade)
out = np.clip(out, -1, 1)
dst = os.path.join(HERE, 'out', f'audio-{voice}.wav')
with wave.open(dst, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
print(dst, round(TOTAL, 2))
