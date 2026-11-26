import { toNumber } from "./weatherCodes";

/**
 * Seuils de surveillance PARAMÉTRABLES par l'utilisateur.
 *
 * ⚠️ IMPORTANT : ce sont des seuils de surveillance de l'application,
 * PAS des seuils officiels de sécurité sanitaire. Ils servent uniquement à
 * déclencher des notifications informatives dans le tableau de bord.
 */

export const SEVERITIES = {
  info: { key: "info", label: "Information", color: "#2c7be5", rank: 1 },
  warning: { key: "warning", label: "Avertissement", color: "#f08a00", rank: 2 },
  critical: { key: "critical", label: "Critique", color: "#e0242b", rank: 3 },
};

export const THRESHOLD_DEFINITIONS = [
  {
    id: "temperatureHigh",
    title: "Température élevée",
    unit: "°C",
    defaultValue: 35,
    min: 0,
    max: 60,
    step: 1,
    source: "weather",
    description: "Température de l'air (temperature_2m).",
  },
  {
    id: "humidityHigh",
    title: "Humidité anormalement élevée",
    unit: "%",
    defaultValue: 85,
    min: 0,
    max: 100,
    step: 1,
    source: "weather",
    comparator: "gte",
    description: "Humidité relative (relative_humidity_2m).",
  },
  {
    id: "humidityLow",
    title: "Humidité anormalement basse",
    unit: "%",
    defaultValue: 25,
    min: 0,
    max: 100,
    step: 1,
    source: "weather",
    comparator: "lte",
    description: "Humidité relative (relative_humidity_2m).",
  },
  {
    id: "windHigh",
    title: "Vent fort",
    unit: "km/h",
    defaultValue: 50,
    min: 0,
    max: 200,
    step: 1,
    source: "weather",
    description: "Vitesse du vent à 10 m (wind_speed_10m).",
  },
  {
    id: "rainProbabilityHigh",
    title: "Risque élevé de précipitations",
    unit: "%",
    defaultValue: 80,
    min: 0,
    max: 100,
    step: 1,
    source: "daily",
    description: "Probabilité maximale de précipitations du jour (precipitation_probability_max).",
  },
  {
    id: "pm25High",
    title: "Particules fines PM2.5 élevées",
    unit: "µg/m³",
    defaultValue: 35,
    min: 0,
    max: 500,
    step: 1,
    source: "air",
    description: "Concentration en PM2.5 (pm2_5).",
  },
  {
    id: "pm10High",
    title: "Particules fines PM10 élevées",
    unit: "µg/m³",
    defaultValue: 50,
    min: 0,
    max: 500,
    step: 1,
    source: "air",
    description: "Concentration en PM10 (pm10).",
  },
  {
    id: "aqiHigh",
    title: "Indice de qualité de l'air élevé",
    unit: "AQI",
    defaultValue: 100,
    min: 0,
    max: 500,
    step: 1,
    source: "air",
    description: "US AQI (us_aqi), échelle américaine.",
  },
];

const STORAGE_KEY = "bujumbura.thresholds.v1";

export const DEFAULT_THRESHOLDS = THRESHOLD_DEFINITIONS.reduce((acc, def) => {
  acc[def.id] = def.defaultValue;
  return acc;
}, {});

/** @returns {Record<string, number>} seuils effectivement utilisés (localStorage ou défauts) */
export function loadThresholds() {
  if (typeof window === "undefined") return { ...DEFAULT_THRESHOLDS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_THRESHOLDS };
    const parsed = JSON.parse(raw);
    const merged = { ...DEFAULT_THRESHOLDS };
    for (const def of THRESHOLD_DEFINITIONS) {
      const value = toNumber(parsed?.[def.id]);
      if (value !== null) merged[def.id] = value;
    }
    return merged;
  } catch {
    return { ...DEFAULT_THRESHOLDS };
  }
}

export function saveThresholds(thresholds) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(thresholds));
  } catch {
    /* stockage indisponible (mode privé) : on continue sans persistance */
  }
}

export function resetThresholds() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignoré */
  }
}

function compare(value, threshold, comparator) {
  if (comparator === "lte") return value <= threshold;
  return value >= threshold;
}

function push(list, definition, observed, thresholds, overrides = {}) {
  const threshold = thresholds[definition.id];
  const comparator = definition.comparator ?? "gte";
  if (!compare(observed, threshold, comparator)) return;

  const direction = comparator === "lte" ? "bas" : "élevé";
  list.push({
    key: definition.id,
    severity: overrides.severity ?? "warning",
    title: overrides.title ?? definition.title,
    description:
      `${overrides.subject ?? "Valeur observée"} : ${observed} ${definition.unit} — ` +
      `seuil de surveillance : ${comparator === "lte" ? "≤" : "≥"} ${threshold} ${definition.unit}.`,
    value: observed,
    unit: definition.unit,
    threshold,
    source: definition.source,
    active: true,
  });
}

/**
 * Évalue tous les seuils à partir des données réellement reçues du backend.
 * Ne fabrique aucune donnée : une mesure absente n'produit simplement aucune alerte.
 *
 * @param {{weather:object|null, air:object|null, daily:object|null}} data
 * @param {Record<string, number>} thresholds
 * @returns {Array<object>} alertes actives (dédoublonnées par `key`)
 */
export function evaluateAlerts({ weather, air, daily } = {}, thresholds = DEFAULT_THRESHOLDS) {
  const alerts = [];
  const def = (id) => THRESHOLD_DEFINITIONS.find((d) => d.id === id);

  const temp = toNumber(weather?.temperature_2m);
  if (temp !== null) push(alerts, def("temperatureHigh"), temp, thresholds);

  const humidity = toNumber(weather?.relative_humidity_2m);
  if (humidity !== null) {
    push(alerts, def("humidityHigh"), humidity, thresholds, {
      subject: "Humidité relative",
    });
    push(alerts, def("humidityLow"), humidity, thresholds, {
      subject: "Humidité relative",
      severity: "info",
    });
  }

  const wind = toNumber(weather?.wind_speed_10m);
  if (wind !== null) push(alerts, def("windHigh"), wind, thresholds, { subject: "Vitesse du vent" });

  const rain = toNumber(daily?.precipitation_probability_max?.[0]);
  if (rain !== null) {
    push(alerts, def("rainProbabilityHigh"), rain, thresholds, {
      severity: rain >= 90 ? "critical" : "warning",
      subject: "Probabilité du jour",
    });
  }

  const pm25 = toNumber(air?.pm2_5);
  if (pm25 !== null) push(alerts, def("pm25High"), pm25, thresholds, { subject: "PM2.5" });

  const pm10 = toNumber(air?.pm10);
  if (pm10 !== null) push(alerts, def("pm10High"), pm10, thresholds, { subject: "PM10" });

  const aqi = toNumber(air?.us_aqi);
  if (aqi !== null) push(alerts, def("aqiHigh"), aqi, thresholds, { subject: "US AQI" });

  return alerts;
}
