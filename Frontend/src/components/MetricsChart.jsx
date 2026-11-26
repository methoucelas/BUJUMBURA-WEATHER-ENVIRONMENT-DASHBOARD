import { useMemo, useState } from "react";
import LineChart from "./LineChart";
import { LoadingState, ErrorState, EmptyState } from "./StateBlock";
import { formatDateTime, formatDayNumber, formatHourTick, formatTime, formatDate } from "../utils/dateUtils";

/** Construit une clé locale comparable aux timestamps Open-Meteo ("2026-11-26T08:45"). */
function localKey(date) {
  const p = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}T${p(date.getHours())}:${p(date.getMinutes())}`;
}

/** Index de la première mesure située à partir de maintenant. */
function currentIndex(times, now) {
  if (!Array.isArray(times) || times.length === 0) return 0;
  const key = localKey(now);
  const index = times.findIndex((t) => typeof t === "string" && t >= key);
  return index === -1 ? 0 : index;
}

/**
 * Panneau graphique générique : sélecteur de métrique + courbe SVG.
 *
 * @param {object} props
 * @param {object} props.series objet `hourly` renvoyé par le backend ({ time: [...], champ: [...] })
 * @param {Array<object>} props.metrics métriques proposées (id = nom de la propriété reçue)
 * @param {string} props.title titre de la carte
 * @param {string} props.subtitle contexte affiché sous le titre
 * @param {number|null} props.rangeHours fenêtre horaire, null = toute la série
 * @param {{loading:boolean,error:string|null}} props.status
 */
export default function MetricsChart({
  series,
  metrics,
  title,
  subtitle,
  rangeHours = 24,
  status,
  onRetry,
  now = new Date(),
}) {
  const [metricId, setMetricId] = useState(() => metrics[0]?.id);

  const times = Array.isArray(series?.time) ? series.time : [];
  const metric = metrics.find((m) => m.id === metricId) ?? metrics[0];

  const points = useMemo(() => {
    if (!series || !metric || times.length === 0) return [];
    const values = series[metric.id];
    if (!Array.isArray(values)) return [];

    const start = currentIndex(times, now);
    const end = rangeHours === null ? times.length : Math.min(times.length, start + rangeHours);

    const slice = [];
    for (let i = start; i < end; i++) {
      slice.push({ iso: times[i], value: Number.isFinite(values[i]) ? values[i] : null });
    }
    return slice;
  }, [series, metric, times, rangeHours, now]);

  if (status?.loading && !series) {
    return (
      <section className="card card--chart" aria-label={title}>
        <h3 className="card__title">{title}</h3>
        <LoadingState label="Chargement du graphique…" />
      </section>
    );
  }

  if (!series) {
    return (
      <section className="card card--chart" aria-label={title}>
        <h3 className="card__title">{title}</h3>
        <ErrorState message={status?.error} onRetry={onRetry} />
      </section>
    );
  }

  if (points.length === 0) {
    return (
      <section className="card card--chart" aria-label={title}>
        <h3 className="card__title">{title}</h3>
        <EmptyState title="Indisponible" message="Série horaire absente de la réponse du backend." />
      </section>
    );
  }

  const multiDay = rangeHours === null || rangeHours > 48;

  return (
    <section className="card card--chart" aria-label={title}>
      <div className="chart__head">
        <div>
          <h3 className="card__title">{title}</h3>
          {subtitle && <p className="card__sub chart__sub">{subtitle}</p>}
        </div>
        <div className="tabs" role="tablist" aria-label={`Métriques — ${title}`}>
          {metrics.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={m.id === metric.id}
              className={`tab ${m.id === metric.id ? "tab--active" : ""}`}
              onClick={() => setMetricId(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <LineChart
        key={`${metric.id}-${rangeHours}-${points.length}`}
        data={points}
        unit={metric.unit}
        color={metric.color}
        height={244}
        fixedMin={metric.fixedMin}
        fixedMax={metric.fixedMax}
        ariaLabel={`${title} — ${metric.label}`}
        formatValue={(v) => Number(v.toFixed(metric.digits ?? 1))}
        formatTick={(iso) => (multiDay ? formatDayNumber(iso) : formatHourTick(iso))}
        formatTooltip={(iso) =>
          multiDay ? `${formatDate(iso)} à ${formatTime(iso)}` : formatDateTime(iso)
        }
        emptyLabel="Indisponible"
      />

      <p className="chart__foot">
        Fenêtre : {rangeHours === null ? "toute la série disponible" : `${rangeHours} h à partir de maintenant`} ·
        dernière valeur :{" "}
        {(() => {
          const last = [...points].reverse().find((p) => p.value !== null);
          return last ? `${last.value} ${metric.unit}` : "Indisponible";
        })()}
        {status?.error && <span className="chart__warn"> · actualisation en échec</span>}
      </p>
    </section>
  );
}
