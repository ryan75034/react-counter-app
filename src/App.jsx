import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const MIN = -100;
const MAX = 100;
const STORAGE_KEY = "counter:value";

export default function App() {
  const [count, setCount] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved !== null ? Number(saved) : 0;
  });
  const [step, setStep] = useState(1);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(count));
  }, [count]);

  const canDec = count - step >= MIN;
  const canInc = count + step <= MAX;
  const canReset = count !== 0;

  // Directional animation: "up" for +, "down" for −
  const [direction, setDirection] = useState("up");

  // Shake on limit
  const [shake, setShake] = useState(false);
  const bump = () => {
    setShake(true);
    setTimeout(() => setShake(false), 250);
  };

  // Timers for long-press (stable across renders)
  const t1 = useRef(null);
  const t2 = useRef(null);

  const stopRepeat = () => {
    if (t1.current) clearTimeout(t1.current);
    if (t2.current) clearInterval(t2.current);
    t1.current = null;
    t2.current = null;
  };

  useEffect(() => {
    // Cleanup if component unmounts
    return stopRepeat;
  }, []);

  // Actions return boolean: true=continued, false=hit limit (stop repeating)
  const increment = () => {
    if (!canInc) {
      bump();
      return false;
    }
    setDirection("up");
    setCount((c) => c + step);
    return true;
  };

  const decrement = () => {
    if (!canDec) {
      bump();
      return false;
    }
    setDirection("down");
    setCount((c) => c - step);
    return true;
  };

  const reset = () => canReset && setCount(0);

  // Start repeat on pointer down; keep repeating until pointer up/leave/cancel or limit reached
  const startRepeat = (fn) => {
    stopRepeat();        // ensure clean slate
    const firstOk = fn(); // immediate action
    if (firstOk === false) return;

    t1.current = setTimeout(() => {
      t2.current = setInterval(() => {
        const ok = fn();
        if (ok === false) stopRepeat(); // stop if we hit a limit
      }, 60);
    }, 300);
  };

  return (
    <motion.div
      style={styles.container}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <motion.h1
        style={styles.title}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.35 }}
      >
        Simple Counter
      </motion.h1>

      {/* Number with directional slide and shake */}
      <motion.div
        style={{ height: 96, display: "grid", placeItems: "center" }}
        animate={shake ? { x: [0, -10, 10, -6, 6, -3, 0] } : { x: 0 }}
        transition={{ duration: 0.25 }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={count}
            style={styles.count}
            initial={{
              y: direction === "up" ? 24 : -24,
              opacity: 0,
              scale: 0.98,
            }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{
              y: direction === "up" ? -24 : 24,
              opacity: 0,
              scale: 0.98,
            }}
            transition={{ type: "spring", stiffness: 500, damping: 28 }}
            aria-live="polite"
            aria-atomic="true"
          >
            {count}
          </motion.p>
        </AnimatePresence>
      </motion.div>

      {/* Step selector */}
      <motion.div
        style={styles.row}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
      >
        <label htmlFor="step">Step:</label>
        <select
          id="step"
          value={step}
          onChange={(e) => setStep(Number(e.target.value))}
          style={styles.select}
        >
          {[1, 2, 5, 10].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </motion.div>

      {/* Buttons with pointer-based long-press (no onClick to avoid double fire) */}
      <div style={styles.buttons}>
        <motion.button
          style={{ ...styles.button, opacity: canDec ? 1 : 0.5 }}
          disabled={!canDec}
          aria-label={`Decrease by ${step}`}
          whileHover={{ scale: canDec ? 1.06 : 1 }}
          whileTap={{ scale: canDec ? 0.94 : 1 }}
          onPointerDown={() => startRepeat(decrement)}
          onPointerUp={stopRepeat}
          onPointerLeave={stopRepeat}
          onPointerCancel={stopRepeat}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          −{step}
        </motion.button>

        <motion.button
          style={{ ...styles.reset, opacity: canReset ? 1 : 0.5 }}
          disabled={!canReset}
          aria-label="Reset to zero"
          whileHover={{ scale: canReset ? 1.06 : 1 }}
          whileTap={{ scale: canReset ? 0.94 : 1 }}
          onPointerDown={() => startRepeat(reset)}
          onPointerUp={stopRepeat}
          onPointerLeave={stopRepeat}
          onPointerCancel={stopRepeat}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          Reset
        </motion.button>

        <motion.button
          style={{ ...styles.button, opacity: canInc ? 1 : 0.5 }}
          disabled={!canInc}
          aria-label={`Increase by ${step}`}
          whileHover={{ scale: canInc ? 1.06 : 1 }}
          whileTap={{ scale: canInc ? 0.94 : 1 }}
          onPointerDown={() => startRepeat(increment)}
          onPointerUp={stopRepeat}
          onPointerLeave={stopRepeat}
          onPointerCancel={stopRepeat}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          +{step}
        </motion.button>
      </div>

      <p style={styles.hint}>
        Range: {MIN}..{MAX} • Hold +/− to auto-repeat
      </p>
    </motion.div>
  );
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    minHeight: "100vh",
    backgroundColor: "#f9f9f9",
    color: "#111",
    gap: "12px",
    padding: "24px",
  },
  title: { fontSize: "2rem", fontWeight: 700, marginBottom: 0 },
  count: { fontSize: "4.5rem", fontWeight: 800, margin: 0 },
  row: { display: "flex", alignItems: "center", gap: "8px", marginTop: "6px" },
  select: { padding: "6px 10px", borderRadius: 8, border: "1px solid #ccc" },
  buttons: { display: "flex", gap: "12px", marginTop: "10px" },
  button: {
    padding: "10px 18px",
    fontSize: "1.1rem",
    backgroundColor: "#111",
    color: "#fff",
    border: "none",
    borderRadius: 10,
    cursor: "pointer",
    touchAction: "manipulation",
  },
  reset: {
    padding: "10px 18px",
    fontSize: "1.1rem",
    backgroundColor: "#666",
    color: "#fff",
    border: "none",
    borderRadius: 10,
    cursor: "pointer",
    touchAction: "manipulation",
  },
  hint: { opacity: 0.7, marginTop: "8px" },
};
