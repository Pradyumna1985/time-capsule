import { useEffect, useState } from "react";
import { displayText, formatDate } from "../utils/text";

function Confetti() {
  return (
    <div className="confetti-layer" aria-hidden="true">
      {Array.from({ length: 56 }, (_, index) => (
        <i
          key={index}
          style={{
            left: (index * 37) % 100 + "%",
            animationDelay: (index % 13) * -0.23 + "s",
            animationDuration: 3.2 + (index % 7) * 0.32 + "s",
            backgroundColor: ["#f1ca79", "#fbf1d4", "#d78a66", "#b9c8d8"][index % 4],
          }}
        />
      ))}
    </div>
  );
}

export default function RevealView({ capsule }) {
  const fullMessage = displayText(capsule.message || "");
  const [visibleLength, setVisibleLength] = useState(0);
  const batchSize = Math.max(1, Math.ceil(fullMessage.length / 170));

  useEffect(() => {
    setVisibleLength(0);
    const timer = window.setInterval(() => {
      setVisibleLength((current) => Math.min(fullMessage.length, current + batchSize));
    }, 24);
    return () => window.clearInterval(timer);
  }, [batchSize, fullMessage.length]);

  const snapshot = capsule.snapshot || {};
  const snapshotItems = [
    ["The song on repeat", snapshot.favouriteSong],
    ["On my mind", snapshot.worriedAbout],
    ["What I hope for", snapshot.hopingFor],
    ["A guess about 2036", snapshot.prediction2036],
  ].filter((item) => Boolean(item[1]));

  return (
    <section className="reveal-view">
      <Confetti />
      <div className="opened-ribbon"><span>✦</span> THE CAPSULE IS OPEN <span>✦</span></div>
      <article className="capsule-card opened-card">
        <div className="card-topline">
          <span className="status-lock" aria-hidden="true">✦</span>
          <span>SEALED {formatDate(capsule.sealedAt)} · OPENED {formatDate(capsule.opensAt)}</span>
        </div>
        <div className="card-body">
          <p className="eyebrow">A LETTER THROUGH TIME</p>
          <h2>{displayText(capsule.title)}</h2>
          <p className="message-author">From {displayText(capsule.author)}</p>
          <div className="revealed-message" aria-live="polite">
            {fullMessage.slice(0, visibleLength)}
            {visibleLength < fullMessage.length && <span className="type-cursor" aria-hidden="true" />}
          </div>
          {snapshotItems.length > 0 && (
            <div className="snapshot-reveal">
              <p className="eyebrow">A LITTLE SNAPSHOT OF THEN</p>
              <div className="snapshot-grid">
                {snapshotItems.map(([label, value]) => (
                  <div key={label}>
                    <span className="detail-label">{label}</span>
                    <p>{displayText(value)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="card-seal opened-seal" aria-hidden="true"><span>2036</span></div>
      </article>
    </section>
  );
}

