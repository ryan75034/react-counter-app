import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div style={{ display: "grid", gap: 12, placeItems: "center", minHeight: "60vh" }}>
      <h1>Counter</h1>
      <div style={{ fontSize: 64, fontWeight: 700 }}>{count}</div>
      <div style={{ display: "flex", gap: 12 }}>
        <button onClick={() => setCount(c => c - 1)}>−1</button>
        <button onClick={() => setCount(0)}>Reset</button>
        <button onClick={() => setCount(c => c + 1)}>+1</button>
      </div>
    </div>
  );
}
