"""예시 가게 사진 만들기 (Gemini API)

준비 (한 번만)
  1. pip install google-genai pillow
  2. AI Studio에서 API 키를 만들고 환경 변수에 넣기 (채팅·파일에 붙여넣지 않기)
     Windows PowerShell:  setx GEMINI_API_KEY "키"   (창을 새로 열어야 적용)

실행 (golmok-page 폴더에서)
  python scripts/gen_images.py            # 없는 사진만 만들기
  python scripts/gen_images.py --only latte   # 파일 이름에 latte가 들어간 것만
  python scripts/gen_images.py --redo     # 있는 사진도 다시 만들기
  python scripts/gen_images.py --dry      # 만들지 않고 목록만 보기

모델을 바꾸려면 환경 변수 GEMINI_IMAGE_MODEL에 모델 이름을 넣기 (AI Studio에서 지금 쓸 수 있는 이름 확인)
"""
import argparse
import io
import json
import os
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent          # golmok-page 폴더
PROMPTS = Path(__file__).with_name("image-prompts.json")
MODEL = os.environ.get("GEMINI_IMAGE_MODEL", "gemini-2.5-flash-image")
WAIT_SEC = 4                                              # 요청 사이 쉬는 시간 (한도 초과 방지)


def build_prompt(style, item):
    # 공통 스타일 + 사진 설명 + 강조할 한 가지
    return (
        f"{style}\n\nShot: {item['prompt']}\n"
        f"Main focus (the one detail to highlight): {item['focus']}\n"
        f"Aspect ratio {item['ratio']}. One single photo, not a collage."
    )


def generate(client, types, prompt, ratio):
    try:
        config = types.GenerateContentConfig(
            response_modalities=["IMAGE"],
            image_config=types.ImageConfig(aspect_ratio=ratio),
        )
    except (AttributeError, TypeError):
        # 오래된 SDK는 비율 설정이 없어서 글로만 요청
        config = types.GenerateContentConfig(response_modalities=["IMAGE"])
    resp = client.models.generate_content(model=MODEL, contents=prompt, config=config)
    for part in resp.candidates[0].content.parts:
        if getattr(part, "inline_data", None) and part.inline_data.data:
            return part.inline_data.data
    raise RuntimeError("응답에 사진이 없어요 (안전 필터에 걸렸을 수 있어요)")


def save_jpg(data, path, width):
    from PIL import Image
    img = Image.open(io.BytesIO(data)).convert("RGB")
    if img.width > width:
        img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, "JPEG", quality=85, progressive=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="파일 이름에 이 글자가 들어간 것만")
    ap.add_argument("--redo", action="store_true", help="있는 사진도 다시 만들기")
    ap.add_argument("--dry", action="store_true", help="목록만 보기")
    args = ap.parse_args()

    data = json.loads(PROMPTS.read_text(encoding="utf-8"))
    jobs = [(shop["style"], it) for shop in data["shops"] for it in shop["items"]]
    if args.only:
        jobs = [j for j in jobs if args.only in j[1]["file"]]
    if not args.redo:
        jobs = [j for j in jobs if not (ROOT / j[1]["file"]).exists()]

    print(f"모델: {MODEL} / 만들 사진: {len(jobs)}장")
    if args.dry or not jobs:
        for _, it in jobs:
            print(" -", it["file"])
        return

    if not os.environ.get("GEMINI_API_KEY"):
        sys.exit("GEMINI_API_KEY 환경 변수가 없어요. 위 '준비' 2번을 먼저 해 주세요.")
    from google import genai
    from google.genai import types
    client = genai.Client()

    failed = []
    for i, (style, it) in enumerate(jobs, 1):
        path = ROOT / it["file"]
        print(f"[{i}/{len(jobs)}] {it['file']} ...", end=" ", flush=True)
        try:
            img = generate(client, types, build_prompt(style, it), it["ratio"])
            save_jpg(img, path, it["width"])
            print("완료")
        except Exception as e:  # 한 장이 실패해도 나머지는 계속
            print(f"실패: {e}")
            failed.append(it["file"])
        time.sleep(WAIT_SEC)

    if failed:
        print("\n실패한 사진 (다시 실행하면 이것만 다시 만들어요):")
        for f in failed:
            print(" -", f)


if __name__ == "__main__":
    main()
