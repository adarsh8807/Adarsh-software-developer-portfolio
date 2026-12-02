import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);
  const [isPressed, setIsPressed] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const springX = useSpring(mouseX, { stiffness: 420, damping: 34, mass: 0.4 });
  const springY = useSpring(mouseY, { stiffness: 420, damping: 34, mass: 0.4 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) {
      return;
    }

    setEnabled(true);
    document.documentElement.classList.add('custom-cursor-active');

    const handleMove = (event: MouseEvent) => {
      mouseX.set(event.clientX);
      mouseY.set(event.clientY);
      if (!visible) setVisible(true);

      const target = event.target as HTMLElement | null;
      const cursorTarget = target?.closest<HTMLElement>('[data-cursor]');
      if (cursorTarget) {
        setCursorLabel(cursorTarget.dataset.cursor || null);
      } else if (target?.closest('a, button, [role="button"], input, textarea')) {
        setCursorLabel('');
      } else {
        setCursorLabel(null);
      }
    };

    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);
    const handleDown = () => setIsPressed(true);
    const handleUp = () => setIsPressed(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);

    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [mouseX, mouseY, visible]);

  if (!enabled || !visible) return null;

  const hasText = Boolean(cursorLabel && cursorLabel.length > 0);
  const isInteractive = cursorLabel !== null;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 z-[120] pointer-events-none select-none will-change-transform"
      style={{
        x: springX,
        y: springY,
      }}
    >
      <motion.div
        animate={{
          scale: isPressed ? 0.88 : hasText ? 1 : isInteractive ? 1.7 : 1,
          width: hasText ? 'auto' : 14,
          height: hasText ? 34 : 14,
        }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className={`-translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full transition-colors duration-150 ${
          hasText
            ? 'bg-[#345CFF] text-white px-4 text-[11px] font-medium tracking-wider uppercase whitespace-nowrap shadow-lg'
            : isInteractive
              ? 'border border-[#345CFF] bg-[#345CFF]/20'
              : 'bg-[#111111] dark:bg-[#EAE9E3]'
        }`}
      >
        {hasText ? <span>{cursorLabel}</span> : null}
      </motion.div>
    </motion.div>
  );
}
