import { useMemo } from "react";
import { buildCo2Series, CO2_TICKS } from "../data/dashboard";

// Histogramme de la concentration de CO2 (barres)
export default function WeatherChart({ series }) {
  const data = useMemo(() => series ?? buildCo2Series(), [series]);
  const max = 800;

  return (
    <section className="card card--hist">
      <div className="hist__head">
        <h3 className="card__title">Histogram</h3>
        <span className="hist__unit">CO2 concentration (ppm)</span>
      </div>

      <div className="legend">
        <span className="legend__swatch" /> CO2
      </div>

      <div className="hist">
        <div className="hist__yaxis">
          <span>800</span>
          <span>400</span>
          <span>0</span>
        </div>

        <div className="hist__plot">
          <div className="hist__bars">
            {data.map((v, i) => (
              <div
                key={i}
                className="hist__bar"
                style={{ height: `${Math.min(v / max, 1) * 100}%` }}
                title={`${v} ppm`}
              />
            ))}
          </div>
          <div className="hist__xaxis">
            {CO2_TICKS.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
