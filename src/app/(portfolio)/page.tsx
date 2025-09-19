import { PortfolioView } from "@/features/portfolio/views/PortfolioView";
import { redirect } from "next/navigation";

export default function Home() {
  redirect("/tokens");

  return <PortfolioView />;
}
