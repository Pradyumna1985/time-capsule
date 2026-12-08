import { useState } from "react";

const SHARE_TEXT = "A message sealed on 8 Dec 2026. It opens on 1 Jan 2036.";

export default function ShareButton() {
  const [status, setStatus] = useState("idle");

  async function handleShare() {
    const text = window.location.href + "\n" + SHARE_TEXT;
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
    window.setTimeout(() => setStatus("idle"), 2400);
  }

  return (
    <button className="share-button" type="button" onClick={handleShare}>
      <span aria-hidden="true">↗</span>
      {status === "copied" ? "Link and note copied" : status === "error" ? "Could not copy" : "Share this capsule"}
    </button>
  );
}

