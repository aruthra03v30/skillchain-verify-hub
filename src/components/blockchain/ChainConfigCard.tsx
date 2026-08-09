import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ADDRESS_RE,
  clearChainConfig,
  getContractAddress,
  getExpectedChainId,
  networkName,
  setChainConfig,
} from "@/lib/blockchain/config";

/** Lets an operator point this browser at a locally deployed contract. */
export function ChainConfigCard() {
  const [address, setAddress] = useState(getContractAddress());
  const [chainId, setChainId] = useState(String(getExpectedChainId()));
  const [error, setError] = useState<string | null>(null);

  return (
    <Card className="shadow-none">
      <CardHeader>
        <CardTitle className="font-display text-lg">Blockchain configuration</CardTitle>
        <CardDescription>
          Address of the deployed SkillChainCredential contract. Deploy it with Hardhat (see
          BLOCKCHAIN.md) and paste the address printed by the deploy script. No private keys are
          ever entered here.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="contract-address">Contract address</Label>
          <Input
            id="contract-address"
            value={address}
            onChange={(e) => setAddress(e.target.value.trim())}
            placeholder="0x5FbDB2315678afecb367f032d93F642f64180aa3"
            className="mt-2 font-mono"
          />
        </div>
        <div>
          <Label htmlFor="chain-id">Chain ID</Label>
          <Input
            id="chain-id"
            value={chainId}
            onChange={(e) => setChainId(e.target.value.trim())}
            placeholder="31337"
            className="mt-2 font-mono"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Currently expecting {networkName(Number(chainId) || 0)}.
          </p>
        </div>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <div className="flex gap-2">
          <Button
            onClick={() => {
              if (!ADDRESS_RE.test(address)) {
                setError("Enter a valid 0x-prefixed 40-character contract address.");
                return;
              }
              const id = Number(chainId);
              if (!Number.isFinite(id) || id <= 0) {
                setError("Enter a valid numeric chain ID.");
                return;
              }
              setError(null);
              setChainConfig(address, id);
              toast.success("Blockchain configuration saved for this browser");
            }}
          >
            Save
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              clearChainConfig();
              setAddress("");
              setChainId("31337");
              toast.success("Configuration cleared");
            }}
          >
            Clear
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
