import axios from "axios";

/** URL de base lue dans Frontend/.env (VITE_API_URL). */
const RAW_BASE_URL = import.meta.env?.VITE_API_URL || "http://localhost:5000/api";

/** @type {string} URL de base sans slash final, ex. "http://localhost:5000/api" */
export const API_BASE_URL = String(RAW_BASE_URL).replace(/\/+$/, "");

/** URL de l'origine du backend (pour les messages d'aide à la connexion). */
export const SERVER_ORIGIN = API_BASE_URL.replace(/\/+\/?api$/, "");

/**
 * Erreur normalisée unique pour toutes les couches applicatives.
 * Propriétés :
 *  - kind    : "http" | "timeout" | "network" | "invalid" | "unknown"
 *  - status  : code HTTP si disponible, sinon null
 *  - message : message lisible en français, prêt à être affiché
 */
export class ApiError extends Error {
  constructor(message, { kind = "unknown", status = null, cause = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.cause = cause;
  }
}

const HTTP_MESSAGES = {
  400: "Requête invalide (400).",
  401: "Accès non autorisé (401).",
  403: "Accès refusé (403).",
  404: "Ressource introuvable (404).",
  429: "Trop de requêtes (429). Réessayez dans un instant.",
  500: "Erreur interne du serveur (500).",
  502: "Passerelle invalide (502).",
  503: "Service momentanément indisponible (503).",
  504: "Délai d'attente dépassé côté serveur (504).",
};

/** Transforme toute erreur Axios en ApiError. */
export function normalizeError(error) {
  if (error instanceof ApiError) return error;

  if (error?.response) {
    const { status, data } = error.response;
    return new ApiError(data?.message || HTTP_MESSAGES[status] || `Erreur HTTP ${status}.`, {
      kind: "http",
      status,
      cause: error,
    });
  }

  if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") {
    return new ApiError("Délai d'attente dépassé : le serveur ne répond pas.", {
      kind: "timeout",
      cause: error,
    });
  }

  if (error?.request) {
    return new ApiError(
      `Impossible de joindre le backend sur ${API_BASE_URL}. ` +
        "Vérifiez qu'il est démarré (npm run dev dans backend/).",
      { kind: "network", cause: error },
    );
  }

  return new ApiError(error?.message || "Erreur inconnue.", { kind: "unknown", cause: error });
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { Accept: "application/json" },
});

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeError(error)),
);

export default api;
