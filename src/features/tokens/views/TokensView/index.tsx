"use client";

import { createCrudHooks } from "@/common/services";
import { tokensApiRepository } from "@/common/services/tokens/tokensApiRepository";
import { Token } from "@/common/services/tokens/type";
import { BaseChart, ChartConfig } from "@/features/charts/components/BaseChart";
import { useWallet } from "@/features/portfolio/hooks/useWallet";
import { BaseTable, TableConfig } from "@/features/tables/components/BaseTable";
import { ChainNameMap } from "@/wrappers/Providers/WagmiProvider/config";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

// Generate pastel color for each token
const generateColor = (seed: number) =>
  `hsl(${(seed * 137.508) % 360}, 65%, 60%)`;

export const TokensView = () => {
  const { address, chain } = useWallet();
  const { useMany: useTokens } = createCrudHooks<Token>(tokensApiRepository);

  const repositoryChainKey =
    ChainNameMap[chain.name.toLowerCase()] || "mainnet";

  const { data: tokens, isLoading } = useTokens(
    {
      address,
      chain: repositoryChainKey,
    },
    { enabled: Boolean(address) }
  );

  const tableData = tokens ?? [];

  const tokensTableConfig: TableConfig = {
    columns: [
      {
        id: "token",
        label: "Token",
        render: (_: any, row: Token) => {
          const explorerBase = chain.blockExplorers["default"].url;
          const href = `${explorerBase}/address/${row.address}`;
          return (
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{row.symbol}</span>
              </div>
              <div className="text-xs text-muted-foreground flex flex-col">
                <span>{row.name}</span>
                <Link
                  href={href}
                  target="_blank"
                  className="text-blue-500 hover:underline truncate max-w-[200px]"
                >
                  {row.address.length > 12
                    ? `${row.address.slice(0, 6)}...${row.address.slice(-4)}`
                    : row.address}
                </Link>
              </div>
            </div>
          );
        },
      },
      {
        id: "balance",
        label: "Balance",
        render: (_: any, row: Token) => {
          const balance = Number(row.balance);
          const usdValue = row.price?.USD ? balance * row.price.USD : null;
          return (
            <div className="flex flex-col">
              <span className="font-medium">
                {balance.toFixed(2)} {row.symbol}
              </span>
              {usdValue !== null && (
                <span className="text-xs text-muted-foreground">
                  ${usdValue.toFixed(2)}
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: "price",
        label: "Price (USD)",
        render: (_: any, row: Token) =>
          row.price?.USD ? `$${Number(row.price.USD).toFixed(6)}` : "-",
      },
    ],
    options: {
      sortHeadersEnable: true,
      isFiltersEnable: true,
    },
  };

  const totalValue = tableData.reduce(
    (sum, t) => sum + (t.price?.USD ? Number(t.balance) * t.price.USD : 0),
    0
  );

  const chartData = tableData
    .filter((t) => Number(t.balance) > 0)
    .map((t, index) => {
      const usdValue = t.price?.USD
        ? Number(t.balance) * t.price.USD
        : Number(t.balance);
      const percentage = totalValue ? (usdValue / totalValue) * 100 : 0;
      return {
        name: t.symbol,
        value: Number(usdValue.toFixed(2)),
        color: generateColor(index),
        label: `${t.symbol}: ${percentage.toFixed(1)}%`,
        percentage: Number(percentage.toFixed(2)),
      };
    });

  const tokenBalanceChartConfig: ChartConfig = {
    title: "Token Balance Distribution (USD)",
    chartType: "pie",
    xKey: "name",
    series: chartData.map((t, index) => ({
      key: `value-${t.name}-${index}`,
      label: t.name,
      color: t.color,
    })),
    pieProps: {
      dataKey: "value",
      fill: "",
      label: true,
      nameKey: "name",
      cx: "50%",
      cy: "50%",
      paddingAngle: 5,
      innerRadius: 50,
      outerRadius: 120,
    },
    options: {
      showLegend: true,
      showTooltip: true,
    },
  };

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-semibold mb-4">Tokens</h2>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-64 w-full rounded-md" />
          <div className="space-y-2">
            {[...Array(5)].map((_, idx) => (
              <Skeleton key={idx} className="h-12 w-full rounded-md" />
            ))}
          </div>
        </div>
      ) : (
        <>
          {chartData.length ? (
            <BaseChart config={tokenBalanceChartConfig} data={chartData} />
          ) : null}
          <BaseTable config={tokensTableConfig} data={tableData} />
        </>
      )}
    </div>
  );
};
