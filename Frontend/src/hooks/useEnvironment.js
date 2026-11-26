import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchAirQuality, fetchCurrent, fetchForecast } from "../api/environmentApi";

export const AUTO_REFRESH_MS = 60_000;

const INITIAL_SLICE = { loading: true, error: null, lastSuccess: null };

function createInitialStatus() {
  return {
    current: { ...INITIAL_SLICE },
    forecast: { ...INITIAL_SLICE },
    air: { ...INITIAL_SLICE },
  };
}

/**
 * Récupère et maintient à jour les données environnementales du backend.
 *
 * - 3 requêtes distinctes lancées EN PARALLÈLE (aucune doublon inutile).
 * - Chaque section possède son propre état de chargement / d'erreur :
 *   la météo peut s'afficher même si la qualité de l'air échoue.
 * - En cas d'échec d'actualisation, les dernières données valides sont conservées.
 * - Actualisation automatique toutes les 60 s, suspendue si l'onglet est masqué.
 */
export default function useEnvironment({ autoRefresh = true, intervalMs = AUTO_REFRESH_MS } = {}) {
  const [current, setCurrent] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [air, setAir] = useState(null);
  const [status, setStatus] = useState(createInitialStatus);
  const [refreshing, setRefreshing] = useState(false);

  const inFlight = useRef(false);
  const isMounted = useRef(true);

  const patchSlice = useCallback((key, patch) => {
    setStatus((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  }, []);

  /** Lance les 3 requêtes et met à jour chaque tronçon indépendamment. */
  const run = useCallback(async () => {
    if (inFlight.current) return false;
    inFlight.current = true;
    if (isMounted.current) setRefreshing(true);

    const jobs = [
      { key: "current", request: fetchCurrent, apply: setCurrent },
      { key: "forecast", request: fetchForecast, apply: setForecast },
      { key: "air", request: fetchAirQuality, apply: setAir },
    ];

    try {
      const results = await Promise.allSettled(jobs.map((job) => job.request()));

      results.forEach((result, index) => {
        const { key, apply } = jobs[index];
        if (!isMounted.current) return;

        if (result.status === "fulfilled") {
          apply(result.value);
          patchSlice(key, {
            loading: false,
            error: null,
            lastSuccess: new Date().toISOString(),
          });
        } else {
          const message =
            result.reason?.message || "Erreur inconnue lors de la récupération des données.";
          patchSlice(key, { loading: false, error: message });
        }
      });
    } finally {
      inFlight.current = false;
      if (isMounted.current) setRefreshing(false);
    }

    return true;
  }, [patchSlice]);

  useEffect(() => {
    isMounted.current = true;
    run();

    let timer = null;
    if (autoRefresh) {
      timer = window.setInterval(() => {
        // Évite les appels inutiles quand la page n'est pas visible.
        if (document.hidden) return;
        run();
      }, intervalMs);

      const onVisibility = () => {
        if (!document.hidden) run();
      };
      document.addEventListener("visibilitychange", onVisibility);
      return () => {
        isMounted.current = false;
        window.clearInterval(timer);
        document.removeEventListener("visibilitychange", onVisibility);
      };
    }

    return () => {
      isMounted.current = false;
    };
  }, [autoRefresh, intervalMs, run]);

  const connection = useMemo(() => {
    const slices = [status.current, status.forecast, status.air];
    const loaded = slices.some((s) => s.lastSuccess);
    const anyError = slices.some((s) => s.error);
    const allErrored = slices.every((s) => s.error && !s.lastSuccess);

    if (allErrored) return "offline";
    if (!loaded) return "checking";
    if (anyError) return "degraded";
    return "online";
  }, [status]);

  const lastSuccessAt = useMemo(() => {
    const stamps = [status.current.lastSuccess, status.forecast.lastSuccess, status.air.lastSuccess]
      .filter(Boolean)
      .map((s) => new Date(s).getTime());
    if (stamps.length === 0) return null;
    return new Date(Math.max(...stamps)).toISOString();
  }, [status]);

  const initialLoading =
    !current && !forecast && !air && Object.values(status).every((s) => s.loading);

  return {
    current,
    forecast,
    air,
    status,
    connection,
    refreshing,
    initialLoading,
    lastSuccessAt,
    refresh: run,
  };
}
