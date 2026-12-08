import { useEffect, useRef, useState } from "react";

function splitTime(milliseconds) {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  const totalDays = Math.floor(seconds / 86400);
  return {
    years: Math.floor(totalDays / 365),
    days: totalDays % 365,
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
    totalDays,
  };
}

function pad(value) {
  return String(value).padStart(2, "0");
}

export default function Countdown({ opensAt, serverTime, receivedAt, onZero }) {
  const [remaining, setRemaining] = useState(0);
  const calledFor = useRef("");
  const anchor = useRef({ serverTime, receivedAt: receivedAt || performance.now() });

  useEffect(() => {
    anchor.current = { serverTime, receivedAt: receivedAt || performance.now() };
    calledFor.current = "";

    const update = () => {
      const target = new Date(opensAt).getTime();
      const baseRemaining = target - new Date(anchor.current.serverTime).getTime();
      const elapsed = performance.now() - anchor.current.receivedAt;
      const next = Math.max(0, baseRemaining - elapsed);
      setRemaining(next);

      if (next <= 0) {
        const key = opensAt + "|" + serverTime;
        if (calledFor.current !== key) {
          calledFor.current = key;
          onZero();
        }
      }
    };

    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [opensAt, serverTime, receivedAt, onZero]);

  const time = splitTime(remaining);
  const openingLabel = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
    timeZoneName: "short",
  }).format(new Date(opensAt));
  const friendly =
    time.totalDays >= 365
      ? "Opens in " + time.years + (time.years === 1 ? " year" : " years")
      : time.totalDays > 1
        ? "Opens in " + time.totalDays + " days"
        : "Almost time";

  return (
    <section className="countdown-panel" aria-label="Time until the capsule opens">
      <p className="eyebrow">THE WAIT IS PART OF THE MAGIC</p>
      <p className="friendly-countdown">{friendly}</p>
      <div className="countdown-grid" aria-live="off">
        {[
          ["Years", time.years],
          ["Days", time.days],
          ["Hours", time.hours],
          ["Minutes", time.minutes],
          ["Seconds", time.seconds],
        ].map(([label, value]) => (
          <div className="time-unit" key={label}>
            <span className="time-value">{label === "Years" || label === "Days" ? value : pad(value)}</span>
            <span className="time-label">{label}</span>
          </div>
        ))}
      </div>
      <p className="countdown-caption">Until {openingLabel}</p>
    </section>
  );
}

