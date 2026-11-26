import {
  Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudMoon,
  HelpCircle,
} from "lucide-react";
import { describeWeatherCode, UNAVAILABLE } from "../utils/weatherCodes";

const ICONS = {
  clear: Sun,
  partly: CloudSun,
  cloudy: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  sleet: CloudDrizzle,
  snow: CloudSnow,
  showers: CloudRain,
  thunder: CloudLightning,
  unknown: HelpCircle,
};

// Replis visuels lorsque la donnée est absente : jamais une icône mensongère.
const FALLBACK_ICONS = { night: CloudMoon, unknown: HelpCircle };

/**
 * Icône météo pilotée par le code WMO retourné par Open-Meteo.
 * @param {{code?: *, size?: number, className?: string, night?: boolean}} props
 */
export default function WeatherIcon({ code, size = 48, className = "", night = false }) {
  const info = describeWeatherCode(code);
  let Icon = ICONS[info.icon];

  if (!Icon) {
    Icon = night ? FALLBACK_ICONS.night : FALLBACK_ICONS.unknown;
  }

  const label = info.label === UNAVAILABLE ? "Donnée météo indisponible" : info.label;

  return (
    <Icon
      size={size}
      className={`weather-icon weather-icon--${info.icon} ${className}`.trim()}
      strokeWidth={1.6}
      role="img"
      aria-label={label}
    />
  );
}

export { UNAVAILABLE };
