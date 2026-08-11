import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";

import { BrowserProvider, formatEther } from "ethers";

const FUJI_CHAIN_ID = 43113;
const FUJI_CHAIN_ID_HEX = "0xA869";

interface EthereumProvider {
    request: (args: {
        method: string;
        params?: unknown[];
    }) => Promise<unknown>;

    on?: (
        event: string,
        handler: (...args: unknown[]) => void
    ) => void;

    removeListener?: (
        event: string,
        handler: (...args: unknown[]) => void
    ) => void;
}

declare global {
    interface Window {
        ethereum?: EthereumProvider;
    }
}

interface WalletContextValue {
    address: string | null;
    chainId: number | null;
    balance: string | null;

    connected: boolean;
    isFuji: boolean;
    loading: boolean;

    connect: () => Promise<void>;
    disconnect: () => void;
    switchToFuji: () => Promise<void>;
    refreshBalance: () => Promise<void>;
}

const WalletContext = createContext<WalletContextValue | undefined>(
    undefined
);

export function WalletProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [address, setAddress] = useState<string | null>(null);
    const [chainId, setChainId] = useState<number | null>(null);
    const [balance, setBalance] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const connected = Boolean(address);

    const isFuji = chainId === FUJI_CHAIN_ID;

    const refreshBalance = useCallback(async () => {
        if (!window.ethereum || !address) {
            setBalance(null);
            return;
        }

        try {
            const provider = new BrowserProvider(window.ethereum);

            const value = await provider.getBalance(address);

            setBalance(formatEther(value));
        } catch (error) {
            console.error("Failed to load wallet balance:", error);
            setBalance(null);
        }
    }, [address]);

    const loadWallet = useCallback(async () => {
        if (!window.ethereum) {
            return;
        }

        try {
            const accounts = (await window.ethereum.request({
                method: "eth_accounts",
            })) as string[];

            const rawChainId =
                (await window.ethereum.request({
                    method: "eth_chainId",
                })) as string;

            const currentChainId = parseInt(rawChainId, 16);

            setAddress(accounts[0] ?? null);
            setChainId(currentChainId);
        } catch (error) {
            console.error("Failed to load wallet:", error);
        }
    }, []);

    useEffect(() => {
        loadWallet();
    }, [loadWallet]);

    useEffect(() => {
        if (!window.ethereum?.on) {
            return;
        }

        const handleAccountsChanged = (...args: unknown[]) => {
            const accounts = args[0] as string[];

            setAddress(accounts?.[0] ?? null);
        };

        const handleChainChanged = (...args: unknown[]) => {
            const rawChainId = args[0] as string;

            setChainId(parseInt(rawChainId, 16));
        };

        window.ethereum.on(
            "accountsChanged",
            handleAccountsChanged
        );

        window.ethereum.on(
            "chainChanged",
            handleChainChanged
        );

        return () => {
            window.ethereum?.removeListener?.(
                "accountsChanged",
                handleAccountsChanged
            );

            window.ethereum?.removeListener?.(
                "chainChanged",
                handleChainChanged
            );
        };
    }, []);

    useEffect(() => {
        refreshBalance();
    }, [refreshBalance]);

    const connect = useCallback(async () => {
        if (!window.ethereum) {
            throw new Error(
                "MetaMask is not installed."
            );
        }

        try {
            setLoading(true);

            const accounts = (await window.ethereum.request({
                method: "eth_requestAccounts",
            })) as string[];

            const rawChainId =
                (await window.ethereum.request({
                    method: "eth_chainId",
                })) as string;

            setAddress(accounts[0] ?? null);
            setChainId(parseInt(rawChainId, 16));
        } finally {
            setLoading(false);
        }
    }, []);

    const disconnect = useCallback(() => {
        /*
         * MetaMask does not provide a programmatic disconnect.
         * We simply clear the application's local wallet state.
         */
        setAddress(null);
        setBalance(null);
    }, []);

    const switchToFuji = useCallback(async () => {
        if (!window.ethereum) {
            throw new Error(
                "MetaMask is not installed."
            );
        }

        try {
            await window.ethereum.request({
                method: "wallet_switchEthereumChain",
                params: [
                    {
                        chainId: FUJI_CHAIN_ID_HEX,
                    },
                ],
            });
        } catch (error) {
            const switchError = error as {
                code?: number;
            };

            if (switchError.code === 4902) {
                await window.ethereum.request({
                    method: "wallet_addEthereumChain",
                    params: [
                        {
                            chainId: FUJI_CHAIN_ID_HEX,
                            chainName: "Avalanche Fuji Testnet",
                            nativeCurrency: {
                                name: "Avalanche",
                                symbol: "AVAX",
                                decimals: 18,
                            },
                            rpcUrls: [
                                "https://api.avax-test.network/ext/bc/C/rpc",
                            ],
                            blockExplorerUrls: [
                                "https://testnet.snowtrace.io/",
                            ],
                        },
                    ],
                });
            } else {
                throw error;
            }
        }

        await loadWallet();
    }, [loadWallet]);

    const value = useMemo(
        () => ({
            address,
            chainId,
            balance,
            connected,
            isFuji,
            loading,
            connect,
            disconnect,
            switchToFuji,
            refreshBalance,
        }),
        [
            address,
            chainId,
            balance,
            connected,
            isFuji,
            loading,
            connect,
            disconnect,
            switchToFuji,
            refreshBalance,
        ]
    );

    return (
        <WalletContext.Provider value={value}>
            {children}
        </WalletContext.Provider>
    );
}

export function useWallet() {
    const context = useContext(WalletContext);

    if (!context) {
        throw new Error(
            "useWallet must be used inside WalletProvider"
        );
    }

    return context;
}