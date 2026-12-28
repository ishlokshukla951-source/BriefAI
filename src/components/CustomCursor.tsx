import { useEffect, useRef, useState } from 'react';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setEnabled(finePointer.matches && !reduced.matches);
    update();
    finePointer.addEventListener('change', update);
    reduced.addEventListener('change', update);
    return () => {
      finePointer.removeEventListener('change', update);
      reduced.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let mouseX = -100, mouseY = -100, currentX = -100, currentY = -100, rafId = 0;
    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);
      const target = e.target as HTMLElement | null;
      setHovered(Boolean(target?.closest('a, button, [role="tab"], input, select, textarea, .card-interactive')));
    };
    const onMouseLeave = () => setVisible(false);
    const animate = () => {
      currentX += (mouseX - currentX) * 0.16;
      currentY += (mouseY - currentY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) scale(${hovered ? 1.55 : 1})`;
      }
      rafId = window.requestAnimationFrame(animate);
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    rafId = window.requestAnimationFrame(animate);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled, hovered]);

  if (!enabled) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="custom-cursor-layer pointer-events-none fixed left-0 top-0 z-[100] h-7 w-7 rounded-full border transition-[opacity,border-color,background-color] duration-150"
      style={{
        opacity: visible ? 1 : 0,
        borderColor: hovered ? 'rgba(184, 244, 90, 0.78)' : 'rgba(128, 87, 255, 0.42)',
        backgroundColor: hovered ? 'rgba(184, 244, 90, 0.08)' : 'transparent',
      }}
    />
  );
}
