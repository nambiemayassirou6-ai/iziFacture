/**
 * Graphique de revenus simple (SVG) alimenté par les données serveur.
 */
export type RevenuePoint = { label: string; value: number };

export function RevenueChart({ data }: { data: RevenuePoint[] }) {
  const monthly = data;
  const max = Math.max(1, ...monthly.map((m) => m.value));
  const width = 640;
  const height = 240;
  const pad = { top: 20, right: 20, bottom: 32, left: 52 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const barW = innerW / monthly.length - 24;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(max * t));

  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-ink-900">Revenus</h2>
          <p className="text-sm text-ink-500">Montants facturés sur les 6 derniers mois</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-600">
          <span className="h-2 w-2 rounded-full bg-brand-500" />
          Facturé (FCFA)
        </div>
      </div>

      <div className="mt-5 w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[520px] w-full" role="img" aria-label="Graphique des revenus mensuels">
          {/* Grid lines */}
          {yTicks.map((tick, tickIndex) => {
            const y = pad.top + innerH - (tick / max) * innerH;
            return (
              <g key={`tick-${tickIndex}`}>
                <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke="#e8ebf0" strokeDasharray="4 4" />
                <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#8a97aa">
                  {tick === 0 ? "0" : `${Math.round(tick / 1000)}k`}
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {monthly.map((m, i) => {
            const barH = (m.value / max) * innerH;
            const x = pad.left + i * (innerW / monthly.length) + (innerW / monthly.length - barW) / 2;
            const y = pad.top + innerH - barH;
            const isLast = i === monthly.length - 1;
            return (
              <g key={`bar-${m.label}-${i}`}>
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={barH}
                  rx={8}
                  fill={isLast ? "#0b8a67" : "#bfead8"}
                />
                <text x={x + barW / 2} y={height - 6} textAnchor="middle" fontSize="11" fill="#6b7a90">
                  {m.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
