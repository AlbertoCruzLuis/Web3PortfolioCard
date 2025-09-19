"use client";

import { Input } from "@/components/ui/input";
import { useWallet } from "../../hooks/useWallet";
import { useState, useEffect } from "react";
import { isAddress } from "viem";

export const AddressInput = () => {
  const { address, setAddress } = useWallet();
  const [localAddress, setLocalAddress] = useState(address);
  const [isValid, setIsValid] = useState(true);

  const DEBOUNCE_DELAY = 300;
  const exampleAddress = "0x8eb8a3b98659cce290402893d0123abb75e3ab28";

  useEffect(() => {
    const handler = setTimeout(() => {
      const valid = localAddress === "" || isAddress(localAddress);
      setIsValid(valid);

      if (valid) {
        setAddress(localAddress);
      }
    }, DEBOUNCE_DELAY);

    return () => clearTimeout(handler);
  }, [localAddress, setAddress]);

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-muted-foreground">
        Wallet Address
      </label>
      <Input
        placeholder="0x1234...abcd"
        value={localAddress}
        onChange={(e) => setLocalAddress(e.target.value)}
        className={!isValid ? "border-red-500" : ""}
      />
      {!isValid && (
        <span className="text-xs text-red-500">Invalid Ethereum address</span>
      )}
      <p className="text-xs text-muted-foreground">
        Example wallet:{" "}
        <button
          type="button"
          onClick={() => setLocalAddress(exampleAddress)}
          className="text-blue-500 hover:underline cursor-pointer"
        >
          {exampleAddress} (click to fill)
        </button>
      </p>
    </div>
  );
};
