import { UNAVAILABLE } from "./weatherCodes";

export const LOCALE = "fr-FR";

/**
 * Les timestamps Open-Meteo sont renvoyés en heure locale du lieu observé
 * et SANS offset ("2026-11-26T08:45" ou "2026-11-26").
 * On les décompose manuellement pour éviter tout décalage dû au fuseau du navigateur.
 *
 * @param {string} iso chaîne ISO partielle
 * @returns {{y:number,m:number,d:number,h:number,mi:number,date:Date}|null}
 */
export function parseLocal(iso) {
  if (typeof iso !== "string" || iso === "") return null;
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (!match) return null;
  const [, y, mo, d, h = "00", mi = "00"] = match;
  return {
    y: Number(y),
    m: Number(mo),
    d: Number(d),
    h: Number(h),
    mi: Number(mi),
    date: new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi)),
  };
}

function makeFormatter(options) {
  const cache = new Map();
  return (locale) => {
    const key = locale + JSON.stringify(options);
    if (!cache.has(key)) cache.set(key, new Intl.DateTimeFormat(locale, options));
    return cache.get(key);
  };
}

const fmtDateLong = makeFormatter({ day: "2-digit", month: "short", year: "numeric" });
const fmtDayWeek = makeFormatter({ weekday: "short", day: "2-digit", month: "short" });
const fmtDayName = makeFormatter({ weekday: "long" });
const fmtDayShort = makeFormatter({ day: "2-digit", month: "2-digit" });
const fmtMonth = makeFormatter({ month: "long", year: "numeric" });

/** "26 nov. 2026" (une date sans heure) */
export function formatDate(iso) {
  const p = parseLocal(iso);
  if (!p) return UNAVAILABLE;
  return formatWith(p.date, fmtDateLong);
}

/** "mer. 26 nov." */
export function formatDayShort(iso) {
  const p = parseLocal(iso);
  if (!p) return UNAVAILABLE;
  return formatWith(p.date, fmtDayWeek);
}

/** "26/11" */
export function formatDayNumber(iso) {
  const p = parseLocal(iso);
  if (!p) return UNAVAILABLE;
  return formatWith(p.date, fmtDayShort);
}

/** "mercredi" */
export function formatDayName(iso) {
  const p = parseLocal(iso);
  if (!p) return UNAVAILABLE;
  return formatWith(p.date, fmtDayName);
}

/** "novembre 2026" */
export function formatMonth(iso) {
  const p = parseLocal(iso);
  if (!p) return UNAVAILABLE;
  return formatWith(p.date, fmtMonth);
}

/** "08:45" */
export function formatTime(iso) {
  const p = parseLocal(iso);
  if (!p) return UNAVAILABLE;
  return `${String(p.h).padStart(2, "0")}:${String(p.mi).padStart(2, "0")}`;
}

/** "26 nov. 2026 à 08:45" */
export function formatDateTime(iso) {
  const p = parseLocal(iso);
  if (!p) return UNAVAILABLE;
  return `${formatWith(p.date, fmtDateLong)} à ${formatTime(iso)}`;
}

/** "08h" — utilisé pour les abscisses horaires */
export function formatHourTick(iso) {
  const p = parseLocal(iso);
  if (!p) return UNAVAILABLE;
  return `${String(p.h).padStart(2, "0")}h`;
}

/** "08:45:12" — horloge locale affichée dans l'en-tête */
export function formatClock(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return UNAVAILABLE;
  return date.toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

/** "26 novembre 2026" */
export function formatFullDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return UNAVAILABLE;
  return date.toLocaleDateString(LOCALE, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

/**
 * "il y a 12 s", "il y a 4 min", "il y a 3 h" — à partir d'un instant ISO.
 */
export function formatRelative(iso, now = Date.now()) {
  const target = iso ? new Date(iso).getTime() : NaN;
  if (!Number.isFinite(target)) return UNAVAILABLE;

  const seconds = Math.max(0, Math.round((now - target) / 1000));
  if (seconds < 5) return "à l'instant";
  if (seconds < 60) return `il y a ${seconds} s`;

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `il y a ${minutes} min`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;

  return formatDateTime(iso);
}

/** Horloge locale du navigateur (utilisée pour la date/heure affichée). */
export function currentClock() {
  return new Date();
}

function formatWith(date, formatter) {
  return formatter(LOCALE).format(date);
}
