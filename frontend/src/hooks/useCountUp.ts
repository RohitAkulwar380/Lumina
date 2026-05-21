import { useState, useEffect } from "react";

export function useCountUp(target: number, active: boolean, prefix = "", suffix = "") {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!active) return;
    let start: number | null = null;
    const dur = 1200;
    
    const step = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 4);
      setVal(Math.round(ease * target));
      if (p < 1) requestAnimationFrame(step);
    };
    
    requestAnimationFrame(step);
  }, [active, target]);

  return prefix + val.toLocaleString() + suffix;
}
