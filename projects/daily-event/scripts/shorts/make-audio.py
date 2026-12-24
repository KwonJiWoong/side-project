# 쇼츠 v3 배경음 (직접 합성, 저작권 걱정 없음): 낮고 부드러운 건반 멜로디 9초 + 봉투 사락 + 소인 쾅
# (12/13 오르골 음이 높아 귀에 거슬린다는 의견 → 한 옥타브 내리고 배음 · 볼륨 줄임)
# 실행: python3 scripts/shorts/make-audio.py → marketing/shorts/bed-v3.wav (gen-shorts.mjs의 AUDIO로 씀)
import numpy as np, wave, os

SR = 44100
DUR = 9.0
t_all = np.arange(int(SR * DUR)) / SR
out = np.zeros_like(t_all)

def note(freq, start, length=1.6, vol=0.18):
    n = int(SR * length)
    t = np.arange(n) / SR
    # 부드러운 건반: 기음 위주, 배음 조금, 천천히 사라짐
    w = np.sin(2 * np.pi * freq * t) + 0.12 * np.sin(2 * np.pi * freq * 2 * t)
    env = np.exp(-t * 2.0) * np.minimum(1, t * 60)
    s = int(SR * start)
    e = min(len(out), s + n)
    out[s:e] += (w * env * vol)[: e - s]

# C장조 펜타토닉, 4분의 3박 느낌, 한 마디 = 1.5초 → 6마디 = 9초 (처음으로 자연스럽게 이어짐)
C, D, E, G, A = 261.63, 293.66, 329.63, 392.00, 440.00  # 한 옥타브 낮게 (가운데 도)
melody = [(E, 0), (G, .5), (A, 1.0), (G, 1.5), (E, 2.0), (D, 2.5),
          (C, 3.0), (D, 3.5), (E, 4.0), (G, 4.5), (E, 5.0), (D, 5.5),
          (E, 6.0), (G, 6.5), (A, 7.0), (G, 7.5), (D, 8.0), (C*1.0, 8.5)]
for f, s in melody:
    note(f, s, vol=0.14)
for f, s in [(C / 2, 0), (A / 2, 3.0), (G / 2, 6.0)]:  # 낮은 받침음
    note(f, s, length=3.0, vol=0.09)

rng = np.random.default_rng(7)
# 봉투 사락 (0.35~0.9초): 걸러진 잡음
s, e = int(SR * .35), int(SR * .9)
nz = rng.standard_normal(e - s)
nz = np.convolve(nz, np.ones(30) / 30, mode='same') - np.convolve(nz, np.ones(300) / 300, mode='same')
out[s:e] += nz * np.hanning(e - s) * 0.9
# 소인 쾅 (3.72초): 낮은 퉁 + 짧은 탁
s = int(SR * 3.72); n = int(SR * .35); t = np.arange(n) / SR
thud = np.sin(2 * np.pi * (110 - 60 * t) * t) * np.exp(-t * 18) * 0.7
click = rng.standard_normal(n) * np.exp(-t * 80) * 0.25
out[s:s + n] += thud + click

# 끝·처음 0.05초 페이드 (반복 때 튀지 않게), 정규화
fade = int(SR * .05)
out[:fade] *= np.linspace(0, 1, fade); out[-fade:] *= np.linspace(1, 0, fade)
# 높은 소리 걸러 내기 (간단한 저역 통과)
k = 24
out = np.convolve(out, np.ones(k) / k, mode='same')
out = out / np.max(np.abs(out)) * 0.5

dst = os.path.join('marketing', 'shorts', 'bed-v3.wav')
os.makedirs(os.path.dirname(dst), exist_ok=True)
with wave.open(dst, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype('<i2').tobytes())
print(dst)
