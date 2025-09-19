"use client";

import { AddressInput } from "@/features/portfolio/components/AddressInput";
import { ChainSelector } from "@/features/portfolio/components/ChainSelector";
import { PropsWithChildren } from "react";
import { CustomTabs } from "@/features/portfolio/components/CustomTabs";
import { useBalance } from "wagmi";
import { useWallet } from "@/features/portfolio/hooks/useWallet";
import { MetricCard } from "@/features/charts/components/MetricCard";
import { formatUnits } from "viem";
import { Skeleton } from "@/components/ui/skeleton";

export const PortfolioLayout = ({ children }: PropsWithChildren) => {
  const { address, chain } = useWallet();
  const { data, isLoading } = useBalance({
    address,
    chainId: chain.id,
    enabled: Boolean(address && chain.id),
    watch: true,
  });

  return (
    <div className="space-y-6 p-6 bg-gradient-to-b from-blue-50 to-white rounded-2xl shadow-sm">
      <h1 className="text-2xl font-bold text-blue-700 tracking-tight">
        Portfolio
      </h1>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <AddressInput />
        </div>
        <div className="w-full md:w-64">
          <ChainSelector />
        </div>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {isLoading ? (
          <>
            <Skeleton className="h-20 w-full rounded-md" />
          </>
        ) : (
          <MetricCard
            title="Balance"
            value={
              data
                ? parseFloat(formatUnits(data.value, data.decimals)).toFixed(6)
                : "0"
            }
            format={data?.symbol ?? ""}
          />
        )}
      </section>

      <div className="p-4">
        <CustomTabs />
      </div>

      <div className="mt-4">{children}</div>
    </div>
  );
};
