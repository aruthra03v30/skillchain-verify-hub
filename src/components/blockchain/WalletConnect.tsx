import { AlertTriangle, Link2Off, Wallet } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/hooks/useWallet";
import { getExpectedChainId, isChainConfigured, networkName } from "@/lib/blockchain/config";
import { shortHash } from "@/lib/blockchain/hash";

export function WalletConnect({ compact = false }: { compact?: boolean }) {
  const { metaMaskAvailable, address, chainId, connecting, error, connect, disconnect } = useWallet();
  const expected = getExpectedChainId();
  const wrongNetwork = address != null && chainId != null && chainId !== expected;

  if (!metaMaskAvailable) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>MetaMask not detected</AlertTitle>
        <AlertDescription className="text-muted-foreground">
          Install the MetaMask browser extension from metamask.io, then reload this page. Blockchain
          issuing and on-chain verification need a wallet — nothing is simulated.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        {address ? (
          <>
            <Badge variant="outline" className="border-success/30 bg-success/12 font-mono text-success">
              {shortHash(address, 6)}
            </Badge>
            <Badge variant="outline">{networkName(chainId)}</Badge>
            <Button variant="ghost" size="sm" onClick={disconnect}>
              <Link2Off className="mr-1 h-4 w-4" /> Disconnect
            </Button>
          </>
        ) : (
          <Button onClick={() => void connect()} disabled={connecting} size={compact ? "sm" : "default"}>
            <Wallet className="mr-1 h-4 w-4" />
            {connecting ? "Waiting for MetaMask…" : "Connect wallet"}
          </Button>
        )}
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {wrongNetwork ? (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Wrong network</AlertTitle>
          <AlertDescription>
            MetaMask is on {networkName(chainId)} but SkillChain expects {networkName(expected)}.
            Switch networks in MetaMask before issuing.
          </AlertDescription>
        </Alert>
      ) : null}

      {!isChainConfigured() ? (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>No contract address configured</AlertTitle>
          <AlertDescription className="text-muted-foreground">
            Deploy SkillChainCredential (see BLOCKCHAIN.md) and paste the address in Issuer →
            Settings → Blockchain.
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
