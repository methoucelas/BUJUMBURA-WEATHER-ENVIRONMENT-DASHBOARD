import { Info, House } from "lucide-react";

// Mini-carte de qualité de l'air (placeholder visuel — branchez Leaflet/Mapbox ici)
export default function MapCard() {
  return (
    <section className="card card--map" aria-label="Carte">
      <div className="map__legend" />
      <div className="map__pin">
        <span>e</span>
      </div>
      <span className="map__label map__label--paris">Paris</span>
      <span className="map__label map__label--france">France</span>
      <span className="map__label map__label--dijon">Dijon</span>
      <button className="map__btn map__btn--left" aria-label="Informations">
        <Info size={16} />
      </button>
      <button className="map__btn map__btn--right" aria-label="Recentrer">
        <House size={16} />
      </button>
    </section>
  );
}
