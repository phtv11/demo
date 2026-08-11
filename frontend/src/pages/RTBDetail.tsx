import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    ExternalLink,
    Loader2,
    ShieldCheck,
    Ticket,
    Wallet,
} from "lucide-react";

import {
    Link,
    useNavigate,
    useParams,
} from "react-router-dom";

import {
    useEffect,
    useState,
} from "react";

import {
    getRTBInfo,
    redeemRTB,
} from "../services/contract";

import {
    createOrder,
    submitRedeemTx,
} from "../services/api";

import {
    useWallet,
} from "../context/WalletContext";

import NetworkGuard from "../components/NetworkGuard";
import RTBPurchaseModal from "../components/RTBPurchaseModal";

import type {
    TicketPurchaseForm,
} from "../types/ticketPurchase";

interface RTBInfo {
    owner: string;
    matchId: string;
}

type FlowStatus =
    | "idle"
    | "creating-order"
    | "waiting-wallet"
    | "redeeming"
    | "syncing"
    | "success"
    | "error";

export default function RTBDetail() {
    const {
        tokenId: rawTokenId,
    } = useParams();

    const navigate = useNavigate();

    const {
        address,
        connected,
        isFuji,
        connect,
    } = useWallet();

    const tokenId = Number(rawTokenId);

    const [rtb, setRTB] =
        useState<RTBInfo | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [purchaseOpen, setPurchaseOpen] =
        useState(false);

    const [flowStatus, setFlowStatus] =
        useState<FlowStatus>("idle");

    const [flowError, setFlowError] =
        useState<string | null>(null);

    const [orderId, setOrderId] =
        useState<string | null>(null);

    const [rttTokenId, setRTTTokenId] =
        useState<number | null>(null);

    useEffect(() => {
        async function load() {
            try {
                setLoading(true);
                setError(null);

                if (
                    !Number.isInteger(tokenId) ||
                    tokenId <= 0
                ) {
                    throw new Error(
                        "RTB token ID không hợp lệ."
                    );
                }

                const data =
                    await getRTBInfo(tokenId);

                setRTB(data);

            } catch (err) {
                console.error(err);

                setError(
                    err instanceof Error
                        ? err.message
                        : "Không thể tải RTB."
                );
            } finally {
                setLoading(false);
            }
        }

        load();
    }, [tokenId]);

    const isOwner =
        Boolean(
            connected &&
            address &&
            rtb?.owner &&
            rtb.owner.toLowerCase() ===
                address.toLowerCase()
        );

    const handlePurchase = async (
        form: TicketPurchaseForm
    ) => {
        if (!address) {
            await connect();
            return;
        }

        if (!isFuji) {
            setFlowError(
                "Vui lòng chuyển MetaMask sang Avalanche Fuji."
            );
            return;
        }

        if (!rtb) {
            return;
        }

        try {
            setFlowError(null);

            /*
             * STEP 1
             * Create Web2 order
             */
            setFlowStatus("creating-order");

            const orderResponse =
                await createOrder({
                    userAddress: address,
                    rtbTokenId: tokenId,
                    matchId: form.matchId,
                    category: form.category,
                    seat: form.seat,
                    price: 100,
                });

            const createdOrder =
                orderResponse?.data ??
                orderResponse;

            const createdOrderId =
                createdOrder?.orderId;

            if (!createdOrderId) {
                throw new Error(
                    "Backend không trả về orderId."
                );
            }

            setOrderId(createdOrderId);

            /*
             * STEP 2
             * User signs redeem transaction
             */
            setFlowStatus("waiting-wallet");

            setPurchaseOpen(false);

            const confirmed =
                window.confirm(
                    `Order ${createdOrderId} đã được tạo.\n\n` +
                    `Tiếp tục ký transaction để sử dụng RTB #${tokenId}?`
                );

            if (!confirmed) {
                setFlowStatus("idle");
                return;
            }

            setFlowStatus("redeeming");

            const result =
                await redeemRTB(tokenId);

            /*
             * STEP 3
             * Sync txHash to backend
             */
            setFlowStatus("syncing");

            const redeemResponse =
                await submitRedeemTx(
                    result.txHash
                );

            const syncedOrder =
                redeemResponse?.data;

            if (
                syncedOrder?.rttTokenId !==
                undefined &&
                syncedOrder?.rttTokenId !== null
            ) {
                setRTTTokenId(
                    Number(
                        syncedOrder.rttTokenId
                    )
                );
            }

            setFlowStatus("success");

        } catch (err) {
            console.error(
                "RTB purchase failed:",
                err
            );

            setFlowStatus("error");

            setFlowError(
                err instanceof Error
                    ? err.message
                    : "Không thể hoàn tất quyền mua."
            );
        }
    };

    if (loading) {
        return (
            <PageContainer>
                <div className="flex min-h-[500px] items-center justify-center">
                    <Loader2
                        size={32}
                        className="animate-spin text-sky-400"
                    />
                </div>
            </PageContainer>
        );
    }

    if (error || !rtb) {
        return (
            <PageContainer>

                <div className="rounded-[28px] border border-red-400/20 bg-red-400/[0.05] p-10 text-center">

                    <AlertCircle
                        size={32}
                        className="mx-auto text-red-400"
                    />

                    <h2 className="mt-4 text-xl font-bold text-white">
                        Unable to load RTB
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                        {error}
                    </p>

                    <Link
                        to="/collection"
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-950"
                    >
                        <ArrowLeft size={16} />

                        Back to Collection
                    </Link>

                </div>

            </PageContainer>
        );
    }

    return (
        <PageContainer>

            <div className="mb-8">

                <Link
                    to="/collection"
                    className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-white"
                >
                    <ArrowLeft size={16} />

                    My Collection
                </Link>

            </div>

            <div className="grid gap-8 lg:grid-cols-[1fr_420px]">

                {/* LEFT */}

                <section>

                    <div className="overflow-hidden rounded-[30px] border border-white/[0.08] bg-slate-900/70">

                        <div className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-8 sm:p-10">

                            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

                            <div className="relative">

                                <div className="flex items-start justify-between">

                                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
                                        <Ticket size={30} />
                                    </div>

                                    <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider">
                                        RTB
                                    </span>

                                </div>

                                <p className="mt-10 text-sm font-medium text-blue-100">
                                    Right-to-Buy
                                </p>

                                <h1 className="mt-2 text-4xl font-black text-white">
                                    #{tokenId}
                                </h1>

                                <p className="mt-3 font-mono text-sm text-blue-100">
                                    {rtb.matchId}
                                </p>

                            </div>

                        </div>

                        <div className="p-8">

                            <div className="grid gap-5 sm:grid-cols-2">

                                <Info
                                    label="Match"
                                    value={rtb.matchId}
                                />

                                <Info
                                    label="Token ID"
                                    value={`#${tokenId}`}
                                />

                                <Info
                                    label="Owner"
                                    value={rtb.owner}
                                    mono
                                />

                                <Info
                                    label="Status"
                                    value="ACTIVE"
                                />

                            </div>

                        </div>

                    </div>

                </section>

                {/* RIGHT */}

                <aside>

                    <div className="sticky top-28 space-y-5">

                        <div className="rounded-[28px] border border-white/[0.08] bg-slate-900/70 p-6">

                            <div className="flex items-center gap-3">

                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-400/10 text-sky-300">
                                    <ShieldCheck size={20} />
                                </div>

                                <div>
                                    <h2 className="font-bold text-white">
                                        Use your right
                                    </h2>

                                    <p className="text-xs text-slate-500">
                                        Convert RTB into RTT
                                    </p>
                                </div>

                            </div>

                            <p className="mt-5 text-sm leading-6 text-slate-400">
                                Use this RTB to purchase your
                                official ticket right. Once
                                redeemed, this RTB will be burned
                                and a new RTT will be minted to
                                your wallet.
                            </p>

                            {!connected ? (

                                <button
                                    type="button"
                                    onClick={connect}
                                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3.5 text-sm font-bold text-slate-950"
                                >
                                    <Wallet size={17} />

                                    Connect Wallet
                                </button>

                            ) : !isOwner ? (

                                <div className="mt-6 rounded-xl border border-red-400/20 bg-red-400/[0.05] p-4">

                                    <p className="text-sm font-semibold text-red-300">
                                        You do not own this RTB.
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Only the current owner can
                                        redeem this token.
                                    </p>

                                </div>

                            ) : !isFuji ? (

                                <NetworkGuard>
                                    <div />
                                </NetworkGuard>

                            ) : (

                                <button
                                    type="button"
                                    onClick={() =>
                                        setPurchaseOpen(true)
                                    }
                                    disabled={
                                        flowStatus !==
                                        "idle" &&
                                        flowStatus !==
                                        "error"
                                    }
                                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-sky-400 px-4 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-sky-300 disabled:opacity-50"
                                >
                                    <Ticket size={17} />

                                    Use Right to Buy
                                </button>

                            )}

                        </div>

                        {/* Transaction status */}

                        {flowStatus !== "idle" && (

                            <FlowStatus
                                status={flowStatus}
                                error={flowError}
                                orderId={orderId}
                                rttTokenId={rttTokenId}
                                onCollection={() =>
                                    navigate(
                                        "/collection"
                                    )
                                }
                            />

                        )}

                    </div>

                </aside>

            </div>

            <RTBPurchaseModal
                open={purchaseOpen}
                tokenId={tokenId}
                matchId={rtb.matchId}
                price={100}
                walletAddress={
                    address ?? ""
                }
                loading={
                    flowStatus ===
                        "creating-order" ||
                    flowStatus ===
                        "redeeming" ||
                    flowStatus ===
                        "syncing"
                }
                onClose={() =>
                    setPurchaseOpen(false)
                }
                onSubmit={
                    handlePurchase
                }
            />

        </PageContainer>
    );
}

function PageContainer({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8">
            {children}
        </main>
    );
}

function Info({
    label,
    value,
    mono = false,
}: {
    label: string;
    value: string;
    mono?: boolean;
}) {
    return (
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4">

            <p className="text-xs text-slate-500">
                {label}
            </p>

            <p
                className={[
                    "mt-2 truncate text-sm font-semibold text-slate-200",
                    mono ? "font-mono" : "",
                ].join(" ")}
            >
                {value}
            </p>

        </div>
    );
}

function FlowStatus({
    status,
    error,
    orderId,
    rttTokenId,
    onCollection,
}: {
    status: FlowStatus;
    error: string | null;
    orderId: string | null;
    rttTokenId: number | null;
    onCollection: () => void;
}) {
    if (status === "error") {
        return (
            <div className="rounded-[24px] border border-red-400/20 bg-red-400/[0.05] p-5">

                <div className="flex items-start gap-3">

                    <AlertCircle
                        size={19}
                        className="mt-0.5 text-red-400"
                    />

                    <div>

                        <h3 className="font-semibold text-white">
                            Transaction failed
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-slate-400">
                            {error}
                        </p>

                    </div>

                </div>

            </div>
        );
    }

    if (status === "success") {
        return (
            <div className="rounded-[24px] border border-emerald-400/20 bg-emerald-400/[0.05] p-5">

                <CheckCircle2
                    size={22}
                    className="text-emerald-400"
                />

                <h3 className="mt-3 font-bold text-white">
                    RTB redeemed successfully
                </h3>

                <p className="mt-2 text-xs leading-5 text-slate-400">
                    Your RTB has been burned and your RTT
                    has been created.
                </p>

                {orderId && (
                    <p className="mt-3 font-mono text-xs text-slate-500">
                        Order: {orderId}
                    </p>
                )}

                {rttTokenId !== null && (
                    <p className="mt-1 font-mono text-xs text-emerald-300">
                        RTT: #{rttTokenId}
                    </p>
                )}

                <button
                    type="button"
                    onClick={onCollection}
                    className="mt-4 w-full rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-950"
                >
                    Open My Collection
                </button>

            </div>
        );
    }

    const messages: Record<
        "idle" | "creating-order" | "waiting-wallet" | "redeeming" | "syncing",
        string
        > = {
        idle: "",
        "creating-order": "Đang tạo đơn hàng...",
        "waiting-wallet": "Đang chờ xác nhận từ ví...",
        redeeming: "Đang đổi RTB thành RTT...",
        syncing: "Đang đồng bộ dữ liệu..."
        };

    return (
        <div className="rounded-[24px] border border-sky-400/20 bg-sky-400/[0.05] p-5">

            <div className="flex items-center gap-3">

                <Loader2
                    size={19}
                    className="animate-spin text-sky-400"
                />

                <div>

                    <h3 className="font-semibold text-white">
                        Processing
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                        {messages[status]}
                    </p>

                </div>

            </div>

        </div>
    );
}