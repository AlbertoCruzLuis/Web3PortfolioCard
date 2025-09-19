import { PropsWithChildren } from "react";
import { PortfolioLayout } from "./PortfolioLayout";

export default function PortfolioLayoutPage({ children }: PropsWithChildren) {
  return <PortfolioLayout>{children}</PortfolioLayout>;
}
