import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CHART_AXIS, CHART_COLORS } from './ChartColors';

export interface TrendChartPoint {
  label: string;
  [key: string]: string | number;
}

export interface TrendSeries {
  key: string;
  label: string;
  color?: string;
}

interface TrendChartProps {
  data: TrendChartPoint[];
  series: TrendSeries[];
  height?: number;
  tickInterval?: number | 'preserveStartEnd';
}

interface TooltipPayloadEntry {
  dataKey?: string;
  name?: string;
  value?: number;
  color?: string;
  payload?: TrendChartPoint;
}

function TrendTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const title = payload[0]?.payload?.label || label || '';

  return (
    <div className="pointer-events-none min-w-[150px] rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-xs shadow-lg">
      <p className="font-bold text-slate-900">{title}</p>
      <div className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <div
            key={String(entry.dataKey ?? entry.name)}
            className="flex items-center justify-between gap-4"
          >
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color ?? CHART_COLORS.primary }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-slate-900">
              {entry.value ?? 0}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Reusable single- or multi-series line trend chart powered by Recharts.
 */
export function TrendChart({
  data,
  series,
  height = 280,
  tickInterval = 'preserveStartEnd',
}: TrendChartProps) {
  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 12, right: 20, bottom: 0, left: 0 }}>
          <CartesianGrid
            stroke={CHART_AXIS.grid}
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: CHART_AXIS.tick }}
            axisLine={{ stroke: CHART_AXIS.grid }}
            tickLine={false}
            tickMargin={10}
            minTickGap={20}
            interval={tickInterval}
            padding={{ left: 12, right: 12 }}
          />
          <YAxis
            tick={{ fontSize: 12, fill: CHART_AXIS.tick }}
            axisLine={false}
            tickLine={false}
            tickMargin={8}
            width={36}
            allowDecimals={false}
            domain={[0, (dataMax: number) => Math.max(dataMax + 1, 3)]}
          />
          <Tooltip
            cursor={{ stroke: CHART_AXIS.cursor, strokeDasharray: '3 3' }}
            content={<TrendTooltip />}
          />
          {series.map((item, idx) => {
            const color =
              item.color ??
              (idx === 0 ? CHART_COLORS.primary : CHART_COLORS.emerald);
            return (
              <Line
                key={item.key}
                type="monotone"
                dataKey={item.key}
                name={item.label}
                stroke={color}
                strokeWidth={2.5}
                dot={false}
                activeDot={{
                  r: 5,
                  fill: color,
                  stroke: '#ffffff',
                  strokeWidth: 2,
                }}
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
