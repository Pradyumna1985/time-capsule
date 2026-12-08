import { displayText, formatDate } from "../utils/text";

export default function CapsuleCard({ capsule }) {
  return (
    <article className="capsule-card">
      <div className="card-topline">
        <span className="status-lock" aria-hidden="true">✦</span>
        <span>SEALED FOR THE FUTURE</span>
      </div>
      <div className="card-body">
        <p className="eyebrow">A LETTER THROUGH TIME</p>
        <h2>{displayText(capsule.title)}</h2>
        <p className="locked-copy">
          Its words are tucked away until the right moment. For now, let them wait.
        </p>
        <div className="sealed-details">
          <div>
            <span className="detail-label">FROM</span>
            <span>{displayText(capsule.author)}</span>
          </div>
          <div>
            <span className="detail-label">SEALED</span>
            <span>{formatDate(capsule.sealedAt)}</span>
          </div>
          <div>
            <span className="detail-label">OPENS</span>
            <span>{formatDate(capsule.opensAt)}</span>
          </div>
        </div>
      </div>
      <div className="card-seal" aria-hidden="true">
        <span>2036</span>
      </div>
    </article>
  );
}

