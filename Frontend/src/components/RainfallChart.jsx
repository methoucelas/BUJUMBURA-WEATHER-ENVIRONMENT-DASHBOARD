import { ChevronDown } from "lucide-react";
import { ICONE, ICONE_LEVELS } from "../data/dashboard";

// Indice ICONE : échelle de confinement 0 → 5 avec marqueur de niveau courant
export default function RainfallChart({ period = ICONE.period, level = ICONE.level }) {
  const slot = 100 / ICONE_LEVELS.length;
  const left = `${level * slot + slot / 2}%`;

  return (
    <section className="card card--icone">
      <div className="icone__head">
        <h3 className="card__title">ICONE index</h3>
        <span className="icone__period">{period}</span>
      </div>

      <p className="card__sub">
        Air confinement index.
        <br />
        Ranging from 0 (no containment) to 5 (extreme containment).
      </p>

      <div className="icone__scale">
        <ChevronDown className="icone__marker" size={22} strokeWidth={3} style={{ left }} />
        <div className="icone__bar">
          {ICONE_LEVELS.map((l) => (
            <div key={l.n} className="icone__seg" style={{ background: l.color }}>
              {l.n}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
