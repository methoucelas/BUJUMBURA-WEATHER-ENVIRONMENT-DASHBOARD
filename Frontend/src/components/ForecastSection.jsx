import { Sunrise, Sunset, CloudRain } from "lucide-react";
import WeatherIcon from "./WeatherIcon";
import { LoadingState, ErrorState, EmptyState } from "./StateBlock";
import { describeWeatherCode, formatMetric, toNumber, UNAVAILABLE } from "../utils/weatherCodes";
import { formatDayName, formatDayNumber, formatTime } from "../utils/dateUtils";

/**
 * Section « Prévisions sur 7 jours » — consomme `forecast` (données journalières)
 * renvoyé par GET /api/environment/forecast.
 */
export default function ForecastSection({ daily, status, onRetry }) {
  if (status?.loading && !daily) {
    return (
      <section className="card card--forecast" aria-label="Prévisions 7 jours">
        <h3 className="card__title">Prévisions sur 7 jours</h3>
        <LoadingState label="Chargement des prévisions…" />
      </section>
    );
  }

  if (!daily) {
    return (
      <section className="card card--forecast" aria-label="Prévisions 7 jours">
        <h3 className="card__title">Prévisions sur 7 jours</h3>
        <ErrorState message={status?.error} onRetry={onRetry} />
      </section>
    );
  }

  const days = Array.isArray(daily.time) ? daily.time : [];

  if (days.length === 0) {
    return (
      <section className="card card--forecast" aria-label="Prévisions 7 jours">
        <h3 className="card__title">Prévisions sur 7 jours</h3>
        <EmptyState title="Indisponible" message="Aucune prévision journalière reçue." />
      </section>
    );
  }

  const highs = (daily.temperature_2m_max ?? []).map(toNumber).filter((v) => v !== null);
  const lows = (daily.temperature_2m_min ?? []).map(toNumber).filter((v) => v !== null);
  const globalMax = highs.length ? Math.max(...highs) : null;
  const globalMin = lows.length ? Math.min(...lows) : null;
  const span = globalMax !== null && globalMin !== null ? Math.max(1, globalMax - globalMin) : null;

  return (
    <section className="card card--forecast" aria-label="Prévisions 7 jours">
      <div className="forecast__head">
        <h3 className="card__title">Prévisions sur 7 jours</h3>
        <span className="forecast__meta">Bujumbura · heure locale</span>
      </div>

      <ul className="forecast">
        {days.map((iso, index) => {
          const info = describeWeatherCode(daily.weather_code?.[index]);
          const max = toNumber(daily.temperature_2m_max?.[index]);
          const min = toNumber(daily.temperature_2m_min?.[index]);
          const rain = toNumber(daily.precipitation_probability_max?.[index]);

          const left =
            span !== null && min !== null && globalMin !== null
              ? ((min - globalMin) / span) * 100
              : 0;
          const width =
            span !== null && min !== null && max !== null ? ((max - min) / span) * 100 : 100;

          return (
            <li key={iso} className="day">
              <div className="day__date">
                <strong>{formatDayName(iso)}</strong>
                <span>{formatDayNumber(iso)}</span>
              </div>

              <WeatherIcon code={daily.weather_code?.[index]} size={40} className="day__icon" />
              <p className="day__desc">{info.label}</p>

              <div className="day__temps">
                <span className="day__max">{max !== null ? `${max}°` : UNAVAILABLE}</span>
                <span className="day__min">{min !== null ? `${min}°` : "–"}</span>
              </div>

              <div className="day__scale" aria-hidden="true">
                <span className="day__bar" style={{ left: `${left}%`, width: `${Math.max(width, 4)}%` }} />
              </div>

              <div className="day__rain">
                <CloudRain size={14} aria-hidden="true" />
                <span>{formatMetric(rain, "%", 0)}</span>
              </div>

              <div className="day__sun">
                <span title="Lever du soleil">
                  <Sunrise size={13} aria-hidden="true" /> {formatTime(daily.sunrise?.[index])}
                </span>
                <span title="Coucher du soleil">
                  <Sunset size={13} aria-hidden="true" /> {formatTime(daily.sunset?.[index])}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
