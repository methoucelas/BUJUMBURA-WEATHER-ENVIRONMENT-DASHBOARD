import { AlertTriangle, Inbox, Loader2 } from "lucide-react";

/**
 * États d'interface partagés : chargement, erreur, donnée absente.
 * Un composant de tableau de bord ne doit jamais afficher de valeur inventée :
 * il affiche l'un de ces blocs à la place.
 */
export function LoadingState({ label = "Chargement des données…" }) {
  return (
    <div className="state state--loading" role="status" aria-live="polite">
      <Loader2 className="state__spinner" size={22} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry, compact = false }) {
  return (
    <div className={`state state--error ${compact ? "state--compact" : ""}`} role="alert">
      <AlertTriangle size={compact ? 16 : 20} aria-hidden="true" />
      <div className="state__body">
        <strong>Données indisponibles</strong>
        <p>{message || "Une erreur est survenue lors de la récupération des données."}</p>
        {onRetry && (
          <button type="button" className="btn btn--ghost" onClick={onRetry}>
            Réessayer
          </button>
        )}
      </div>
    </div>
  );
}

export function EmptyState({ title = "Indisponible", message }) {
  return (
    <div className="state state--empty" role="status">
      <Inbox size={20} aria-hidden="true" />
      <div className="state__body">
        <strong>{title}</strong>
        {message && <p>{message}</p>}
      </div>
    </div>
  );
}

export default { LoadingState, ErrorState, EmptyState };
