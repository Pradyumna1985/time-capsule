import { useMemo } from "react";

export default function StarfieldBackground() {
  const stars = useMemo(
    () =>
      Array.from({ length: 76 }, (_, index) => ({
        id: index,
        left: Math.random() * 100,
        top: Math.random() * 100,
        delay: Math.random() * 8,
        duration: 3 + Math.random() * 5,
        size: Math.random() > 0.88 ? 3 : 1 + Math.random(),
      })),
    []
  );

  return (
    <div className="starfield" aria-hidden="true">
      {stars.map((star) => (
        <span
          className="star"
          key={star.id}
          style={{
            left: star.left + "%",
            top: star.top + "%",
            width: star.size + "px",
            height: star.size + "px",
            animationDelay: star.delay + "s",
            animationDuration: star.duration + "s",
          }}
        />
      ))}
      <div className="starfield-haze" />
    </div>
  );
}

