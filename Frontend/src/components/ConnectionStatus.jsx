import { Wifi, WifiOff, Loader2, AlertTriangle } from "lucide-react";

const STATES = {
  online: { label: "Connecté", className: "conn--online", Icon: Wifi },
  degraded: { label: "Connexion instable", className: "conn--degraded", Icon: AlertTriangle },
  offline: { label: "Hors ligne", className: "conn--offline", Icon: WifiOff },
  checking: { label: "Connexion en cours…", className: "conn--checking", Icon: Loader2 },
};

/**
 * Pastille d'état de la connexion entre le React et le backend Express.
 * @param {{status: "online"|"degraded"|"offline"|"checking"}} props
 */
export default function ConnectionStatus({ status = "checking" }) {
  const { label, className, Icon } = STATES[status] ?? STATES.checking;
  const spinning = status === "checking";

  return (
    <span className={`conn ${className}`} role="status" aria-live="polite">
      <Icon size={15} className={spinning ? "conn__spin" : undefined} aria-hidden="true" />
      {label}
    </span>
  );
}
