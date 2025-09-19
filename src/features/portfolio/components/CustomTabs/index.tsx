"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const portfolioTabs = [
  { href: "/tokens", label: "Tokens" },
  { href: "/transactions", label: "Transactions" },
];

export const CustomTabs = ({ tabs = portfolioTabs }) => {
  const pathname = usePathname();

  return (
    <div className={`grid w-full grid-cols-2 border-b border-gray-200`}>
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={clsx(
            "py-3 text-center font-medium transition-colors hover:text-blue-600",
            pathname === tab.href
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-gray-600"
          )}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
};
