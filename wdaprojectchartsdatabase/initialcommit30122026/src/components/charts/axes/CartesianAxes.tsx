'use client';

interface YAxisProps {
  ticks: number[];
  scale: (value: number) => number;
  width: number;
  format: (value: number) => string;
  showZeroLine?: boolean;
}

export function HorizontalGridAndYAxis({
  ticks,
  scale,
  width,
  format,
  showZeroLine = false,
}: YAxisProps) {
  return (
    <g aria-hidden="true">
      {ticks.map((tick) => {
        const y = scale(tick);
        const isZero = showZeroLine && tick === 0;
        return (
          <g key={tick} transform={`translate(0,${y})`}>
            <line
              x1={0}
              x2={width}
              stroke={isZero ? 'var(--chart-axis)' : 'var(--chart-grid)'}
              strokeWidth={isZero ? 1.3 : 1}
            />
            <text
              x={-8}
              dy="0.32em"
              textAnchor="end"
              fontSize="11"
              fill="var(--chart-text)"
              className="tabular-nums"
            >
              {format(tick)}
            </text>
          </g>
        );
      })}
    </g>
  );
}

interface XAxisProps {
  ticks: number[];
  scale: (value: number) => number;
  height: number;
  format?: (value: number) => string;
}

export function NumericXAxis({ ticks, scale, height, format = (v) => String(Math.round(v)) }: XAxisProps) {
  return (
    <g transform={`translate(0,${height})`} aria-hidden="true">
      <line x1={0} x2="100%" stroke="var(--chart-axis)" strokeWidth={1} />
      {ticks.map((tick) => (
        <g key={tick} transform={`translate(${scale(tick)},0)`}>
          <line y2={5} stroke="var(--chart-axis)" />
          <text
            y={18}
            textAnchor="middle"
            fontSize="11"
            fill="var(--chart-text)"
            className="tabular-nums"
          >
            {format(tick)}
          </text>
        </g>
      ))}
    </g>
  );
}
