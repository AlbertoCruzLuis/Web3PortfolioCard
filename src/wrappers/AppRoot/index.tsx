import { PropsWithChildren } from "react";
import { Providers } from "../Providers";

export const AppRoot = ({
  locale,
  children,
}: PropsWithChildren<{ locale: string }>) => {
  return <Providers locale={locale}>{children}</Providers>;
};
