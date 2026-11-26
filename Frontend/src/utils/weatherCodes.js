// Codes météorologiques WMO (Open-Meteo) -> libellé français + clé d'icône.
// Source : https://open-meteo.com/en/docs/weather-api (paramètre `weather_code`)

export const UNAVAILABLE = "Indisponible";

export const WEATHER_CODES = {
  0: { label: "Ciel dégagé", icon: "clear" },
  1: { label: "Peu nuageux", icon: "partly" },
  2: { label: "Partiellement nuageux", icon: "partly" },
  3: { label: "Couvert", icon: "cloudy" },
  45: { label: "Brouillard", icon: "fog" },
  48: { label: "Brouillard givrant", icon: "fog" },
  51: { label: "Bruine légère", icon: "drizzle" },
  53: { label: "Bruine modérée", icon: "drizzle" },
  55: { label: "Bruine dense", icon: "drizzle" },
  56: { label: "Bruine verglaçante légère", icon: "sleet" },
  57: { label: "Bruine verglaçante dense", icon: "sleet" },
  61: { label: "Pluie légère", icon: "rain" },
  63: { label: "Pluie modérée", icon: "rain" },
  65: { label: "Pluie forte", icon: "rain" },
  66: { label: "Pluie verglaçante légère", icon: "sleet" },
  67: { label: "Pluie verglaçante forte", icon: "sleet" },
  71: { label: "Neige légère", icon: "snow" },
  73: { label: "Neige modérée", icon: "snow" },
  75: { label: "Neige forte", icon: "snow" },
  77: { label: "Grains de neige", icon: "snow" },
  80: { label: "Averses légères", icon: "showers" },
  81: { label: "Averses modérées", icon: "showers" },
  82: { label: "Averses violentes", icon: "showers" },
  85: { label: "Averses de neige", icon: "snow" },
  86: { label: "Averses de neige fortes", icon: "snow" },
  95: { label: "Orage", icon: "thunder" },
  96: { label: "Orage et grêle légère", icon: "thunder" },
  99: { label: "Orage et grêle forte", icon: "thunder" },
};

/**
 * Convertit un code météo WMO en description + icône.
 * @param {*} code code météo reçu du backend
 * @returns {{label: string, icon: string, code: number|null}}
 */
export function describeWeatherCode(code) {
  if (code === null || code === undefined || code === "") {
    return { label: UNAVAILABLE, icon: "unknown", code: null };
  }
  const numeric = Number(code);
  if (!Number.isFinite(numeric)) {
    return { label: UNAVAILABLE, icon: "unknown", code: null };
  }
  const entry = WEATHER_CODES[numeric];
  if (!entry) {
    return { label: `Code météo ${numeric}`, icon: "unknown", code: numeric };
  }
  return { ...entry, code: numeric };
}

// Directions du vent en français (16 rose des vents).
export const WIND_DIRECTIONS = [
  "N", "NNE", "NE", "ENE",
  "E", "ESE", "SE", "SSE",
  "S", "SSO", "SO", "OSO",
  "O", "ONO", "NO", "NNO",
];

/**
 * @param {*} degrees degrés (0-360) renvoyés par Open-Meteo (wind_direction_10m)
 * @returns {string} point cardinal, ou "Indisponible"
 */
export function windDirectionLabel(degrees) {
  const value = Number(degrees);
  if (!Number.isFinite(value)) return UNAVAILABLE;
  const normalized = ((value % 360) + 360) % 360;
  const index = Math.round(normalized / 22.5) % 16;
  return WIND_DIRECTIONS[index];
}

/**
 * Retourne une valeur numérique valide ou null (jamais NaN affiché).
 */
export function toNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/**
 * Formate une valeur numérique avec une unité, ou "Indisponible".
 * @param {*} value valeur brute
 * @param {string} unit unité affichée
 * @param {number} digits décimales souhaitées
 */
export function formatMetric(value, unit = "", digits = 1) {
  const n = toNumber(value);
  if (n === null) return UNAVAILABLE;
  const rounded = Number.isInteger(n) && digits === 0 ? n : Number(n.toFixed(digits));
  return unit ? `${rounded} ${unit}` : `${rounded}`;
}
