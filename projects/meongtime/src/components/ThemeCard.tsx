'use client';
// ===== 풍경 카드: 멈춘 미리보기, 마우스를 올리거나 포커스하면 움직임 =====
import { useEffect, useRef } from 'react';
import { createScene, prefersReducedMotion, type Scene } from '@/lib/scenes';
import type { SceneName } from '@/lib/site';
import { CheckIcon } from './Icons';

type Props = { name: SceneName; label: string; desc: string; selected: boolean; onSelect: () => void };

export default function ThemeCard({ name, label, desc, selected, onSelect }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const rafRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const scene = createScene(canvas, name);
    sceneRef.current = scene;
    scene.warm(3);
    scene.draw();
    const ro = new ResizeObserver(() => {
      scene.resize();
      scene.warm(3);
      scene.draw();
    });
    ro.observe(canvas);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(rafRef.current);
    };
  }, [name]);

  function play() {
    if (rafRef.current || prefersReducedMotion() || !sceneRef.current) return;
    const scene = sceneRef.current;
    let last = performance.now();
    const loop = (now: number) => {
      scene.update((now - last) / 1000);
      last = now;
      scene.draw();
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  }

  function pause() {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
  }

  return (
    <button
      type="button"
      className="theme-card"
      aria-pressed={selected}
      onClick={onSelect}
      onPointerEnter={play}
      onPointerLeave={pause}
      onFocus={play}
      onBlur={pause}
    >
      <canvas className="theme-card__preview" ref={canvasRef} aria-hidden="true" />
      <span className="theme-card__body">
        <span className="theme-card__name">
          {label}
          <CheckIcon className="theme-card__check icon" />
        </span>
        <span className="theme-card__desc">{desc}</span>
      </span>
    </button>
  );
}
