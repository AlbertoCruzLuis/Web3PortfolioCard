import { createConfig, http } from "wagmi";
import { mainnet, sepolia, Chain } from "wagmi/chains";
import { createPublicClient, PublicClient, http as viemHttp } from "viem";

// ---------------------- Public Clients ----------------------
export const publicClients: Record<number, PublicClient> = {
  [mainnet.id]: createPublicClient({ chain: mainnet, transport: viemHttp() }),
  [sepolia.id]: createPublicClient({ chain: sepolia, transport: viemHttp() }),
};

// ---------------------- Chain Metadata ----------------------
export interface ChainConfig {
  name: string;
  chain: Chain;
  client: PublicClient;
}

export const Chains: Record<string, ChainConfig> = {
  mainnet: {
    name: "mainnet",
    chain: mainnet,
    client: publicClients[mainnet.id],
  },
  sepolia: {
    name: "sepolia",
    chain: sepolia,
    client: publicClients[sepolia.id],
  },
};

export const ChainNameMap: Record<string, keyof typeof Chains> = {
  ethereum: "mainnet",
  sepolia: "sepolia",
};

export const CHAIN_KEY_MAP: Record<number, string> = {
  [mainnet.id]: "ethereum",
  [sepolia.id]: "sepolia",
};

export const chains: Chain[] = [mainnet, sepolia];

// ---------------------- Wagmi Config ----------------------
export const config = createConfig({
  chains: [mainnet, sepolia],
  transports: {
    [mainnet.id]: http(),
    [sepolia.id]: http(),
  },
});
