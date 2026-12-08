import { useState } from "react";

const STARTERS = [
  "Dear future me, I hope you still remember…",
  "Dear future world, I wonder if by now…",
  "If you are reading this, then…",
];

export default function SealForm({ onSeal }) {
  const [fields, setFields] = useState({
    title: "",
    author: "",
    message: "",
    favouriteSong: "",
    worriedAbout: "",
    hopingFor: "",
    prediction2036: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(name, value) {
    setFields((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSeal({
        title: fields.title,
        author: fields.author,
        message: fields.message,
        snapshot: {
          favouriteSong: fields.favouriteSong,
          worriedAbout: fields.worriedAbout,
          hopingFor: fields.hopingFor,
          prediction2036: fields.prediction2036,
        },
      });
    } catch (submitError) {
      setError(submitError.message || "We couldn't seal it just yet. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="seal-form" onSubmit={submit}>
      <div className="form-heading">
        <p className="eyebrow">YOUR WORDS, SAVED FOR LATER</p>
        <h2>Leave something for 2036</h2>
        <p>One message will live here. Choose your words, then let time do the rest.</p>
      </div>

      <label className="field-label" htmlFor="title">A title for your letter</label>
      <input
        id="title"
        name="title"
        maxLength="80"
        required
        placeholder="A little note from 2026"
        value={fields.title}
        onChange={(event) => update("title", event.target.value)}
      />

      <label className="field-label" htmlFor="author">Your name</label>
      <input
        id="author"
        name="author"
        maxLength="60"
        required
        placeholder="How should future-you remember you?"
        value={fields.author}
        onChange={(event) => update("author", event.target.value)}
      />

      <label className="field-label" htmlFor="message">Your message</label>
      <textarea
        id="message"
        name="message"
        maxLength="2000"
        minLength="1"
        required
        rows="7"
        placeholder="Dear future me / future world…"
        value={fields.message}
        onChange={(event) => update("message", event.target.value)}
      />
      <div className="textarea-footer">
        <div className="starter-list" aria-label="Suggested message starters">
          {STARTERS.map((starter) => (
            <button
              type="button"
              key={starter}
              onClick={() => {
                const next = fields.message ? fields.message + "\n\n" + starter : starter;
                update("message", Array.from(next).slice(0, 2000).join(""));
              }}
            >
              {starter}
            </button>
          ))}
        </div>
        <span className="character-count">{Array.from(fields.message).length}/2000</span>
      </div>

      <details className="snapshot-fields">
        <summary>
          <span>✦</span> Add a tiny snapshot of today <small>optional</small>
        </summary>
        <p className="snapshot-intro">Little details that might make future-you smile.</p>
        <label className="field-label" htmlFor="favouriteSong">Your favourite song right now</label>
        <input id="favouriteSong" maxLength="120" value={fields.favouriteSong} onChange={(event) => update("favouriteSong", event.target.value)} placeholder="The one you keep playing" />
        <label className="field-label" htmlFor="worriedAbout">One thing you're worried about</label>
        <input id="worriedAbout" maxLength="120" value={fields.worriedAbout} onChange={(event) => update("worriedAbout", event.target.value)} placeholder="It's okay if it feels small or big" />
        <label className="field-label" htmlFor="hopingFor">One thing you're hoping for</label>
        <input id="hopingFor" maxLength="120" value={fields.hopingFor} onChange={(event) => update("hopingFor", event.target.value)} placeholder="A wish for the years ahead" />
        <label className="field-label" htmlFor="prediction2036">A prediction for 2036</label>
        <input id="prediction2036" maxLength="250" value={fields.prediction2036} onChange={(event) => update("prediction2036", event.target.value)} placeholder="What will the world be like?" />
      </details>

      <div className="form-promise">
        <span className="promise-icon" aria-hidden="true">⌑</span>
        <p>Once sealed, your message cannot be edited or removed. It stays hidden until 1 January 2036.</p>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="seal-button" type="submit" disabled={busy}>
        <span aria-hidden="true">{busy ? "◌" : "✧"}</span>
        {busy ? "Sealing your message…" : "Seal the capsule"}
      </button>
    </form>
  );
}

