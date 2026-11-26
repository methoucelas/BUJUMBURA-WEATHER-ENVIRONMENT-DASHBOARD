import { Clock, House } from "lucide-react";
import { AIR, AIR_SCORE_LEVELS } from "../data/dashboard";

// Jauge circulaire CO2 (carte verte)
export function Co2Card({ co2 = AIR.co2, label = AIR.label, updated = AIR.updated, outdoorAqi = AIR.outdoorAqi }) {
  const R = 78;
  const C = 2 * Math.PI * R;
  const max = 2000;
  const ratio = Math.min(co2 / max, 1);
  const arc = C * 0.25; // portion visible de l'anneau (style jauge)

  return (
    <section className="card card--co2">
      <h3 className="card--co2__label">CO2</h3>

      <div className="gauge">
        <svg viewBox="0 0 200 200" className="gauge__svg" aria-hidden="true">
          <circle cx="100" cy="100" r={R} fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.25)" strokeWidth="6" />
          <circle
            cx="100"
            cy="100"
            r={R}
            fill="none"
            stroke="#fff"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${arc * (1 - ratio) + 20} ${C}`}
            transform="rotate(-90 100 100)"
          />
        </svg>
        <div className="gauge__center">
          <House size={14} />
          <strong>{co2}</strong>
          <span>ppm</span>
        </div>
      </div>

      <div className="co2__footer">
        <div>
          <div className="co2__status">{label}</div>
          <div className="co2__time">
            <Clock size={13} /> {updated}
          </div>
        </div>
        <div className="outdoor">
          <House size={12} />
          <span>Outdoor</span>
          <strong>{outdoorAqi}</strong>
          <small>AQI</small>
        </div>
      </div>
    </section>
  );
}

// Carte « Air-score » (échelle A → E)
export function AirScoreCard({ level = AIR.scoreLevel, text = AIR.scoreText, range = AIR.scoreRange }) {
  return (
    <section className="card card--score">
      <h3 className="card__title">Air-score</h3>
      <p className="card__sub">Air-Score shows you the quality of indoor air renewal.</p>

      <div className="score-bar">
        {AIR_SCORE_LEVELS.map((l) => (
          <div
            key={l.key}
            className={`score-bar__seg ${level === l.key ? "score-bar__seg--active" : ""}`}
            style={{ background: l.color }}
          >
            {l.key}
          </div>
        ))}
      </div>

      <div className="score-footer">
        <span className="score-footer__badge">
          <span className="score-footer__icon" /> {text}
        </span>
        <span className="score-footer__range">{range}</span>
      </div>
    </section>
  );
}

export default Co2Card;
