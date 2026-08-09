import { BrowserProvider, type JsonRpcSigner } from "ethers";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getInjectedProvider, hasMetaMask, type EthereumProvider } from "@/lib/blockchain/contract";

type WalletState = {
  metaMaskAvailable: boolean;
  address: string | null;
  chainId: number | null;
  connecting: boolean;
  error: string | null;
  connect: () => Promise<string | null>;
  disconnect: () => void;
  getSigner: () => Promise<JsonRpcSigner>;
};

const WalletContext = createContext<WalletState | undefined>(undefined);

const SESSION_KEY = "skillchain.walletConnected";

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    setAvailable(hasMetaMask());
    const injected = getInjectedProvider();
    if (!injected) return;

    const readChain = async () => {
      const id = (await injected.request({ method: "eth_chainId" })) as string;
      setChainId(Number.parseInt(id, 16));
    };

    // Only restore a previously user-approved connection; never prompt on load.
    void (async () => {
      if (typeof window !== "undefined" && window.sessionStorage.getItem(SESSION_KEY) !== "1") return;
      const accounts = (await injected.request({ method: "eth_accounts" })) as string[];
      if (accounts?.[0]) {
        setAddress(accounts[0]);
        await readChain();
      }
    })();

    const onAccounts = ((accounts: string[]) => {
      setAddress(accounts?.[0] ?? null);
      if (!accounts?.[0]) window.sessionStorage.removeItem(SESSION_KEY);
    }) as (...args: never[]) => void;
    const onChain = ((id: string) => setChainId(Number.parseInt(id, 16))) as (...args: never[]) => void;

    injected.on?.("accountsChanged", onAccounts);
    injected.on?.("chainChanged", onChain);
    return () => {
      injected.removeListener?.("accountsChanged", onAccounts);
      injected.removeListener?.("chainChanged", onChain);
    };
  }, []);

  const connect = useCallback(async () => {
    const injected = getInjectedProvider();
    if (!injected) {
      setError("MetaMask was not detected in this browser.");
      return null;
    }
    setConnecting(true);
    setError(null);
    try {
      const accounts = (await injected.request({ method: "eth_requestAccounts" })) as string[];
      const id = (await injected.request({ method: "eth_chainId" })) as string;
      setAddress(accounts?.[0] ?? null);
      setChainId(Number.parseInt(id, 16));
      window.sessionStorage.setItem(SESSION_KEY, "1");
      return accounts?.[0] ?? null;
    } catch (e) {
      const err = e as { code?: number; message?: string };
      setError(err.code === 4001 ? "Connection request rejected." : (err.message ?? "Connection failed."));
      return null;
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    // MetaMask has no programmatic disconnect; we drop the app-side session.
    setAddress(null);
    setError(null);
    if (typeof window !== "undefined") window.sessionStorage.removeItem(SESSION_KEY);
  }, []);

  const getSigner = useCallback(async () => {
    const injected = getInjectedProvider() as EthereumProvider | null;
    if (!injected) throw new Error("MetaMask is not available.");
    const provider = new BrowserProvider(injected);
    return provider.getSigner();
  }, []);

  const value = useMemo(
    () => ({
      metaMaskAvailable: available,
      address,
      chainId,
      connecting,
      error,
      connect,
      disconnect,
      getSigner,
    }),
    [available, address, chainId, connecting, error, connect, disconnect, getSigner],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider");
  return ctx;
}
