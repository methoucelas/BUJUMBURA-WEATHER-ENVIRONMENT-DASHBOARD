// Carte de mesure ambiante : Temperature, Humidity, Pressure

function Icon({ kind }) {
  if (kind === "thermo") {
    return (
      <svg className="wcard__icon" viewBox="0 0 80 100" aria-hidden="true">
        <g fill="#16b34a">
          <rect x="38" y="6" width="22" height="58" rx="11" transform="rotate(14 49 35)" />
          <circle cx="40" cy="78" r="24" />
        </g>
        <g stroke="#fff" strokeWidth="3" strokeLinecap="round">
          <line x1="47" y1="20" x2="55" y2="22" />
          <line x1="45" y1="30" x2="53" y2="32" />
          <line x1="43" y1="40" x2="51" y2="42" />
        </g>
      </svg>
    );
  }
  if (kind === "drop") {
    return (
      <svg className="wcard__icon" viewBox="0 0 80 100" aria-hidden="true">
        <g fill="#16b34a">
          <path d="M44 34c12 16 26 30 26 46a26 26 0 0 1-52 0c0-16 14-30 26-46z" transform="translate(2 8)" />
          <circle cx="16" cy="30" r="9" />
          <circle cx="30" cy="16" r="5" />
        </g>
      </svg>
    );
  }
  return (
    <svg className="wcard__icon" viewBox="0 0 80 100" aria-hidden="true">
      <g fill="#16b34a">
        <path d="M14 8c18 4 26 22 20 40-4 12-2 22 10 36l-22-4c-12-14-16-30-12-46z" />
        <path d="M52 22c12 2 18 14 16 26-2 8 2 16 8 24l-16-2c-8-10-10-22-8-32z" />
      </g>
    </svg>
  );
}

export default function WeatherCard({ title, subtitle, value, unit, icon }) {
  return (
    <section className="card wcard">
      <h3 className="card__title">{title}</h3>
      <p className="card__sub">{subtitle}</p>
      <div className="wcard__value">
        <strong>{value}</strong>
        <span>{unit}</span>
      </div>
      <Icon kind={icon} />
    </section>
  );
}
