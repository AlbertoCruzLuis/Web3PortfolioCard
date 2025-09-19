import {
  CHAIN_KEY_MAP,
  config,
  publicClients,
} from "@/wrappers/Providers/WagmiProvider/config";
import { Address, formatUnits, PublicClient } from "viem";
import { erc20Abi } from "viem";
import { readContracts } from "wagmi/actions";
import coinsJson from "@/app/api/coins/coins.json";
import { Repository } from "@/common/api/repository/Repository";
import { Token } from "./type";

interface TokenMeta {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  price: {
    USD: number;
    BTC: number;
    ETH: number;
  };
}

const getTokenAddressesOfCoin = (slug: string, chainKey: string) => {
  const coin = coinsJson.data.find((c) => c.key === slug);
  if (!coin || !coin.tokens) return [];
  return coin.tokens
    .filter((t: any) => t.platformKey === chainKey.toLowerCase())
    .map((t: any) => ({
      address: t.address,
      symbol: coin.symbol,
      name: coin.name,
      decimals: t.decimals ?? 18,
      price: coin.price,
    }));
};

export class TokensApiRepository implements Repository<Token, number, {}> {
  private clients: Record<number, PublicClient> = publicClients;

  constructor(private batchSize: number = 50) {}

  private async fetchTokenBalances(
    address: Address,
    chainKey: string
  ): Promise<Token[]> {
    const tokenList: TokenMeta[] = coinsJson.data
      .flatMap((coin) => getTokenAddressesOfCoin(coin.key, chainKey))
      .slice(0, 100);

    const batchPromises: Promise<Token[]>[] = [];

    for (let i = 0; i < tokenList.length; i += this.batchSize) {
      const batch = tokenList.slice(i, i + this.batchSize);
      const contracts = batch.map((t) => ({
        address: t.address as Address,
        abi: erc20Abi,
        functionName: "balanceOf",
        args: [address],
      }));

      batchPromises.push(
        readContracts(config, { contracts }).then((rawBalances) =>
          batch.map((t, idx) => {
            const rawBalance = rawBalances[idx]?.result ?? 0n;
            const balance = formatUnits(rawBalance, t.decimals);

            return {
              ...t,
              balance: parseFloat(balance).toFixed(4),
            } as Token;
          })
        )
      );
    }

    const results = await Promise.all(batchPromises);
    return results.flat();
  }

  async findManyBy(filter: Partial<Token>): Promise<Token[]> {
    if (!filter.address) throw new Error("Address is required");

    const chainData = Object.keys(this.clients).map((chainIdStr) => {
      const chainId = Number(chainIdStr);
      const chainKey = CHAIN_KEY_MAP[chainId] || "ethereum";
      return { chainId, chainKey };
    });

    const results = await Promise.all(
      chainData.map(({ chainKey }) =>
        this.fetchTokenBalances(filter.address as Address, chainKey)
      )
    );

    const flattened = results.flat();

    // Filter out tokens with 0 balance
    const nonZero = flattened.filter((t) => Number(t.balance) > 0);

    // Sort by balance descending
    const sorted = nonZero.sort(
      (a, b) => Number(b.balance) - Number(a.balance)
    );

    return sorted;
  }
}

export const tokensApiRepository = new TokensApiRepository();
