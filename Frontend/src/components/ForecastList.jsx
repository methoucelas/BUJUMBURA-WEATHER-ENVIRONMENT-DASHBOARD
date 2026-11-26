import { MORE_INFO } from "../data/dashboard";

// Carte « More information » : meilleure / moyenne / pire mesure du jour
export default function ForecastList({ items = MORE_INFO }) {
  return (
    <section className="card card--info">
      <h3 className="card__title">More information</h3>
      <ul className="info-list">
        {items.map((it) => (
          <li key={it.label} className="info-list__row">
            <div>
              <div className="info-list__label">{it.label}</div>
              {it.date && <div className="info-list__date">{it.date}</div>}
            </div>
            <div className="info-list__value" style={{ color: it.color }}>
              <strong>{it.value}</strong>
              <small>ppm</small>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
