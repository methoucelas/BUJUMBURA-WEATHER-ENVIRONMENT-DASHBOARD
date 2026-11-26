import { UNAVAILABLE, toNumber } from "./weatherCodes";

// Seuils des deux échelles d'indice de qualité de l'air.
// - US AQI  : US Environmental Protection Agency (EPA)
// - EU AQI  : European Environment Agency (EEA)
export const AQI_SCALES = {
  us: { key: "us", name: "Échelle américaine", short: "US AQI", field: "us_aqi" },
  eu: { key: "eu", name: "Échelle européenne", short: "EU AQI", field: "european_aqi" },
};

// Palette reprise de la charte graphique existante du dashboard.
export const AQI_BANDS = [
  { max: 50, label: "Bon", color: "#0f9d58" },
  { max: 100, label: "Modéré", color: "#fbc512" },
  { max: 150, label: "Dégradé", color: "#f08a00" },
  { max: 200, label: "Mauvais", color: "#e8401c" },
  { max: 300, label: "Très mauvais", color: "#b00020" },
  { max: Infinity, label: "Extrêmement mauvais", color: "#7e0023" },
];

// L'échelle européenne va de 0 à 200 ; on adapte les bornes.
export const EU_AQI_BANDS = [
  { max: 20, label: "Bon", color: "#0f9d58" },
  { max: 40, label: "Modéré", color: "#fbc512" },
  { max: 60, label: "Dégradé", color: "#f08a00" },
  { max: 80, label: "Mauvais", color: "#e8401c" },
  { max: 100, label: "Très mauvais", color: "#b00020" },
  { max: Infinity, label: "Extrêmement mauvais", color: "#7e0023" },
];

/**
 * @param {*} value valeur AQI
 * @param {"us"|"eu"} scale échelle utilisée
 * @returns {{label,color,band,scale,scaleName}|null} null si la valeur est absente
 */
export function aqiInfo(value, scale = "us") {
  const n = toNumber(value);
  if (n === null) return null;

  const bands = scale === "eu" ? EU_AQI_BANDS : AQI_BANDS;
  const band = bands.find((b) => n <= b.max) ?? bands[bands.length - 1];
  const meta = AQI_SCALES[scale] ?? AQI_SCALES.us;

  return {
    value: n,
    band: band.max,
    label: band.label,
    color: band.color,
    scale,
    scaleName: meta.name,
    scaleShort: meta.short,
  };
}

/**
 * Retourne la couleur à utiliser pour afficher une valeur AQI (ou la couleur par défaut).
 */
export function aqiColor(value, scale = "us") {
  return aqiInfo(value, scale)?.color ?? "#8a93a3";
}

export const AQI_LABEL_FALLBACK = UNAVAILABLE;
