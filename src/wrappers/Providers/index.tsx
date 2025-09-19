import { PropsWithChildren } from "react";
import { ReactQueryProvider } from "./ReactQueryProvider";
import { Toaster } from "react-hot-toast";
import { CustomWagmiProvider } from "./WagmiProvider";

export const Providers = ({
  locale,
  children,
}: PropsWithChildren<{ locale: string }>) => {
  return (
    <CustomWagmiProvider>
      <ReactQueryProvider>
        <Toaster />
        {children}
      </ReactQueryProvider>
    </CustomWagmiProvider>
  );
};
