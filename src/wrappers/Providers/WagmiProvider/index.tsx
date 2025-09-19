"use client";

import { WagmiProvider } from "wagmi";
import { config } from "./config";
import { PropsWithChildren } from "react";

export const CustomWagmiProvider = ({ children }: PropsWithChildren) => {
  return <WagmiProvider config={config}>{children}</WagmiProvider>;
};
