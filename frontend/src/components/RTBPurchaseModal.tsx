import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    CreditCard,
    Loader2,
    ShieldCheck,
    Ticket,
    User,
    Wallet,
    X,
} from "lucide-react";

import {
    useState,
} from "react";

import type {
    TicketPurchaseForm,
} from "../types/ticketPurchase";

interface Props {
    open: boolean;

    tokenId: number;
    matchId: string;

    price: number;

    walletAddress: string;

    loading?: boolean;

    onClose: () => void;

    onSubmit: (
        data: TicketPurchaseForm
    ) => Promise<void>;
}

const categories = [
    "Category 1",
    "Category 2",
    "Category 3",
];

export default function RTBPurchaseModal({
    open,
    tokenId,
    matchId,
    price,
    walletAddress,
    loading = false,
    onClose,
    onSubmit,
}: Props) {
    const [step, setStep] = useState(1);

    const [form, setForm] =
        useState<TicketPurchaseForm>({
            matchId,
            category: "Category 1",
            seat: "",

            fullName: "",
            email: "",
            identityNumber: "",
        });

    if (!open) {
        return null;
    }

    const updateField = <
        K extends keyof TicketPurchaseForm
    >(
        field: K,
        value: TicketPurchaseForm[K]
    ) => {
        setForm((current) => ({
            ...current,
            [field]: value,
        }));
    };

    const nextStep = () => {
        if (step === 1) {
            if (!form.category || !form.seat) {
                return;
            }
        }

        if (step === 2) {
            if (
                !form.fullName ||
                !form.email ||
                !form.identityNumber
            ) {
                return;
            }
        }

        setStep((current) => current + 1);
    };

    const previousStep = () => {
        setStep((current) => Math.max(1, current - 1));
    };

    const handleSubmit = async () => {
        await onSubmit(form);
    };

    return (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-black/75 p-4 backdrop-blur-md">

            <div className="flex min-h-full items-center justify-center">

                <div className="w-full max-w-2xl overflow-hidden rounded-[30px] border border-white/[0.08] bg-[#0b1120] shadow-2xl">

                    {/* Header */}

                    <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-5">

                        <div>

                            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-sky-400">
                                <Ticket size={14} />

                                Use Right to Buy
                            </div>

                            <h2 className="mt-1 text-lg font-bold text-white">
                                Purchase your ticket
                            </h2>

                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-white/[0.05] hover:text-white"
                        >
                            <X size={18} />
                        </button>

                    </div>

                    {/* Progress */}

                    <div className="border-b border-white/[0.06] px-6 py-5">

                        <div className="flex items-center gap-2">

                            {[1, 2, 3].map(
                                (item) => (
                                    <div
                                        key={item}
                                        className="flex flex-1 items-center gap-2"
                                    >

                                        <div
                                            className={[
                                                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                                                step >= item
                                                    ? "bg-sky-400 text-slate-950"
                                                    : "bg-white/[0.06] text-slate-500",
                                            ].join(" ")}
                                        >
                                            {item}
                                        </div>

                                        <div
                                            className={[
                                                "hidden text-xs font-medium sm:block",
                                                step >= item
                                                    ? "text-white"
                                                    : "text-slate-500",
                                            ].join(" ")}
                                        >
                                            {item === 1 &&
                                                "Ticket"}

                                            {item === 2 &&
                                                "Buyer"}

                                            {item === 3 &&
                                                "Confirm"}
                                        </div>

                                    </div>
                                )
                            )}

                        </div>

                    </div>

                    {/* Content */}

                    <div className="p-6">

                        {/* STEP 1 */}

                        {step === 1 && (

                            <div>

                                <div className="mb-6">

                                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                                        Step 1
                                    </p>

                                    <h3 className="mt-1 text-xl font-bold text-white">
                                        Choose ticket
                                    </h3>

                                </div>

                                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-5">

                                    <div className="flex items-center justify-between">

                                        <div>

                                            <p className="text-xs text-slate-500">
                                                Match
                                            </p>

                                            <p className="mt-1 font-semibold text-white">
                                                {matchId}
                                            </p>

                                        </div>

                                        <div className="text-right">

                                            <p className="text-xs text-slate-500">
                                                RTB
                                            </p>

                                            <p className="mt-1 font-mono text-sm text-sky-300">
                                                #{tokenId}
                                            </p>

                                        </div>

                                    </div>

                                </div>

                                <div className="mt-5 grid gap-5 sm:grid-cols-2">

                                    <label className="block">

                                        <span className="mb-2 block text-sm font-medium text-slate-300">
                                            Ticket category
                                        </span>

                                        <select
                                            value={form.category}
                                            onChange={(event) =>
                                                updateField(
                                                    "category",
                                                    event.target.value
                                                )
                                            }
                                            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-sky-400/50"
                                        >
                                            {categories.map(
                                                (category) => (
                                                    <option
                                                        key={category}
                                                        value={category}
                                                        className="bg-slate-900"
                                                    >
                                                        {category}
                                                    </option>
                                                )
                                            )}
                                        </select>

                                    </label>

                                    <label className="block">

                                        <span className="mb-2 block text-sm font-medium text-slate-300">
                                            Seat
                                        </span>

                                        <input
                                            value={form.seat}
                                            onChange={(event) =>
                                                updateField(
                                                    "seat",
                                                    event.target.value
                                                )
                                            }
                                            placeholder="e.g. A-12"
                                            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-sky-400/50"
                                        />

                                    </label>

                                </div>

                            </div>

                        )}

                        {/* STEP 2 */}

                        {step === 2 && (

                            <div>

                                <div className="mb-6">

                                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                                        Step 2
                                    </p>

                                    <h3 className="mt-1 text-xl font-bold text-white">
                                        Ticket holder
                                    </h3>

                                </div>

                                <div className="space-y-5">

                                    <label className="block">

                                        <span className="mb-2 block text-sm font-medium text-slate-300">
                                            Full name
                                        </span>

                                        <div className="relative">

                                            <User
                                                size={17}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                                            />

                                            <input
                                                value={form.fullName}
                                                onChange={(event) =>
                                                    updateField(
                                                        "fullName",
                                                        event.target.value
                                                    )
                                                }
                                                placeholder="Enter full name"
                                                className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-sky-400/50"
                                            />

                                        </div>

                                    </label>

                                    <label className="block">

                                        <span className="mb-2 block text-sm font-medium text-slate-300">
                                            Email
                                        </span>

                                        <input
                                            type="email"
                                            value={form.email}
                                            onChange={(event) =>
                                                updateField(
                                                    "email",
                                                    event.target.value
                                                )
                                            }
                                            placeholder="you@example.com"
                                            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-sky-400/50"
                                        />

                                    </label>

                                    <label className="block">

                                        <span className="mb-2 block text-sm font-medium text-slate-300">
                                            Passport / ID
                                        </span>

                                        <input
                                            value={
                                                form.identityNumber
                                            }
                                            onChange={(event) =>
                                                updateField(
                                                    "identityNumber",
                                                    event.target.value
                                                )
                                            }
                                            placeholder="Enter identification number"
                                            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-sky-400/50"
                                        />

                                    </label>

                                </div>

                            </div>

                        )}

                        {/* STEP 3 */}

                        {step === 3 && (

                            <div>

                                <div className="mb-6">

                                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                                        Step 3
                                    </p>

                                    <h3 className="mt-1 text-xl font-bold text-white">
                                        Review purchase
                                    </h3>

                                </div>

                                <div className="space-y-3 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-5">

                                    <Row
                                        label="RTB"
                                        value={`#${tokenId}`}
                                    />

                                    <Row
                                        label="Match"
                                        value={form.matchId}
                                    />

                                    <Row
                                        label="Category"
                                        value={form.category}
                                    />

                                    <Row
                                        label="Seat"
                                        value={form.seat}
                                    />

                                    <Row
                                        label="Holder"
                                        value={form.fullName}
                                    />

                                    <Row
                                        label="Email"
                                        value={form.email}
                                    />

                                    <div className="my-2 border-t border-white/[0.06]" />

                                    <Row
                                        label="Ticket price"
                                        value={`$${price.toFixed(2)}`}
                                        strong
                                    />

                                </div>

                                <div className="mt-5 flex items-start gap-3 rounded-2xl border border-sky-400/15 bg-sky-400/[0.05] p-4">

                                    <ShieldCheck
                                        size={18}
                                        className="mt-0.5 shrink-0 text-sky-300"
                                    />

                                    <p className="text-xs leading-5 text-slate-400">
                                        Your connected wallet will
                                        redeem RTB #{tokenId}.
                                        This requires a MetaMask
                                        signature and gas on
                                        Avalanche Fuji.
                                    </p>

                                </div>

                                <div className="mt-4 flex items-center gap-3 rounded-xl bg-white/[0.03] px-4 py-3">

                                    <Wallet
                                        size={16}
                                        className="text-slate-500"
                                    />

                                    <span className="truncate font-mono text-xs text-slate-400">
                                        {walletAddress}
                                    </span>

                                </div>

                            </div>

                        )}

                    </div>

                    {/* Footer */}

                    <div className="flex items-center justify-between border-t border-white/[0.06] px-6 py-5">

                        {step > 1 ? (

                            <button
                                type="button"
                                disabled={loading}
                                onClick={previousStep}
                                className="flex items-center gap-2 rounded-xl border border-white/[0.08] px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/[0.04]"
                            >
                                <ArrowLeft size={16} />

                                Back
                            </button>

                        ) : (

                            <button
                                type="button"
                                disabled={loading}
                                onClick={onClose}
                                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 hover:text-white"
                            >
                                Cancel
                            </button>

                        )}

                        {step < 3 ? (

                            <button
                                type="button"
                                onClick={nextStep}
                                className="flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-sky-50"
                            >
                                Continue

                                <ArrowRight size={16} />
                            </button>

                        ) : (

                            <button
                                type="button"
                                disabled={loading}
                                onClick={handleSubmit}
                                className="flex items-center gap-2 rounded-xl bg-sky-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-sky-300 disabled:opacity-60"
                            >

                                {loading ? (
                                    <>
                                        <Loader2
                                            size={16}
                                            className="animate-spin"
                                        />

                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <CreditCard
                                            size={16}
                                        />

                                        Pay & Use RTB
                                    </>
                                )}

                            </button>

                        )}

                    </div>

                </div>

            </div>

        </div>
    );
}

function Row({
    label,
    value,
    strong = false,
}: {
    label: string;
    value: string;
    strong?: boolean;
}) {
    return (
        <div className="flex items-center justify-between gap-4">

            <span className="text-sm text-slate-500">
                {label}
            </span>

            <span
                className={
                    strong
                        ? "text-sm font-bold text-white"
                        : "max-w-[65%] truncate text-right text-sm text-slate-300"
                }
            >
                {value}
            </span>

        </div>
    );
}