import { useState, useEffect, useRef } from "react";

const ROASTS = [
  "You didn’t forget theory. Theory forgot you.",
  "Your brain has thrown a StackOverflowException.",
  "Greedy algorithm? You’re greedy for marks, lazy for prep.",
  "DAA says hi. You left it on read.",
  "Your active recall is in passive mode.",
  "Even your CPU is disappointed in your cache miss rate (memory).",
];

function getRandomRoast() {
  return ROASTS[Math.floor(Math.random() * ROASTS.length)];
}

function getRandomDamage() {
  return 40 + Math.floor(Math.random() * 60); // 40–99
}

// Decide sound level based on damage %.
function getDamageLevel(damage) {
  if (damage >= 95) return "crit";  // critical hit
  if (damage >= 80) return "high";  // heavy damage
  if (damage >= 60) return "mid";   // medium
  return "low";                     // 40–59
}

export default function App() {
  // ------------------------------
  // localStorage-backed state
  // ------------------------------
  const [rageCount, setRageCount] = useState(() => {
    return Number(localStorage.getItem("rageCount")) || 0;
  });

  const [roast, setRoast] = useState(() => {
    return localStorage.getItem("roast") || "Hit the button and confess your pain.";
  });

  const [damage, setDamage] = useState(() => {
    return Number(localStorage.getItem("damage")) || 0;
  });

  // ------------------------------
  // MULTIPLE SOUND EFFECTS
  // ------------------------------
  const soundBankRef = useRef({
    low: null,
    mid: null,
    high: null,
    crit: null,
  });

  useEffect(() => {
    // preload sounds once
    const low = new Audio("/rage-low.mp3");
    const mid = new Audio("/rage-mid.mp3");
    const high = new Audio("/rage-high.mp3");
    const crit = new Audio("/rage-crit.mp3");

    low.volume = 0.6;
    mid.volume = 0.7;
    high.volume = 0.8;
    crit.volume = 0.9;

    soundBankRef.current = { low, mid, high, crit };
  }, []);

  const playSoundForDamage = (damageValue) => {
    const level = getDamageLevel(damageValue);
    const sound = soundBankRef.current[level];
    if (!sound) return;

    sound.currentTime = 0;
    sound
      .play()
      .catch(() => {
        // autoplay blocked / small error – ignore
      });
  };

  const handleRage = () => {
    const newRoast = getRandomRoast();
    const newDamage = getRandomDamage();

    // play sound based on NEW damage
    playSoundForDamage(newDamage);

    // update state
    setRageCount((c) => c + 1);
    setRoast(newRoast);
    setDamage(newDamage);

    // optional: tiny vibration on supported devices
    if (navigator.vibrate) {
      navigator.vibrate(40);
    }
  };

  // ------------------------------
  // persist to localStorage
  // ------------------------------
  useEffect(() => {
    localStorage.setItem("rageCount", rageCount);
  }, [rageCount]);

  useEffect(() => {
    localStorage.setItem("roast", roast);
  }, [roast]);

  useEffect(() => {
    localStorage.setItem("damage", damage);
  }, [damage]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#050816",
        color: "#f8fafc",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui, sans-serif",
        padding: "1.5rem",
      }}
    >
      <div
        style={{
          maxWidth: "420px",
          width: "100%",
          background: "rgba(15,23,42,0.9)",
          borderRadius: "1.5rem",
          padding: "1.5rem",
          boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
          border: "1px solid rgba(148,163,184,0.4)",
        }}
      >
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem" }}>
          Rage Against DAA ⚔️
        </h1>

        <p style={{ fontSize: "0.9rem", color: "#cbd5f5", marginBottom: "1rem" }}>
          For every time theory fries your brain, press the button.
          Damage decides how loud the universe screams.
        </p>

        <button
          onClick={handleRage}
          style={{
            width: "100%",
            padding: "0.9rem 1rem",
            borderRadius: "999px",
            border: "none",
            fontSize: "1rem",
            fontWeight: 600,
            cursor: "pointer",
            background: "linear-gradient(135deg, #f97316, #ec4899, #6366f1)",
            color: "#0f172a",
            marginBottom: "1.2rem",
            boxShadow: "0 10px 25px rgba(248,113,113,0.4)",
          }}
        >
          I hate theory right now 😤
        </button>

        {/* Roast box */}
        <div
          style={{
            background: "rgba(15,23,42,0.9)",
            borderRadius: "1rem",
            padding: "0.9rem 1rem",
            border: "1px solid rgba(148,163,184,0.5)",
            marginBottom: "1rem",
          }}
        >
          <p style={{ fontSize: "0.95rem", lineHeight: 1.5 }}>{roast}</p>
        </div>

        {/* Damage bar + percent */}
        <div style={{ marginBottom: "0.8rem", fontSize: "0.85rem", color: "#e5e7eb" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>DAA brain damage meter</span>
            <span>{damage}%</span>
          </div>
          <div
            style={{
              height: "10px",
              borderRadius: "999px",
              background: "#020617",
              overflow: "hidden",
              border: "1px solid rgba(51,65,85,0.9)",
              marginTop: "0.2rem",
            }}
          >
            <div
              style={{
                width: `${damage}%`,
                height: "100%",
                background:
                  "linear-gradient(90deg, #22c55e, #facc15, #fb923c, #ef4444)",
                transition: "width 0.25s ease-out",
              }}
            />
          </div>
        </div>

        {/* Stats */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "0.8rem",
            color: "#9ca3af",
          }}
        >
          <span>Rage clicks: {rageCount}</span>
          <span>
            Status:{" "}
            {rageCount === 0
              ? "Suspiciously calm"
              : rageCount < 5
                ? "Mildly cooked"
                : rageCount < 10
                  ? "Well done"
                  : "Charcoal"}
          </span>
        </div>
      </div>
    </div>
  );
}
