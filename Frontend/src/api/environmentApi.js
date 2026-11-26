import api, { ApiError } from "./api";

/**
 * Vérifie la forme de la réponse du backend (`{ success, ... }`).
 * Une réponse JSON incomplète ou hors contrat lève une ApiError explicite.
 */
function assertPayload(data, expected) {
  if (!data || typeof data !== "object") {
    throw new ApiError("Réponse du serveur vide ou illisible.", { kind: "invalid" });
  }
  if (data.success === false) {
    throw new ApiError(data.message || "Le serveur a signalé une erreur.", {
      kind: "http",
      status: 0,
    });
  }
  for (const key of expected) {
    if (!(key in data)) {
      throw new ApiError(`Réponse incomplète : propriété « ${key} » absente.`, { kind: "invalid" });
    }
  }
  return data;
}

/** GET /api/health — vérification de disponibilité du backend. */
export async function fetchHealth() {
  const { data } = await api.get("/health");
  return assertPayload(data, ["success"]);
}

/**
 * GET /api/environment/current
 * @returns {{location: object|null, weather: object|null, airQuality: object|null, updatedAt: string|null}}
 */
export async function fetchCurrent() {
  const { data } = await api.get("/environment/current");
  const payload = assertPayload(data, ["weather"]);
  return {
    location: payload.location ?? null,
    weather: payload.weather ?? null,
    airQuality: payload.airQuality ?? null,
    updatedAt: payload.updatedAt ?? null,
  };
}

/**
 * GET /api/environment/forecast
 * Note : le backend nomme l'objet journalier `forecast` et l'objet horaire `hourly`.
 * @returns {{daily: object|null, hourly: object|null}}
 */
export async function fetchForecast() {
  const { data } = await api.get("/environment/forecast");
  const payload = assertPayload(data, ["forecast", "hourly"]);
  return {
    daily: payload.forecast ?? null,
    hourly: payload.hourly ?? null,
  };
}

/**
 * GET /api/environment/air-quality
 * @returns {{airQuality: object|null, hourly: object|null}}
 */
export async function fetchAirQuality() {
  const { data } = await api.get("/environment/air-quality");
  const payload = assertPayload(data, ["airQuality"]);
  return {
    airQuality: payload.airQuality ?? null,
    hourly: payload.hourly ?? null,
  };
}

export default {
  fetchHealth,
  fetchCurrent,
  fetchForecast,
  fetchAirQuality,
};
