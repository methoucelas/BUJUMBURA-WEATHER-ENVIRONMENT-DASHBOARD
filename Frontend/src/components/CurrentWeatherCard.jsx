import { Wind, Droplets, Thermometer, CloudRain, MapPin, Clock } from "lucide-react";
import WeatherIcon from "./WeatherIcon";
import ConnectionStatus from "./ConnectionStatus";
import { LoadingState, ErrorState, EmptyState } from "./StateBlock";
import { describeWeatherCode, formatMetric, windDirectionLabel, toNumber, UNAVAILABLE } from "../utils/weatherCodes";
import { formatTime, formatRelative } from "../utils/dateUtils";

/** Couleur encodant la température (jamais une valeur inventée, seulement un habillage). */
function temperatureColor(temp) {
  const t = toNumber(temp);
  if (t === null) return "#16b34a";
  if (t < 10) return "#2c7be5";
  if (t < 18) return "#2aa890";
  if (t < 26) return "#16b34a";
  if (t < 32) return "#e8a100";
  return "#e0242b";
}

function Metric({ icon: Icon, label, value }) {
  return (
    <div className="metric">
      <Icon size={17} aria-hidden="true" />
      <div className="metric__text">
        <span className="metric__label">{label}</span>
        <strong className={`metric__value ${value === UNAVAILABLE ? "is-na" : ""}`}>{value}</strong>
      </div>
    </div>
  );
}

/**
 * Carte « Météo actuelle » — consomme la réponse de GET /api/environment/current.
 * Aucune donnée n'est codée en dur : tout vient du backend, sinon « Indisponible ».
 */
export default function CurrentWeatherCard({ weather, location, status, onRetry }) {
  if (status?.loading && !weather) {
    return (
      <section className="card card--current" aria-label="Météo actuelle">
        <h3 className="card__title">Météo actuelle</h3>
        <LoadingState label="Chargement de la météo…" />
      </section>
    );
  }

  if (!weather) {
    return (
      <section className="card card--current" aria-label="Météo actuelle">
        <h3 className="card__title">Météo actuelle</h3>
        <ErrorState message={status?.error ?? "Aucune donnée météo reçue."} onRetry={onRetry} />
      </section>
    );
  }

  const info = describeWeatherCode(weather.weather_code);
  const color = temperatureColor(weather.temperature_2m);
  const temperature = formatMetric(weather.temperature_2m, "", 1);
  const wind = toNumber(weather.wind_speed_10m);

  return (
    <section className="card card--current" aria-label="Météo actuelle">
      <div className="current__head">
        <div>
          <h3 className="card__title">Météo actuelle</h3>
          <p className="current__place">
            <MapPin size={14} aria-hidden="true" />
            {location?.name ?? UNAVAILABLE}
            {location?.country ? `, ${location.country}` : ""}
          </p>
        </div>
        <WeatherIcon code={weather.weather_code} size={46} />
      </div>

      <div className="current__hero">
        <strong className="current__temp" style={{ color }}>
          {temperature}
        </strong>
        <span className="current__unit">°C</span>
        <span className="current__desc">{info.label}</span>
      </div>

      <div className="current__grid">
        <Metric
          icon={Thermometer}
          label="Température ressentie"
          value={formatMetric(weather.apparent_temperature, "°C", 1)}
        />
        <Metric
          icon={Droplets}
          label="Humidité relative"
          value={formatMetric(weather.relative_humidity_2m, "%", 0)}
        />
        <Metric
          icon={Wind}
          label="Vitesse du vent"
          value={
            wind === null
              ? UNAVAILABLE
              : `${formatMetric(wind, "km/h", 1)} · ${windDirectionLabel(weather.wind_direction_10m)}`
          }
        />
        <Metric
          icon={CloudRain}
          label="Précipitations"
          value={formatMetric(weather.precipitation, "mm", 1)}
        />
      </div>

      <footer className="current__foot">
        <span>
          <Clock size={13} aria-hidden="true" /> Observé à {formatTime(weather.time)}
        </span>
        <span>Code météo : {info.code ?? UNAVAILABLE}</span>
        {status?.error && (
          <span className="current__stale" title={status.error}>
            Données potentiellement périmées — {formatRelative(status.lastSuccess)}
          </span>
        )}
      </footer>
    </section>
  );
}
