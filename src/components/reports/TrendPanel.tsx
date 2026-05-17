import type { ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';
import { CardPill, ChartCard } from './ChartCard';
import {
  TrendChart,
  type TrendChartPoint,
  type TrendSeries,
} from './TrendChart';
import { CHART_COLORS } from './ChartColors';

interface TrendPanelProps {
  title: string;
  description?: string;
  rangeLabel?: string;
  headerRight?: ReactNode;
  data: TrendChartPoint[];
  series: TrendSeries[];
  totalKey?: string;
  valueNoun: string;
  isLoading?: boolean;
  height?: number;
}

/**
 * Reusable trend panel combining ChartCard, series legend, TrendChart, and peak/total summary footer.
 */
export function TrendPanel({
  title,
  description,
  rangeLabel,
  headerRight,
  data,
  series,
  totalKey,
  valueNoun,
  isLoading = false,
  height = 300,
}: TrendPanelProps) {
  const getPointTotal = (point: TrendChartPoint) => {
    if (totalKey && point[totalKey] !== undefined) {
      return Number(point[totalKey] ?? 0);
    }
    return series.reduce((acc, s) => acc + Number(point[s.key] ?? 0), 0);
  };

  const totalVolume = data.reduce((sum, point) => sum + getPointTotal(point), 0);

  const peakPoint = data.reduce<TrendChartPoint | null>((best, point) => {
    const val = getPointTotal(point);
    if (!best || val > getPointTotal(best)) {
      return point;
    }
    return best;
  }, null);

  return (
    <ChartCard
      title={title}
      description={description}
      badge={rangeLabel ? <CardPill>{rangeLabel}</CardPill> : undefined}
      headerRight={
        headerRight ?? (
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
            {series.map((item, idx) => (
              <span key={item.key} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor:
                      item.color ??
                      (idx === 0 ? CHART_COLORS.primary : CHART_COLORS.emerald),
                  }}
                />
                {item.label}
              </span>
            ))}
          </div>
        )
      }
      bleed
      footer={
        !isLoading && data.length > 0 ? (
          <>
            {series.length > 1 ? (
              series.map((item, idx) => {
                const seriesTotal = data.reduce(
                  (sum, point) => sum + Number(point[item.key] ?? 0),
                  0
                );
                const color =
                  item.color ??
                  (idx === 0 ? CHART_COLORS.primary : CHART_COLORS.rose);
                return (
                  <span
                    key={item.key}
                    className="inline-flex items-center gap-1.5"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    {item.label}:{' '}
                    <span className="font-semibold text-slate-800">
                      {seriesTotal}
                    </span>
                  </span>
                );
              })
            ) : (
              <span>
                Total {valueNoun}:{' '}
                <span className="font-semibold text-slate-800">
                  {totalVolume}
                </span>
              </span>
            )}
            {peakPoint && (
              <span className="sm:ml-auto">
                Peak:{' '}
                <span className="font-semibold text-slate-800">
                  {peakPoint.label}
                </span>{' '}
                ({getPointTotal(peakPoint)})
              </span>
            )}
          </>
        ) : undefined
      }
    >
      {isLoading ? (
        <div
          className="flex items-center justify-center text-sm text-slate-500"
          style={{ height }}
        >
          <span className="inline-flex items-center gap-2">
            <LoaderCircle size={16} className="animate-spin text-primary" />
            Loading trend data...
          </span>
        </div>
      ) : data.length === 0 ? (
        <div
          className="flex items-center justify-center text-sm text-slate-400"
          style={{ height }}
        >
          No trend data available for the selected date range.
        </div>
      ) : (
        <TrendChart data={data} series={series} height={height} />
      )}
    </ChartCard>
  );
}
