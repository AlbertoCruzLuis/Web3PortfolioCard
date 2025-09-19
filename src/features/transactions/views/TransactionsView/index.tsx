"use client";

import { createCrudHooks } from "@/common/services";
import { Transaction } from "@/common/services/transaction/type";
import { transactionApiRepository } from "@/common/services/transaction/transactionApiRepository";
import { useWallet } from "@/features/portfolio/hooks/useWallet";
import { ChainNameMap } from "@/wrappers/Providers/WagmiProvider/config";
import { BaseTable, TableConfig } from "@/features/tables/components/BaseTable";
import { Badge } from "@/components/ui/badge";

const shorten = (value: string, chars = 6) =>
  value.length > chars * 2
    ? `${value.slice(0, chars)}...${value.slice(-chars)}`
    : value;

const formatEth = (wei: string) => {
  try {
    return (Number(wei) / 1e18).toFixed(4);
  } catch {
    return "0";
  }
};

export const TransactionsView = () => {
  const { address, chain } = useWallet();
  const { useMany: useTransactions } = createCrudHooks<Transaction>(
    transactionApiRepository
  );

  const repositoryChainKey =
    ChainNameMap[chain.name.toLowerCase()] || "mainnet";

  const { data: transactions } = useTransactions(
    {
      from: address,
      chain: repositoryChainKey,
    },
    { enabled: Boolean(address) }
  );

  const transactionsTableConfig: TableConfig<Transaction> = {
    columns: [
      {
        id: "hash",
        label: "Tx Hash",
        render: (value: string, row: Transaction) => (
          <a
            href={`https://${
              repositoryChainKey === "mainnet" ? "" : `${repositoryChainKey}.`
            }etherscan.io/tx/${row.hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline"
          >
            {shorten(value)}
          </a>
        ),
      },
      {
        id: "from",
        label: "From",
        render: (value: string) => shorten(value),
      },
      {
        id: "to",
        label: "To",
        render: (value: string | null) =>
          value ? shorten(value) : "Contract Creation",
      },
      {
        id: "value",
        label: "Value (ETH)",
        render: (value: string) => `${formatEth(value)} ETH`,
      },
      {
        id: "status",
        label: "Status",
        render: (value: "success" | "failed") => (
          <Badge variant={value === "success" ? "outline" : "destructive"}>
            {value}
          </Badge>
        ),
      },
      {
        id: "method",
        label: "Method",
      },
      {
        id: "timestamp",
        label: "Time",
        render: (value: number) => new Date(value * 1000).toLocaleString(),
      },
    ],
    options: {
      sortHeadersEnable: true,
      isFiltersEnable: true,
    },
  };

  const tableData = transactions ?? [];

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-semibold mb-4">Recent Transactions</h2>
      <BaseTable config={transactionsTableConfig} data={tableData} />
    </div>
  );
};
