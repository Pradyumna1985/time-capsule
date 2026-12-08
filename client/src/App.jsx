import { useCallback, useEffect, useState } from "react";
import { getCapsule, sealCapsule } from "./api";
import CapsuleCard from "./components/CapsuleCard";
import Countdown from "./components/Countdown";
import RevealView from "./components/RevealView";
import SealForm from "./components/SealForm";
import SealMoment from "./components/SealMoment";
import ShareButton from "./components/ShareButton";
import StarfieldBackground from "./components/StarfieldBackground";

export default function App() {
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [justSealed, setJustSealed] = useState(false);

  const syncCapsule = useCallback(async () => {
    const data = await getCapsule();
    setPayload({ ...data, receivedAt: performance.now() });
    setError("");
    return data;
  }, []);

  useEffect(() => {
    syncCapsule()
      .catch((loadError) => setError(loadError.message || "We couldn't reach the capsule right now."))
      .finally(() => setLoading(false));
  }, [syncCapsule]);

  const handleSeal = useCallback(async (formData) => {
    try {
      const data = await sealCapsule(formData);
      setPayload({ ...data, receivedAt: performance.now() });
      setJustSealed(true);
      setError("");
    } catch (submissionError) {
      if (submissionError.status === 409) {
        await syncCapsule();
        return;
      }
      throw submissionError;
    }
  }, [syncCapsule]);

  const checkOpen = useCallback(async () => {
    try {
      await syncCapsule();
    } catch (loadError) {
      setError(loadError.message || "We couldn't check the capsule yet. Retrying soon.");
      window.setTimeout(() => syncCapsule().catch(() => {}), 3000);
    }
  }, [syncCapsule]);

  const capsule = payload && payload.capsule;
  const isOpen = Boolean(capsule && capsule.isOpen);

  return (
    <div className="app-shell">
      <StarfieldBackground />
      <header className="site-header">
        <a className="brand" href="/" aria-label="Time Capsule home">
          <span className="brand-mark">✦</span>
          <span>TIME CAPSULE</span>
        </a>
        <span className="header-date">8 DEC 2026 <i>→</i> 2036</span>
      </header>

      <main>
        <section className="intro">
          <div className="orbit-mark" aria-hidden="true"><span>✦</span></div>
          <p className="eyebrow">A SMALL TIME CAPSULE FOR A BIG WORLD</p>
          <h1>Some words are<br /><em>worth waiting for.</em></h1>
          <p className="intro-copy">
            One message, sent forward in time. Sealed today. Opened together in 2036.
          </p>
        </section>

        {loading ? (
          <section className="loading-state" aria-live="polite">
            <div className="loading-orbit" />
            <p>Finding the capsule…</p>
          </section>
        ) : !capsule ? (
          <section className="empty-state">
            {error && (
              <div className="load-error" role="alert">
                <p>{error}</p>
                <button type="button" onClick={() => {
                  setLoading(true);
                  syncCapsule().catch((loadError) => setError(loadError.message)).finally(() => setLoading(false));
                }}>Try again</button>
              </div>
            )}
            {!error && (
              <>
                <div className="empty-note">
                  <span aria-hidden="true">⌑</span>
                  <p>The capsule is still waiting for its first message.</p>
                  <small>It can only be sealed once.</small>
                </div>
                <SealForm onSeal={handleSeal} />
              </>
            )}
          </section>
        ) : isOpen ? (
          <div className="opened-state">
            <RevealView capsule={capsule} />
            <p className="opened-note">A message from the past, arriving right on time.</p>
            <ShareButton />
          </div>
        ) : (
          <section className="sealed-state">
            <CapsuleCard capsule={capsule} />
            <Countdown
              opensAt={capsule.opensAt}
              serverTime={payload.serverTime}
              receivedAt={payload.receivedAt}
              onZero={checkOpen}
            />
            {error && <p className="soft-error" role="status">{error}</p>}
            <ShareButton />
          </section>
        )}
      </main>

      <footer className="site-footer">
        <span>SEALED WITH CARE, HELD BY TIME</span>
        <span>✦</span>
        <span>UNTIL WE MEET AGAIN</span>
      </footer>

      {justSealed && <SealMoment onDone={() => setJustSealed(false)} />}
    </div>
  );
}

