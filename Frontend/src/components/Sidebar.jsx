import { useMemo, useState } from "react";
import { Search, Star, MapPin, BatteryMedium, Wifi, RefreshCw, EllipsisVertical, Plus, ChevronDown } from "lucide-react";

// Panneau « Stations » (colonne de droite)
export default function Sidebar({ stations, selectedId, onSelect, onToggleFavorite }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");

  const visible = useMemo(() => {
    return stations.filter((s) => {
      const matchQuery = s.name.toLowerCase().includes(query.toLowerCase());
      const matchFilter = filter === "favorites" ? s.favorite : true;
      return matchQuery && matchFilter;
    });
  }, [stations, query, filter]);

  return (
    <aside className="stations">
      <h2 className="stations__title">Stations</h2>

      <div className="stations__tools">
        <label className="search">
          <Search size={14} />
          <input
            placeholder="Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select className="select" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">Select one</option>
          <option value="favorites">Favorites</option>
        </select>
      </div>

      <ul className="stations__list">
        {visible.map((s) => {
          const selected = s.id === selectedId;
          return (
            <li
              key={s.id}
              className={`station ${selected ? "station--selected" : ""}`}
              onClick={() => onSelect(s.id)}
            >
              <div className="station__row">
                <input type="checkbox" checked={selected} readOnly aria-label={`Sélectionner ${s.name}`} />
                <span className="station__name">{s.name}</span>
                <span className="dot dot--ok" />
                <button
                  className={`star ${s.favorite ? "star--on" : ""}`}
                  aria-label="Favori"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(s.id);
                  }}
                >
                  <Star size={18} fill={s.favorite ? "currentColor" : "none"} />
                </button>
              </div>

              <div className="station__city">
                <MapPin size={14} /> {s.city}
              </div>

              <div className="station__row station__row--info">
                <span><BatteryMedium size={14} /> {s.battery}%</span>
                <span><Wifi size={14} /> {s.status}</span>
                <span><RefreshCw size={13} /> {s.last}</span>
                <EllipsisVertical size={16} />
              </div>
            </li>
          );
        })}
      </ul>

      <div className="stations__more" aria-hidden="true">
        <ChevronDown size={18} />
      </div>

      <button className="btn-add">
        <Plus size={16} /> Add a station
      </button>
    </aside>
  );
}
