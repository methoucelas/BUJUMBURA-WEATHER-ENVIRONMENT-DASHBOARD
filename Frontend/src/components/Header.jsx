import { House, Settings, ChartColumn, Pencil, RefreshCw, Monitor, ChevronDown, LocateFixed, CircleHelp } from "lucide-react";
import { RANGES } from "../data/dashboard";

function Logo() {
  return (
    <div className="logo">
      <svg viewBox="0 0 32 32" width="30" height="30" fill="none" aria-hidden="true">
        <circle cx="16" cy="18" r="8" fill="#1e2a4a" />
        <text x="16" y="22" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">e</text>
        <path d="M8 8l4 3M16 4v5M24 8l-4 3" stroke="#2c9a4f" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span className="logo__text">
        e<span>LICHENS</span>
      </span>
    </div>
  );
}

// Barre de navigation (haut) + barre de titre (nom de la station, plages de temps, actions)
export default function Header({ stationName, range, onRangeChange, page, onNavigate }) {
  return (
    <header className="header">
      <nav className="navbar">
        <Logo />
        <button
          className={`navbar__link ${page === "dashboard" ? "navbar__link--active" : ""}`}
          onClick={() => onNavigate("dashboard")}
        >
          <House size={18} /> Dashboard
        </button>
        <button
          className={`navbar__link ${page === "preferences" ? "navbar__link--active" : ""}`}
          onClick={() => onNavigate("preferences")}
        >
          <Settings size={18} /> Preferences
        </button>

        <div className="navbar__spacer" />

        <div className="navbar__user">
          <span>eLichens</span>
          <span className="avatar">e</span>
          <ChevronDown size={16} />
        </div>
      </nav>

      <div className="titlebar">
        <div>
          <h1 className="titlebar__name">{stationName}</h1>
          <p className="titlebar__meta">
            <span className="meta__item">
              <LocateFixed size={16} color="#2c9a4f" /> It is 9°C at Grenoble.
            </span>
            <span className="meta__item meta__item--gap">
              Outdoor Air Quality is good AQI 13 / 100 <CircleHelp size={15} />
            </span>
          </p>
        </div>

        <div className="titlebar__actions">
          <div className="pill-group" role="group" aria-label="Plage de temps">
            {RANGES.map((r) => (
              <button
                key={r}
                className={`pill-group__btn ${range === r ? "pill-group__btn--active" : ""}`}
                onClick={() => onRangeChange(r)}
              >
                {r}
              </button>
            ))}
          </div>
          <button className="pill-btn">
            Advanced view <ChartColumn size={15} />
          </button>
          <button className="pill-btn">
            Edit <Pencil size={14} />
          </button>
          <button className="pill-btn pill-btn--icon" aria-label="Rafraîchir">
            <RefreshCw size={15} />
          </button>
          <button className="pill-btn pill-btn--icon" aria-label="Mode écran">
            <Monitor size={15} />
          </button>
        </div>
      </div>
    </header>
  );
}
