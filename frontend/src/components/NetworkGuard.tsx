import {
    AlertTriangle,
    CheckCircle2,
    Loader2,
} from "lucide-react";

import {
    useWallet,
} from "../context/WalletContext";

interface Props {
    children: React.ReactNode;
}

export default function NetworkGuard({
    children,
}: Props) {
    const {
        connected,
        isFuji,
        switchToFuji,
    } = useWallet();

    if (!connected) {
        return <>{children}</>;
    }

    if (isFuji) {
        return <>{children}</>;
    }

    return (
        <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-5">

            <div className="flex items-start gap-4">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
                    <AlertTriangle size={20} />
                </div>

                <div className="min-w-0">

                    <h3 className="font-semibold text-white">
                        Wrong network
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-slate-400">
                        Please switch MetaMask to Avalanche Fuji
                        Testnet before signing this transaction.
                    </p>

                    <button
                        type="button"
                        onClick={switchToFuji}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-300 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-200"
                    >
                        <CheckCircle2 size={16} />

                        Switch to Fuji
                    </button>

                </div>

            </div>

        </div>
    );
}