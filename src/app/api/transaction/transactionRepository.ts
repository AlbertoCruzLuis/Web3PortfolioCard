import { Repository } from "@/common/api/repository/Repository";
import { Chains } from "@/wrappers/Providers/WagmiProvider/config";

export interface Transaction {
  hash: string;
  blockNumber: string; // changed to string
  timestamp: number;
  from: string;
  to: string | null;
  value: string; // changed to string
  gasUsed: string; // changed to string
  gasPrice: string; // changed to string
  status: "success" | "failed";
  method?: string;
}

export interface TransactionRepositoryOptions {
  apiKey?: string;
  chain?: keyof typeof Chains;
}

export interface TransactionQueryOptions {
  page?: number;
  offset?: number;
  sort?: "asc" | "desc";
  startBlock?: number;
  endBlock?: number;
}

export interface TransactionFilter extends Partial<Transaction> {
  chain?: keyof typeof Chains;
}

const CHAIN_API_URLS: Record<string, string> = {
  mainnet: "https://api.etherscan.io/api",
  sepolia: "https://api-sepolia.etherscan.io/api",
  goerli: "https://api-goerli.etherscan.io/api",
  bsc: "https://api.bscscan.com/api",
  polygon: "https://api.polygonscan.com/api",
};

export class TransactionRepository implements Repository<Transaction, string> {
  private apiKey: string;
  private defaultChain: keyof typeof Chains;
  public url: string;

  constructor(options?: TransactionRepositoryOptions) {
    this.apiKey =
      options?.apiKey || process.env.ETHERSCAN_API_KEY || "YourApiKeyToken";
    this.defaultChain = options?.chain || "mainnet";
    this.url = this.buildBaseUrl(this.defaultChain);
  }

  // ---------------------- Private Helpers ----------------------

  private buildBaseUrl(chain: keyof typeof CHAIN_API_URLS): string {
    const url = CHAIN_API_URLS[chain];
    if (!url) throw new Error(`Unsupported chain: ${chain}`);
    return url;
  }

  private getBaseUrl(chain?: keyof typeof Chains): string {
    return this.buildBaseUrl(chain || this.defaultChain);
  }

  private buildUrl(
    walletAddress: string,
    queryOptions: TransactionQueryOptions = {},
    chain?: keyof typeof Chains
  ): string {
    const page = queryOptions.page ?? 1;
    const offset = queryOptions.offset ?? 25;
    const sort = queryOptions.sort ?? "desc";
    const startBlock = queryOptions.startBlock ?? 0;
    const endBlock = queryOptions.endBlock ?? 99999999;

    const baseUrl = this.getBaseUrl(chain);

    // Save last used URL for reference
    this.url = baseUrl;

    return `${baseUrl}?module=account&action=txlist&address=${walletAddress}&startblock=${startBlock}&endblock=${endBlock}&page=${page}&offset=${offset}&sort=${sort}&apikey=${this.apiKey}`;
  }

  private async fetchWithRetry(
    url: string,
    retries = 3,
    delay = 1000
  ): Promise<any> {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      return res.json();
    } catch (err) {
      if (retries > 0) {
        await new Promise((r) => setTimeout(r, delay));
        return this.fetchWithRetry(url, retries - 1, delay * 2);
      }
      throw err;
    }
  }

  private async fetchTransactions(
    walletAddress: string,
    queryOptions?: TransactionQueryOptions,
    chain?: keyof typeof Chains
  ): Promise<Transaction[]> {
    if (!walletAddress) return [];

    const url = this.buildUrl(walletAddress, queryOptions, chain);
    const data = await this.fetchWithRetry(url);

    if (data.status !== "1" || !data.result) return [];

    return data.result.map((tx: any) => ({
      hash: tx.hash,
      blockNumber: tx.blockNumber, // already string from API
      timestamp: parseInt(tx.timeStamp),
      from: tx.from.toLowerCase(),
      to: tx.to?.toLowerCase() || null,
      value: tx.value, // keep as string
      gasUsed: tx.gasUsed,
      gasPrice: tx.gasPrice,
      status: tx.isError === "0" ? "success" : "failed",
      method: (tx.functionName || tx.methodId || "Transfer").split("(")[0],
    }));
  }

  // ---------------------- Repository Interface ----------------------

  public async create(item: Partial<Transaction>): Promise<Transaction> {
    return item as Transaction;
  }

  public async findFirstBy(
    filter: TransactionFilter
  ): Promise<Transaction | null> {
    const all = await this.findManyBy(filter);
    return all.length ? all[0] : null;
  }

  public async findManyBy(filter: TransactionFilter): Promise<Transaction[]> {
    if (!filter.from && !filter.to) return [];

    const wallet = (filter.from || filter.to)!.toLowerCase();
    const chain = filter.chain || this.defaultChain;

    const txs = await this.fetchTransactions(wallet, undefined, chain);

    return txs.filter((tx) => {
      return Object.entries(filter).every(([key, val]) => {
        if (key === "chain") return true; // skip chain in filter
        const txValue = (tx as any)[key];
        if (typeof txValue === "string")
          return txValue.toLowerCase() === String(val).toLowerCase();
        if (typeof txValue === "number") return txValue === Number(val);
        return txValue === val;
      });
    });
  }

  public async update(
    id: string,
    updates: Partial<Transaction>
  ): Promise<Transaction | null> {
    return null;
  }

  public async delete(id: string): Promise<Transaction> {
    throw new Error(
      "Delete operation not supported for blockchain transactions"
    );
  }
}

export const transactionRepository = new TransactionRepository();
