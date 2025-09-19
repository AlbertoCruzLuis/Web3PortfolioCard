import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  BarChart,
  AreaChart,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface SeriesConfig {
  key: string;
  label?: string;
  color?: string;
  type?: "line" | "bar" | "area";
  yAxisId?: "left" | "right";
}

interface AxisConfig {
  label?: string;
}

export interface ChartConfig {
  title?: string;
  chartType: "line" | "bar" | "area" | "composed" | "funnel" | "pie";
  xKey: string;
  series: SeriesConfig[];
  axis?: {
    x?: AxisConfig;
    y?: {
      left?: AxisConfig;
      right?: AxisConfig;
    };
  };
  options?: {
    showLegend?: boolean;
    showTooltip?: boolean;
    showGrid?: boolean;
    tooltipExtraData?: string[];
    tooltipLabels?: Record<string, string>;
    enableScroll?: boolean;
    barWidth?: number;
    height?: number;
    formatXAxisDates?: boolean;
  };
  pieProps?: {
    dataKey: string;
    nameKey: string;
    cx: string;
    cy: string;
    paddingAngle: number;
    innerRadius: number;
    outerRadius: number;
    fill: string;
    label: boolean;
  };
}

interface BaseChartProps {
  config: ChartConfig;
  data: Record<string, any>[];
}

const calculateMinMaxByAxis = (
  data: Record<string, any>[],
  series: SeriesConfig[],
  axisId: "left" | "right"
) => {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;

  const filteredSeries = series?.filter(
    (s) => (s.yAxisId || "left") === axisId
  );

  data.forEach((item) => {
    filteredSeries?.forEach((s) => {
      const value = item[s.key];
      if (typeof value === "number") {
        if (value < min) min = value;
        if (value > max) max = value;
      }
    });
  });

  if (min === Number.POSITIVE_INFINITY) min = 0;
  if (max === Number.NEGATIVE_INFINITY) max = 100;

  return { min, max };
};

const getPercentChange = (
  data: Record<string, any>[],
  series: SeriesConfig[],
  axisId: "left" | "right"
) => {
  const filteredSeries = series?.filter(
    (s) => (s.yAxisId || "left") === axisId
  );

  if (!data || data.length < 2 || filteredSeries.length === 0)
    return { change: 0, lastValue: 0 };

  let previousSum = 0;
  let currentSum = 0;

  filteredSeries.forEach((s) => {
    const secondLast = data[data.length - 2]?.[s.key];
    const last = data[data.length - 1]?.[s.key];

    if (typeof secondLast === "number") previousSum += secondLast;
    if (typeof last === "number") currentSum += last;
  });

  if (previousSum === 0) return { change: 0, lastValue: 0 };

  const change = ((currentSum - previousSum) / previousSum) * 100;
  return { change, lastValue: currentSum };
};

export const BaseChart: React.FC<BaseChartProps> = ({ config, data }) => {
  const {
    chartType,
    xKey,
    series,
    axis,
    title,
    options = {},
    pieProps = {},
  } = config;

  const chartTypeMap = {
    line: LineChart,
    bar: BarChart,
    area: AreaChart,
    composed: ComposedChart,
  };

  const ChartComponent = chartTypeMap[chartType] || ComposedChart;

  const formatXAxisLabel = (tickItem: string | number) => {
    if (!options.formatXAxisDates) return tickItem;

    const monthNames = [
      "JAN",
      "FEB",
      "MAR",
      "APR",
      "MAY",
      "JUN",
      "JUL",
      "AUG",
      "SEP",
      "OCT",
      "NOV",
      "DEC",
    ];

    if (typeof tickItem === "number") {
      const date = new Date(tickItem);
      const month = monthNames[date.getMonth()];
      const year = String(date.getFullYear()).slice(-2);
      return `${month} ${year}`; // Ej: "JUN 25"
    }

    // Match YYYY-MM
    const yearMonthMatch = tickItem.match(/^(\d{4})-(\d{2})$/);
    if (yearMonthMatch) {
      const year = parseInt(yearMonthMatch[1], 10);
      const month = parseInt(yearMonthMatch[2], 10);
      return `${monthNames[month - 1]} ${String(year).slice(-2)}`; // e.g., "JUN 25"
    }

    // Match full date YYYY-MM-DD → convert to DD-MM
    const fullDateMatch = tickItem.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (fullDateMatch) {
      const day = fullDateMatch[3];
      const month = fullDateMatch[2];
      return `${day}-${month}`;
    }

    return tickItem;
  };

  const formatXAxisOrigin = (data: any) => {
    return `${data?.origin}${data?.city ? ` (${data?.city})` : ""}`;
  };

  const calculateChartWidth = () => {
    if (!options.enableScroll) return "100%";

    const minWidth = 800;
    const barWidth = options.barWidth || 60;
    const calculatedWidth = Math.max(minWidth, data.length * barWidth);

    return calculatedWidth;
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0]?.payload;

      let formattedLabel = label;

      if (options.formatXAxisDates) {
        formattedLabel = formatXAxisLabel(label);
      }

      if (options.formatXAxisOrigin) {
        formattedLabel = formatXAxisOrigin(data);
      }

      return (
        <div className="bg-white p-3 border border-gray-300 rounded-md shadow-lg">
          <p className="font-semibold text-gray-800 mb-2">
            {`${formattedLabel}`}
          </p>

          {payload?.map((entry, index) => (
            <p
              key={index}
              className="text-sm mb-1"
              style={{ color: entry.color }}
            >
              {`${entry.name}: ${entry.value}`}
            </p>
          ))}

          {options.tooltipExtraData?.map(
            (key) =>
              data[key] !== undefined && (
                <p key={key} className="text-sm text-gray-600 mt-1">
                  {`${options.tooltipLabels?.[key]?.title || key}: ${
                    data[key]
                  } ${options.tooltipLabels?.[key]?.format}`}
                </p>
              )
          )}
        </div>
      );
    }
    return null;
  };

  const renderSeries = () => {
    return series?.map((s) => {
      const commonProps = {
        dataKey: s.key,
        stroke: s.color || "#8884d8",
        fill: s.color || "#8884d8",
        name: s.label || s.key,
        yAxisId: s.yAxisId || "left",
      };

      const type = s.type || chartType;

      switch (type) {
        case "line":
          return <Line key={s.key} {...commonProps} dot={false} />;
        case "bar":
          return (
            <Bar
              key={s.key}
              {...commonProps}
              maxBarSize={options.barWidth || 50}
            />
          );
        case "area":
          return <Area key={s.key} {...commonProps} type="monotone" />;
        default:
          return null;
      }
    });
  };

  const renderLegendItems = () => (
    <div className="flex justify-center gap-4 flex-wrap mb-2">
      {series?.map((s) => (
        <div key={s.key} className="flex items-center gap-2">
          <div
            className="w-4 h-2 rounded"
            style={{ backgroundColor: s.color || "#8884d8" }}
          />
          <span className="text-sm text-gray-700">{s.label || s.key}</span>
        </div>
      ))}
    </div>
  );

  const renderCustomLabel = (props) => {
    const { x, y, width, height, value } = props;
    const cx = x + width / 2;
    const cy = y + height / 2 - 10;

    return (
      <text
        x={cx}
        y={cy}
        fill="#fff"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={12}
        fontWeight="bold"
      >
        {`${value}`}
      </text>
    );
  };

  const renderLeftLabel = (props) => {
    const { x, y, width, height, value } = props;
    const cx = x + width / 2;
    const cy = y + height / 2 + 10;

    return (
      <text
        x={cx}
        y={cy}
        fill="#fff"
        stroke="#000"
        strokeWidth={0.1}
        textAnchor="middle"
        dominantBaseline="top"
        fontSize={12}
      >
        {value}
      </text>
    );
  };

  const chartWidth = calculateChartWidth();
  const containerStyle = options.enableScroll
    ? {
        overflowX: "auto" as const,
        overflowY: "hidden" as const,
        width: "100%",
      }
    : {};

  const { min: leftMin, max: leftMax } = calculateMinMaxByAxis(
    data,
    series,
    "left"
  );
  const { min: rightMin, max: rightMax } = calculateMinMaxByAxis(
    data,
    series,
    "right"
  );

  const marginRatios = { left: 0.2, right: 4 };

  const leftRange = leftMax || 1;
  const rightRange = rightMax - rightMin || 1;

  const leftDomain = [
    0,
    Math.ceil((leftMax ?? 0) + leftRange * marginRatios.left),
  ];

  const rightDomain = [
    0,
    Math.ceil((rightMax ?? 0) + rightRange * marginRatios.right),
  ];

  const isChartWithAxis =
    chartType === "composed" ||
    chartType === "area" ||
    chartType === "bar" ||
    chartType === "line";

  const { change, lastValue } = getPercentChange(data, series, "left");

  return (
    <div className="p-4 bg-white rounded-md shadow-md">
      {!options?.headerWithPercentChange && title && (
        <h3 className="font-semibold text-center mb-2">{title}</h3>
      )}
      {options?.headerWithPercentChange && (
        <div className="flex items-center justify-between mb-4">
          {title && <h3 className="font-semibold text-center mb-2">{title}</h3>}
          <div className="flex flex-col items-end">
            <span className="font-medium">{lastValue}%</span>
            <span
              className={`text-xs ${
                change > 0
                  ? "text-green-500"
                  : change < 0
                  ? "text-red-500"
                  : "text-gray-500"
              }`}
            >
              {change.toFixed(2)}%
            </span>
          </div>
        </div>
      )}
      {options.showLegend && chartType !== "funnel" && renderLegendItems()}
      <div style={containerStyle}>
        <ResponsiveContainer width={chartWidth} height={options?.height ?? 320}>
          {isChartWithAxis && (
            <ChartComponent data={data}>
              {options.showGrid && <CartesianGrid strokeDasharray="3 3" />}
              {axis?.x && (
                <XAxis
                  dataKey={xKey}
                  tickFormatter={formatXAxisLabel}
                  label={
                    axis?.x?.label
                      ? {
                          value: axis.x.label,
                          position: "insideBottom",
                          offset: -5,
                        }
                      : undefined
                  }
                />
              )}
              {axis?.y?.left && (
                <YAxis
                  yAxisId="left"
                  label={
                    axis?.y?.left?.label
                      ? {
                          value: axis.y.left.label,
                          angle: -90,
                          position: "insideLeft",
                        }
                      : undefined
                  }
                  domain={leftDomain}
                />
              )}

              {axis?.y?.right && (
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  label={
                    axis?.y?.right?.label
                      ? {
                          value: axis.y.right.label,
                          angle: 90,
                          position: "insideRight",
                        }
                      : undefined
                  }
                  domain={rightDomain}
                />
              )}
              {options.showTooltip && <Tooltip content={<CustomTooltip />} />}
              {renderSeries()}
            </ChartComponent>
          )}
          {chartType === "pie" && (
            <PieChart width={400} height={400}>
              <Pie data={data} {...pieProps}>
                {series.map(({ color }, index) => (
                  <Cell key={`cell-${index}`} fill={color} />
                ))}
              </Pie>
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
