// Données de démonstration — à remplacer par votre API.

export const RANGES = ["6 hours", "24 hours", "1 week", "1 month"];

export const STATIONS = [
  { id: 1, name: "New Aura", city: "Grenoble, France", battery: 88, status: "Connected", last: "4 minutes ago", favorite: true },
  { id: 2, name: "Aura - SMCL 2022", city: "Grenoble, France", battery: 90, status: "Connected", last: "a minute ago", favorite: true },
  { id: 3, name: "Aura Desktop", city: "Grenoble, France", battery: 89, status: "Connected", last: "a minute ago", favorite: true },
  { id: 4, name: "Aura-02", city: "Grenoble, France", battery: 95, status: "Connected", last: "a minute ago", favorite: false },
  { id: 5, name: "Aura-03", city: "Lyon, France", battery: 72, status: "Connected", last: "2 minutes ago", favorite: false },
];

export const AIR = {
  co2: 550,
  label: "Very good",
  updated: "4 minutes ago",
  outdoorAqi: 13,
  // Air-score : A..E
  scoreLevel: "D",
  scoreText: "Poor",
  scoreRange: "1000 ppm < CO2 Level < 1500 ppm",
};

export const AIR_SCORE_LEVELS = [
  { key: "A", color: "#0f9d58" },
  { key: "B", color: "#8cc63f" },
  { key: "C", color: "#fbc512" },
  { key: "D", color: "#f08a00" },
  { key: "E", color: "#e8401c" },
];

export const WEATHER = [
  { id: "temperature", title: "Temperature", subtitle: "Room temperature", value: "22.3", unit: "°C", icon: "thermo" },
  { id: "humidity", title: "Humidity", subtitle: "Water vapor concentration in air", value: "38", unit: "%RH", icon: "drop" },
  { id: "pressure", title: "Pressure", subtitle: "atmospheric pressure", value: "996", unit: "hPa", icon: "wind" },
];

export const MORE_INFO = [
  { label: "Best measure of the day", date: "10 Jan 2023 03:46", value: 440, color: "#1fa14a" },
  { label: "Average of the day", value: 521, color: "#1c2a4a" },
  { label: "Worst measure of the day", date: "10 Jan 2023 14:41", value: 1030, color: "#1c2a4a" },
];

export const ICONE = { period: "2 Jan 2023 - 8 Jan 2023", level: 0 };

export const ICONE_LEVELS = [
  { n: 0, color: "#5fb878" },
  { n: 1, color: "#1fcc4a" },
  { n: 2, color: "#2aa890" },
  { n: 3, color: "#fbc512" },
  { n: 4, color: "#f56a10" },
  { n: 5, color: "#e0242b" },
];

// Série CO2 simulée (une mesure toutes les 15 min sur 24h)
export function buildCo2Series(n = 96) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    let v = 560 - 120 * Math.sin(t * Math.PI * 1.1) + (rnd() - 0.5) * 40;
    if (t > 0.72) v += (t - 0.72) * 700;
    return Math.max(380, Math.round(v));
  });
}

export const CO2_TICKS = ["16:00", "19:00", "22:00", "01:00", "04:00", "07:00", "10:00", "13:00"];
