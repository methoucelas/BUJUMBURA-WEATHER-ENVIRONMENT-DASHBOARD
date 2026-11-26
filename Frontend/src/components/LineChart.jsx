import { useEffect, useId, useMemo, useRef, useState } from "react";
import { EmptyState } from "./StateBlock";
import { UNAVAILABLE } from "../utils/weatherCodes";

const PAD = { top: 16, right: 14, bottom: 30, left: 52 };

function niceNumber(range, round) {
  if (!Number.isFinite(range) || range <= 0) return 1;
  const exponent = Math.floor(Math.log10(range));
  const fraction = range / Math.pow(10, exponent);
  let niceFraction;
  if (round) {
    niceFraction = fraction < 1.5 ? 1 : fraction < 3 ? 2 : fraction < 7 ? 5 : 10;
  } else {
    niceFraction = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  }
  return niceFraction * Math.pow(10, exponent);
}

/** Échelle "ronde" avec un pas lisible, calée sur `tickCount` graduations. */
function niceScale(min, max, tickCount = 5) {
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const step = niceNumber(niceNumber(max - min, false) / (tickCount - 1), true);
  return {
    min: Math.floor(min / step) * step,
    max: Math.ceil(max / step) * step,
    step,
  };
}

/**
 * Courbe / aire SVG générique utilisée par tous les graphiques du tableau de bord.
 *
 * @param {object} props
 * @param {Array<{iso: string, value: number|null}>} props.data série horaire
 * @param {string} props.unit unité affichée sur l'axe des ordonnées
 * @param {string} props.color couleur de la courbe
 * @param {(v:number)=>string} props.formatValue mise en forme des valeurs
 * @param {(iso:string)=>string} props.formatTick mise en forme des abscisses
 * @param {number} props.height hauteur en pixels
 * @param {number} [props.fixedMin] borne basse forcée (ex. 0)
 * @param {number} [props.fixedMax] borne haute forcée (ex. 100)
 */
export default function LineChart({
  data = [],
  unit = "",
  color = "#16b34a",
  formatValue = (v) => String(v),
  formatTick = (iso) => iso,
  height = 260,
  fixedMin,
  fixedMax,
  emptyLabel = UNAVAILABLE,
  ariaLabel = "Graphique",
  formatTooltip,
}) {
  const containerRef = useRef(null);
  const gradientId = useId();
  const [width, setWidth] = useState(0);
  const [hoverIndex, setHoverIndex] = useState(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;

    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect?.width ?? 0;
      setWidth((prev) => (Math.abs(prev - next) > 1 ? next : prev));
    });
    observer.observe(element);
    setWidth(element.getBoundingClientRect().width);
    return () => observer.disconnect();
  }, []);

  const valid = useMemo(
    () => data.filter((d) => d && typeof d.value === "number" && Number.isFinite(d.value)),
    [data],
  );

  if (valid.length === 0) {
    return (
      <div className="chart chart--empty" style={{ minHeight: height }}>
        <EmptyState title={emptyLabel} message="Aucune valeur exploitable dans la série reçue." />
      </div>
    );
  }

  const values = valid.map((d) => d.value);
  const dataMin = Math.min(...values);
  const dataMax = Math.max(...values);

  const scale =
    fixedMin !== undefined && fixedMax !== undefined
      ? { min: fixedMin, max: fixedMax, step: (fixedMax - fixedMin) / 4 }
      : niceScale(
          fixedMin !== undefined ? fixedMin : dataMin,
          fixedMax !== undefined ? fixedMax : dataMax,
          5,
        );

  const innerWidth = Math.max(0, width - PAD.left - PAD.right);
  const innerHeight = Math.max(0, height - PAD.top - PAD.bottom);
  const span = scale.max - scale.min || 1;

  const count = data.length;
  const xAt = (index) => PAD.left + (count <= 1 ? innerWidth / 2 : (index / (count - 1)) * innerWidth);
  const yAt = (value) => PAD.top + innerHeight - ((value - scale.min) / span) * innerHeight;

  // Segments continus (les valeurs nulles/absentes interrompent la courbe).
  const segments = [];
  let current = [];
  data.forEach((point, index) => {
    if (point && Number.isFinite(point.value)) {
      current.push({ index, value: point.value });
    } else if (current.length > 0) {
      segments.push(current);
      current = [];
    }
  });
  if (current.length > 0) segments.push(current);

  const linePath = (segment) =>
    segment
      .map((p, i) => `${i === 0 ? "M" : "L"}${xAt(p.index).toFixed(2)},${yAt(p.value).toFixed(2)}`)
      .join(" ");

  const areaPath = (segment) => {
    if (segment.length < 2) return "";
    const first = segment[0];
    const last = segment[segment.length - 1];
    return (
      `${linePath(segment)} ` +
      `L${xAt(last.index).toFixed(2)},${(PAD.top + innerHeight).toFixed(2)} ` +
      `L${xAt(first.index).toFixed(2)},${(PAD.top + innerHeight).toFixed(2)} Z`
    );
  };

  // Graduations ordonnées.
  const yTicks = [];
  for (let v = scale.min; v <= scale.max + scale.step / 2; v += scale.step) {
    yTicks.push(Number(v.toFixed(6)));
    if (yTicks.length > 12) break;
  }

  // Graduations abscisses : ~6 labels régulièrement espacés.
  const tickCount = Math.min(6, count);
  const xTickIndexes = [];
  for (let i = 0; i < tickCount; i++) {
    xTickIndexes.push(Math.round((i / Math.max(1, tickCount - 1)) * (count - 1)));
  }
  const uniqueXIndexes = [...new Set(xTickIndexes)];

  const handleMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    if (count <= 1 || innerWidth <= 0) return;
    const ratio = (x - PAD.left) / innerWidth;
    const index = Math.round(ratio * (count - 1));
    setHoverIndex(Math.min(count - 1, Math.max(0, index)));
  };

  const hovered = hoverIndex !== null ? data[hoverIndex] : null;
  const hoveredValid = hovered && Number.isFinite(hovered.value);
  const tooltipLeft = hoveredValid ? Math.min(Math.max(xAt(hoverIndex), 70), width - 70) : 0;

  return (
    <div className="chart" ref={containerRef} style={{ height }}>
      {width > 0 && (
        <>
          <svg
            width={width}
            height={height}
            role="img"
            aria-label={ariaLabel}
            onMouseMove={handleMove}
            onMouseLeave={() => setHoverIndex(null)}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity="0.30" />
                <stop offset="100%" stopColor={color} stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Grille horizontale + axe des ordonnées */}
            {yTicks.map((tick) => {
              const y = yAt(tick);
              if (y < PAD.top - 1 || y > PAD.top + innerHeight + 1) return null;
              return (
                <g key={`y-${tick}`}>
                  <line
                    x1={PAD.left}
                    x2={PAD.left + innerWidth}
                    y1={y}
                    y2={y}
                    stroke="#e5e9f0"
                    strokeWidth="1"
                  />
                  <text x={PAD.left - 8} y={y + 4} textAnchor="end" className="chart__ylabel">
                    {formatValue(tick)}
                  </text>
                </g>
              );
            })}

            {/* Axe des abscisses */}
            <line
              x1={PAD.left}
              x2={PAD.left + innerWidth}
              y1={PAD.top + innerHeight}
              y2={PAD.top + innerHeight}
              stroke="#c9d1de"
              strokeWidth="1"
            />
            {uniqueXIndexes.map((index) => (
              <text
                key={`x-${index}`}
                x={xAt(index)}
                y={PAD.top + innerHeight + 18}
                textAnchor="middle"
                className="chart__xlabel"
              >
                {formatTick(data[index]?.iso)}
              </text>
            ))}

            {unit && (
              <text x={PAD.left - 40} y={PAD.top - 4} className="chart__unit">
                {unit}
              </text>
            )}

            {/* Courbe */}
            {segments.map((segment, i) => (
              <g key={`seg-${i}`}>
                {segment.length > 1 && (
                  <path d={areaPath(segment)} fill={`url(#${gradientId})`} />
                )}
                <path
                  d={linePath(segment)}
                  fill="none"
                  stroke={color}
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </g>
            ))}

            {/* Point survolé */}
            {hoveredValid && (
              <g>
                <line
                  x1={xAt(hoverIndex)}
                  x2={xAt(hoverIndex)}
                  y1={PAD.top}
                  y2={PAD.top + innerHeight}
                  stroke={color}
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <circle
                  cx={xAt(hoverIndex)}
                  cy={yAt(hovered.value)}
                  r="5"
                  fill="#fff"
                  stroke={color}
                  strokeWidth="3"
                />
              </g>
            )}
          </svg>

          {hoveredValid && (
            <div className="chart__tooltip" style={{ left: tooltipLeft, top: 8 }} aria-hidden="true">
              <strong>{formatValue(hovered.value)}</strong>
              <span>{formatTooltip ? formatTooltip(hovered.iso) : formatTick(hovered.iso)}</span>
            </div>
          )}
        </>
      )}
      {width === 0 && <div style={{ height }} aria-hidden="true" />}
    </div>
  );
}
