import { useMemo } from 'react';

/**
 * StarField — Procedural animated star background.
 */
export default function StarField({ count = 100 }) {
  const stars = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: Math.random() * 1.5 + 0.5,
      duration: `${Math.random() * 4 + 3}s`,
      delay: `${Math.random() * 5}s`,
      maxOpacity: Math.random() * 0.4 + 0.1,
    }));
  }, [count]);

  return (
    <div className="stars-bg">
      {stars.map((s) => (
        <div
          key={s.id}
          className="star"
          style={{
            left: s.left,
            top: s.top,
            width: `${s.size}px`,
            height: `${s.size}px`,
            '--duration': s.duration,
            '--max-opacity': s.maxOpacity,
            animationDelay: s.delay,
          }}
        />
      ))}
    </div>
  );
}
