import { useEffect, useState } from 'react';

export function useCountdown(deadlineAt, active, onExpire) {
  const [remainingSec, setRemainingSec] = useState(() => {
    if (!deadlineAt) return 0;
    return Math.max(0, Math.ceil((deadlineAt - Date.now()) / 1000));
  });

  useEffect(() => {
    if (!active || !deadlineAt) return;

    const tick = () => {
      const left = Math.max(0, Math.ceil((deadlineAt - Date.now()) / 1000));
      setRemainingSec(left);
      if (left <= 0) {
        onExpire?.();
      }
    };

    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [deadlineAt, active, onExpire]);

  return remainingSec;
}