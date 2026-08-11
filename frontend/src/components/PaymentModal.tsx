import {
    CheckCircle2,
    Loader2,
    X,
} from "lucide-react";

interface Props {
    open: boolean;
    packName: string;
    price: number;
    loading?: boolean;
    success?: boolean;

    onConfirm: () => void;
    onClose: () => void;
}

export default function PaymentModal({
    open,
    packName,
    price,
    loading = false,
    success = false,
    onConfirm,
    onClose,
}: Props) {
    if (!open) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

            <div className="w-full max-w-md overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#0b1120] shadow-2xl">

                {/* Header */}

                <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-5">

                    <h2 className="font-semibold text-white">
                        Confirm purchase
                    </h2>

                    {!loading && !success && (
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/[0.05] hover:text-white"
                        >
                            <X size={18} />
                        </button>
                    )}

                </div>

                {/* Body */}

                <div className="p-6">

                    {success ? (

                        <div className="py-8 text-center">

                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-400">
                                <CheckCircle2 size={32} />
                            </div>

                            <h3 className="mt-5 text-xl font-bold text-white">
                                Purchase successful
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-slate-400">
                                Your RTB has been added to your
                                collection.
                            </p>

                        </div>

                    ) : (

                        <>
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                                Pack
                            </p>

                            <h3 className="mt-2 text-xl font-bold text-white">
                                {packName}
                            </h3>

                            <div className="mt-6 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4">

                                <div className="flex items-center justify-between">

                                    <span className="text-sm text-slate-400">
                                        Total
                                    </span>

                                    <span className="text-xl font-bold text-white">
                                        ${price.toFixed(2)}
                                    </span>

                                </div>

                            </div>

                            <p className="mt-4 text-xs leading-5 text-slate-500">
                                Your order will be created through
                                the backend. Blockchain processing
                                will occur according to the project's
                                RTB issuance flow.
                            </p>

                            <button
                                type="button"
                                onClick={onConfirm}
                                disabled={loading}
                                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-sky-50 disabled:opacity-60"
                            >

                                {loading ? (
                                    <>
                                        <Loader2
                                            size={17}
                                            className="animate-spin"
                                        />

                                        Processing...
                                    </>
                                ) : (
                                    "Confirm Purchase"
                                )}

                            </button>

                        </>
                    )}

                </div>

            </div>

        </div>
    );
}