export interface MetricCardProps {
  title: string;
  value: number;
  format?: string;
  percentChange?: number;
}

export const MetricCard = ({
  title,
  value,
  format,
  percentChange,
}: MetricCardProps) => {
  const valueWithFormat = `${value} ${format ? format : ""}`;

  const changeColor =
    percentChange !== undefined
      ? percentChange >= 0
        ? "text-green-600"
        : "text-red-600"
      : "";

  return (
    <div className="flex flex-col items-center justify-center bg-white shadow rounded-lg p-4">
      <span className="text-sm font-medium text-gray-500">{title}</span>
      <p className="mt-1 text-2xl font-semibold text-gray-900">
        {valueWithFormat}
      </p>
      {percentChange !== undefined && (
        <span className={`mt-1 text-sm font-semibold ${changeColor}`}>
          {percentChange > 0 ? "+" : ""}
          {percentChange}%
        </span>
      )}
    </div>
  );
};
