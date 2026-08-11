import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

interface Match {
    matchId: string;
    name: string;
    date: string;
    stadium: string | null;
    totalSeats: number;
}

interface Pack {
    packId: string;
    name: string;
    description: string | null;
    matchId: string;
    price: number;
    quantity: number;
    soldQuantity: number;
    image: string | null;
    available: boolean;
    saleStartAt: string;
    saleEndAt: string;

    remaining: number;
    isSoldOut: boolean;
    isBeforeSale: boolean;
    isAfterSale: boolean;
    isWithinSaleWindow: boolean;
    purchasable: boolean;

    match: Match;
}

interface ApiResponse {
    success: boolean;
    data: Pack;
    message?: string;
}

export default function RTBPackDetail() {
    const { packId } = useParams<{ packId: string }>();
    const navigate = useNavigate();

    const [pack, setPack] = useState<Pack | null>(null);
    const [loading, setLoading] = useState(true);
    const [buying, setBuying] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!packId) {
            setError("Pack ID không hợp lệ");
            setLoading(false);
            return;
        }

        loadPack();
    }, [packId]);

    async function loadPack() {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `http://localhost:3000/api/packs/${packId}`
            );

            const result: ApiResponse = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Không thể lấy thông tin RTB Pack"
                );
            }

            setPack(result.data);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Không thể tải RTB Pack"
            );
        } finally {
            setLoading(false);
        }
    }

    async function handlePurchase() {
        if (!pack) return;

        if (!pack.purchasable) {
            return;
        }

        /*
         * Lấy wallet address từ hệ thống wallet của FE.
         *
         * Tạm thời dùng window.ethereum.
         */
        const ethereum = window.ethereum;

        if (!ethereum) {
            setError("Vui lòng cài MetaMask");
            return;
        }

        try {
            setBuying(true);
            setError("");

            const accounts = await ethereum.request({
                method: "eth_requestAccounts",
            }) as string[];

            const userAddress = accounts[0];

            if (!userAddress) {
                throw new Error("Không tìm thấy địa chỉ ví");
            }

            /*
             * Idempotency key:
             * giúp tránh tạo order/mint RTB trùng
             * khi user bấm mua nhiều lần.
             */
            const idempotencyKey =
                `RTB_PACK_${pack.packId}_${userAddress.toLowerCase()}`;

            const response = await fetch(
                `http://localhost:3000/api/payment/packs/${pack.packId}/purchase`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                    },

                    body: JSON.stringify({
                        userAddress,
                        idempotencyKey,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message ||
                    "Không thể mua RTB Pack"
                );
            }

            /*
             * Backend hiện tại mint RTB luôn.
             */
            navigate(
                `/rtb/${result.data.rtbTokenId}`
            );
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Mua RTB Pack thất bại"
            );
        } finally {
            setBuying(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                <p className="text-slate-400">
                    Loading RTB Pack...
                </p>
            </div>
        );
    }

    if (error && !pack) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-400 mb-4">
                        {error}
                    </p>

                    <button
                        onClick={() => navigate(-1)}
                        className="rounded-lg bg-slate-800 px-5 py-2 text-sm hover:bg-slate-700"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    if (!pack) {
        return null;
    }

    const matchDate = new Date(
        pack.match.date
    );

    const saleEnd = new Date(
        pack.saleEndAt
    );

    return (
        <div className="min-h-screen bg-slate-950 text-white">

            {/* Back */}
            <div className="mx-auto max-w-7xl px-6 pt-8">
                <button
                    onClick={() => navigate(-1)}
                    className="text-sm text-slate-400 hover:text-white"
                >
                    ← Back
                </button>
            </div>

            {/* Main */}
            <main className="mx-auto max-w-7xl px-6 py-8">

                <div className="grid gap-10 lg:grid-cols-2">

                    {/* Image */}
                    <div>
                        <div className="overflow-hidden rounded-2xl bg-slate-900 border border-slate-800">

                            {pack.image ? (
                                <img
                                    src={pack.image}
                                    alt={pack.name}
                                    className="aspect-[16/10] w-full object-cover"
                                />
                            ) : (
                                <div className="aspect-[16/10] flex items-center justify-center">
                                    <span className="text-slate-500">
                                        RTB
                                    </span>
                                </div>
                            )}

                        </div>
                    </div>

                    {/* Information */}
                    <div className="flex flex-col">

                        <div className="mb-3">
                            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-300">
                                RIGHT-TO-BUY
                            </span>
                        </div>

                        <h1 className="text-4xl font-bold tracking-tight">
                            {pack.name}
                        </h1>

                        {pack.description && (
                            <p className="mt-4 leading-7 text-slate-400">
                                {pack.description}
                            </p>
                        )}

                        {/* Match */}
                        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">

                            <p className="text-xs uppercase tracking-wider text-slate-500">
                                Match
                            </p>

                            <h2 className="mt-2 text-xl font-semibold">
                                {pack.match.name}
                            </h2>

                            <div className="mt-4 space-y-2 text-sm text-slate-400">

                                <p>
                                    <span className="text-slate-500">
                                        Match ID:
                                    </span>{" "}
                                    {pack.match.matchId}
                                </p>

                                <p>
                                    <span className="text-slate-500">
                                        Date:
                                    </span>{" "}
                                    {matchDate.toLocaleString()}
                                </p>

                                {pack.match.stadium && (
                                    <p>
                                        <span className="text-slate-500">
                                            Stadium:
                                        </span>{" "}
                                        {pack.match.stadium}
                                    </p>
                                )}

                            </div>

                        </div>

                        {/* Price */}
                        <div className="mt-8">

                            <p className="text-sm text-slate-500">
                                RTB Pack Price
                            </p>

                            <p className="mt-1 text-4xl font-bold">
                                {Number(pack.price).toLocaleString()}
                            </p>

                        </div>

                        {/* Quantity */}
                        <div className="mt-6 grid grid-cols-2 gap-4">

                            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                                <p className="text-xs text-slate-500">
                                    Remaining
                                </p>

                                <p className="mt-1 text-lg font-semibold">
                                    {pack.remaining}
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                                <p className="text-xs text-slate-500">
                                    Total
                                </p>

                                <p className="mt-1 text-lg font-semibold">
                                    {pack.quantity}
                                </p>
                            </div>

                        </div>

                        {/* Sale deadline */}
                        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900/50 p-4">

                            <p className="text-xs text-slate-500">
                                Sale ends
                            </p>

                            <p className="mt-1 font-medium">
                                {saleEnd.toLocaleString()}
                            </p>

                        </div>

                        {/* Error */}
                        {error && (
                            <p className="mt-5 text-sm text-red-400">
                                {error}
                            </p>
                        )}

                        {/* Buy */}
                        <button
                            onClick={handlePurchase}
                            disabled={
                                !pack.purchasable ||
                                buying
                            }
                            className="mt-8 w-full rounded-xl bg-white px-6 py-4 font-semibold text-black transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
                        >
                            {buying
                                ? "Processing..."
                                : pack.isSoldOut
                                    ? "SOLD OUT"
                                    : pack.isBeforeSale
                                        ? "SALE NOT STARTED"
                                        : pack.isAfterSale
                                            ? "SALE ENDED"
                                            : "BUY RTB PACK"}
                        </button>

                        {/* Important information */}
                        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900/30 p-5">

                            <p className="text-sm font-semibold">
                                About RTB
                            </p>

                            <p className="mt-2 text-sm leading-6 text-slate-400">
                                Buying this pack gives you a
                                Right-to-Buy for this specific
                                match. Seat and ticket category
                                are not selected at this stage.
                            </p>

                            <p className="mt-3 text-sm leading-6 text-slate-400">
                                You will select your ticket
                                category and seat when you use
                                the RTB right.
                            </p>

                        </div>

                    </div>
                </div>

            </main>
        </div>
    );
}

