import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useWallet } from "../../hooks/useWallet";
import { chains } from "@/wrappers/Providers/WagmiProvider/config";

export const ChainSelector = () => {
  const { chain, setChain } = useWallet();

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-muted-foreground">
        Select Chain
      </label>
      <Select
        value={chain.id.toString()}
        onValueChange={(value) => {
          const selectedChain = chains.find((c) => c.id === Number(value));
          if (selectedChain) setChain(selectedChain);
        }}
      >
        <SelectTrigger>
          <SelectValue placeholder="Select Chain" />
        </SelectTrigger>
        <SelectContent>
          {chains.map((c) => (
            <SelectItem key={c.id} value={c.id.toString()}>
              {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
