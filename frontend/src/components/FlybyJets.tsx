import { useEffect, useRef, useState, type CSSProperties } from 'react';

type Flyby = {
  id: number;
  top: number;
  size: number;
  duration: number;
  direction: 'ltr' | 'rtl';
  scale: number;
  opacity: number;
  blur: number;
};

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);

const FlybyJets = () => {
  const [flybys, setFlybys] = useState<Flyby[]>([]);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) return;

    let isMounted = true;

    const scheduleNext = () => {
      const delay = Math.round(randomBetween(12000, 30000));
      const timeoutId = window.setTimeout(() => {
        if (!isMounted) return;

        const id = nextId.current++;
        const direction = Math.random() > 0.5 ? 'ltr' : 'rtl';
        const duration = randomBetween(6, 10);
        const top = randomBetween(8, 38);
        const size = randomBetween(90, 150);
        const scale = randomBetween(0.8, 1.05);
        const opacity = randomBetween(0.45, 0.7);
        const blur = randomBetween(0, 1.5);

        setFlybys((prev) => [
          ...prev,
          { id, direction, duration, top, size, scale, opacity, blur }
        ]);

        const cleanupId = window.setTimeout(() => {
          setFlybys((prev) => prev.filter((flyby) => flyby.id !== id));
        }, (duration + 0.5) * 1000);

        timers.current.push(cleanupId);
        scheduleNext();
      }, delay);

      timers.current.push(timeoutId);
    };

    scheduleNext();

    return () => {
      isMounted = false;
      timers.current.forEach((timerId) => window.clearTimeout(timerId));
      timers.current = [];
    };
  }, []);

  return (
    <div className="flyby-jet-layer" aria-hidden="true">
      {flybys.map((flyby) => {
        const style = {
          top: `${flyby.top}%`,
          width: `${flyby.size}px`,
          opacity: flyby.opacity,
          filter: `blur(${flyby.blur}px) drop-shadow(0 8px 18px rgba(15, 30, 60, 0.4))`,
          ['--flyby-duration' as any]: `${flyby.duration}s`,
          ['--flyby-scale' as any]: flyby.scale.toString(),
        } as CSSProperties;

        return (
          <div
            key={flyby.id}
            className={`flyby-jet flyby-jet--${flyby.direction}`}
            style={style}
          >
            <svg viewBox="0 0 240 80" role="presentation" aria-hidden="true">
              <path d="M15 42 L100 40 L135 20 L150 20 L140 38 L205 40 L232 28 L238 34 L216 48 L238 58 L232 64 L205 52 L140 54 L150 72 L135 72 L100 52 L15 50 Z" />
              <path d="M74 36 L92 16 L108 16 L96 38 Z" opacity="0.8" />
            </svg>
          </div>
        );
      })}
    </div>
  );
};

export default FlybyJets;
