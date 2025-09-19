import { create } from "zustand";
import { Chain, mainnet } from "wagmi/chains";

interface WalletStore {
  address: string;
  chain: Chain;
  setAddress: (address: string) => void;
  setChain: (chain: Chain) => void;
  reset: () => void;
}

export const useWalletStore = create<WalletStore>((set) => ({
  address: "",
  chain: mainnet,
  setAddress: (address: string) => set({ address }),
  setChain: (chain: Chain) => set({ chain }),
  reset: () => set({ address: "", chain: mainnet }),
}));

export const useWallet = () => {
  const address = useWalletStore((state) => state.address);
  const chain = useWalletStore((state) => state.chain);
  const setAddress = useWalletStore((state) => state.setAddress);
  const setChain = useWalletStore((state) => state.setChain);
  const reset = useWalletStore((state) => state.reset);

  return {
    address,
    chain,
    setAddress,
    setChain: (c: Chain) => setChain(c),
    reset,
  };
};
