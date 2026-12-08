import { useEffect } from "react";

export default function SealMoment({ onDone }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 3400);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="seal-moment" role="status" aria-live="polite">
      <div className="seal-moment-glow" />
      <div className="wax-lock"><span>✦</span></div>
      <p className="eyebrow">THE MOMENT IT BECAME FOREVER</p>
      <h2>Sealed. See you in 2036.</h2>
      <p>Your words are safe now. Time will bring them back.</p>
    </div>
  );
}

