import { useCallback, useEffect, useMemo, useState } from "react";
import { SEVERITIES, evaluateAlerts, loadThresholds, saveThresholds, DEFAULT_THRESHOLDS } from "../utils/alerts";

/**
 * Génère et gère les notifications environnementales LOCALES.
 *
 * Les alertes sont recalculées à chaque nouvelle donnée, mais jamais dupliquées :
 * une même clé (ex. "pm25High") n'apparaît qu'une seule fois et conserve son
 * état de lecture tant que la gravité ne change pas.
 *
 * ⚠️ Ces notifications ne sont PAS persistées côté serveur : elles vivent dans
 * la mémoire de la page et disparaissent au rechargement. L'architecture est
 * prête à être branchée sur des routes backend / PostgreSQL ultérieures.
 */
export default function useAlerts({ weather, air, daily } = {}) {
  const [alerts, setAlerts] = useState([]);
  const [thresholds, setThresholds] = useState(() => loadThresholds());

  const updateThresholds = useCallback(
    (next) => {
      const merged = { ...DEFAULT_THRESHOLDS, ...next };
      setThresholds(merged);
      saveThresholds(merged);
    },
    [],
  );

  const resetAll = useCallback(() => {
    setThresholds({ ...DEFAULT_THRESHOLDS });
    saveThresholds({ ...DEFAULT_THRESHOLDS });
  }, []);

  useEffect(() => {
    const candidates = evaluateAlerts({ weather, air, daily }, thresholds);

    setAlerts((previous) => {
      const existingByKey = new Map(previous.map((a) => [a.key, a]));
      const activeKeys = new Set();

      const next = candidates.map((candidate) => {
        activeKeys.add(candidate.key);
        const existing = existingByKey.get(candidate.key);

        if (!existing) {
          return { ...candidate, read: false, createdAt: new Date().toISOString(), resolvedAt: null };
        }

        // Dédoublonnage : on conserve l'historique de lecture si la gravité n'a pas bougé.
        const severityUnchanged = existing.severity === candidate.severity;
        const keepRead = existing.active && severityUnchanged ? existing.read : false;

        return {
          ...existing,
          ...candidate,
          read: keepRead,
          createdAt: existing.createdAt || new Date().toISOString(),
          resolvedAt: null,
        };
      });

      // On conserve l'historique des alertes devenues inactives (marquées « résolue »).
      for (const previousAlert of previous) {
        if (!activeKeys.has(previousAlert.key) && !next.some((a) => a.key === previousAlert.key)) {
          next.push({
            ...previousAlert,
            active: false,
            read: true,
            resolvedAt: new Date().toISOString(),
          });
        }
      }

      next.sort((a, b) => {
        if (a.active !== b.active) return a.active ? -1 : 1;
        const rankDiff = (SEVERITIES[b.severity]?.rank ?? 0) - (SEVERITIES[a.severity]?.rank ?? 0);
        if (rankDiff !== 0) return rankDiff;
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });

      return next;
    });
  }, [weather, air, daily, thresholds]);

  const markRead = useCallback((key) => {
    setAlerts((prev) => prev.map((a) => (a.key === key ? { ...a, read: true } : a)));
  }, []);

  const markAllRead = useCallback(() => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  }, []);

  const remove = useCallback((key) => {
    setAlerts((prev) => prev.filter((a) => a.key !== key));
  }, []);

  const clearResolved = useCallback(() => {
    setAlerts((prev) => prev.filter((a) => a.active));
  }, []);

  const unreadCount = useMemo(
    () => alerts.filter((a) => a.active && !a.read).length,
    [alerts],
  );

  const activeCount = useMemo(() => alerts.filter((a) => a.active).length, [alerts]);

  return {
    alerts,
    activeCount,
    unreadCount,
    markRead,
    markAllRead,
    remove,
    clearResolved,
    thresholds,
    updateThresholds,
    resetThresholds: resetAll,
  };
}
