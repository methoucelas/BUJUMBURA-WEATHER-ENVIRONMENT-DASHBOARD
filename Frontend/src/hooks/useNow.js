import { useEffect, useState } from "react";

/**
 * Horloge locale réactualisée périodiquement (par défaut toutes les secondes).
 * @param {number} intervalMs
 * @returns {Date}
 */
export default function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  return now;
}
