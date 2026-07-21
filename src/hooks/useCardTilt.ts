import { useCallback, useRef, useState } from 'react';

const MAX_TILT = 14;

export function useCardTilt(enabled = true) {
  const ref = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const [isHovered, setIsHovered] = useState(false);

  const applyTilt = useCallback((clientX: number, clientY: number) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * MAX_TILT * 2;
    const rotateX = (0.5 - y) * MAX_TILT * 2;

    ref.current.style.setProperty('--rotate-x', `${rotateX}deg`);
    ref.current.style.setProperty('--rotate-y', `${rotateY}deg`);
    ref.current.style.setProperty('--pointer-x', `${x * 100}%`);
    ref.current.style.setProperty('--pointer-y', `${y * 100}%`);
    ref.current.style.setProperty('--glare-x', `${x * 100}%`);
    ref.current.style.setProperty('--glare-y', `${y * 100}%`);
    ref.current.style.setProperty('--holo-shift', `${x * 100}%`);
  }, []);

  const resetTilt = useCallback(() => {
    if (!ref.current) return;
    ref.current.style.setProperty('--rotate-x', '0deg');
    ref.current.style.setProperty('--rotate-y', '0deg');
    ref.current.style.setProperty('--pointer-x', '50%');
    ref.current.style.setProperty('--pointer-y', '50%');
    ref.current.style.setProperty('--glare-x', '50%');
    ref.current.style.setProperty('--glare-y', '50%');
    ref.current.style.setProperty('--holo-shift', '50%');
  }, []);

  const handlePointerEnter = useCallback(() => {
    if (!enabled) return;
    setIsHovered(true);
  }, [enabled]);

  const handlePointerLeave = useCallback(() => {
    setIsHovered(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    resetTilt();
  }, [resetTilt]);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!enabled) return;
      if (rafRef.current) return;

      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        applyTilt(event.clientX, event.clientY);
      });
    },
    [enabled, applyTilt],
  );

  return {
    ref,
    isHovered,
    handlePointerEnter,
    handlePointerMove,
    handlePointerLeave,
  };
}
