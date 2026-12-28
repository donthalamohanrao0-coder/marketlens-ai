"use client";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from "recharts";

const ACCENT = "#4f46e5", OTHER = "#94a3b8", GRID = "#e5e7eb", INK = "#475569";
// Status colours always appear next to their severity name, never alone.
const SEVERITY: Record<string, string> = { Critical: "#991b1b", High: "#dc2626", Medium: "#d97706", Low: "#64748b", Informational: "#94a3b8" };
const tick = { fontSize: 12, fill: INK };

// Print pages need a fixed size because there is no resize observer pass before printing.
function Box({ height, print, children }: { height: number; print?: boolean; children: React.ReactElement<{ width?: number; height?: number }> }) {
  return <ResponsiveContainer width={print ? 640 : "100%"} height={height} initialDimension={{ width: 320, height }}>{children}</ResponsiveContainer>;
}

export function SeverityChart({ data, print }: { data: { name: string; count: number }[]; print?: boolean }) {
  if (print) return <ul className="text-sm">{data.map((d) => <li key={d.name} className="flex gap-2"><span className="w-28">{d.name}</span><span style={{ width: d.count * 24, background: SEVERITY[d.name] }} className="my-1 rounded-r" /><b>{d.count}</b></li>)}</ul>;
  return (
    <Box height={190}>
      <BarChart data={data} layout="vertical" margin={{ right: 28 }}>
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis type="category" dataKey="name" width={90} tick={tick} tickLine={false} axisLine={false} />
        <Tooltip cursor={{ fill: "#f1f5f9" }} />
        <Bar dataKey="count" name="Issues" radius={[0, 4, 4, 0]} barSize={18} isAnimationActive={false}>
          {data.map((d) => <Cell key={d.name} fill={SEVERITY[d.name]} />)}
          <LabelList dataKey="count" position="right" fontSize={12} fill={INK} />
        </Bar>
      </BarChart>
    </Box>
  );
}

export function PriceChart({ data, currency, print }: { data: { name: string; value: number; target: boolean }[]; currency: string; print?: boolean }) {
  const fmt = (v: unknown) => `${currency} ${v}`;
  const rows = [...data].sort((a, b) => a.value - b.value);
  return (
    <>
      <Box height={rows.length * 34 + 20} print={print}>
        <BarChart data={rows} layout="vertical" margin={{ right: 70 }}>
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="name" width={150} tick={tick} tickLine={false} axisLine={false} />
          <Tooltip formatter={(v) => fmt(v)} cursor={{ fill: "#f1f5f9" }} />
          <Bar dataKey="value" name="Price" radius={[0, 4, 4, 0]} barSize={16} isAnimationActive={false}>
            {rows.map((d) => <Cell key={d.name} fill={d.target ? ACCENT : OTHER} />)}
            <LabelList dataKey="value" position="right" formatter={fmt} fontSize={12} fill={INK} />
          </Bar>
        </BarChart>
      </Box>
      <p className="text-xs text-muted">Indigo: this business. Grey: others.</p>
    </>
  );
}

export function PositioningChart({ points, xAxis, yAxis, print }: { points: { company: string; x: number; y: number; isTarget: boolean }[]; xAxis: string; yAxis: string; print?: boolean }) {
  // Companies sharing a position share one label so names never overlap.
  const merged = Object.values(points.reduce<Record<string, { x: number; y: number; company: string; isTarget: boolean }>>((acc, p) => {
    const k = `${p.x},${p.y}`;
    acc[k] = acc[k] ? { ...acc[k], company: `${acc[k].company}, ${p.company}`, isTarget: acc[k].isTarget || p.isTarget } : { ...p };
    return acc;
  }, {}));
  return (
    <Box height={340} print={print}>
      <ScatterChart margin={{ top: 20, right: 60, bottom: 24, left: 8 }}>
        <CartesianGrid stroke={GRID} />
        <XAxis type="number" dataKey="x" domain={[0.5, 5.5]} ticks={[1, 2, 3, 4, 5]} tick={tick} name={xAxis} label={{ value: `${xAxis} →`, position: "bottom", ...tick }} />
        <YAxis type="number" dataKey="y" domain={[0.5, 5.5]} ticks={[1, 2, 3, 4, 5]} tick={tick} name={yAxis} label={{ value: yAxis, angle: -90, position: "insideLeft", ...tick }} />
        <Tooltip cursor={{ strokeDasharray: "3 3" }} />
        <Scatter data={merged} isAnimationActive={false}>
          {merged.map((p) => <Cell key={p.company} fill={p.isTarget ? ACCENT : OTHER} />)}
          <LabelList dataKey="company" position="top" fontSize={12} fill={INK} />
        </Scatter>
      </ScatterChart>
    </Box>
  );
}
