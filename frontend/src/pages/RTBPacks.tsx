import {
    ArrowRight,
    Package,
    RefreshCw,
    Sparkles,
    Ticket,
} from "lucide-react";

import {
    useEffect,
    useState,
} from "react";

import {
    Link,
} from "react-router-dom";

import {
    getRTBPacks,
} from "../services/api";

import type {
    RTBPack,
} from "../types/pack";

export default function RTBPacks() {

    const [packs, setPacks] =
        useState<RTBPack[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);


    useEffect(() => {

        async function loadPacks() {

            try {

                setLoading(true);
                setError(null);

                const response =
                    await getRTBPacks();

                /*
                 * Hỗ trợ cả:
                 *
                 * [
                 *   {...}
                 * ]
                 *
                 * hoặc:
                 *
                 * {
                 *   data: [...]
                 * }
                 */

                const data =
                    Array.isArray(response)
                        ? response
                        : response?.data;

                setPacks(
                    Array.isArray(data)
                        ? data
                        : []
                );

            } catch (err) {

                console.error(
                    "Failed to load RTB packs:",
                    err
                );

                setError(
                    "Unable to load RTB Packs."
                );

            } finally {

                setLoading(false);

            }

        }

        loadPacks();

    }, []);


    return (

        <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8">

            {/* ========================= */}
            {/* HEADER */}
            {/* ========================= */}

            <section className="mb-12">

                <div className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] text-sky-300">

                    <Sparkles size={15} />

                    FIFA World Cup 2026

                </div>


                <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl">

                    Drop Packs

                </h1>


                <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400">

                    Discover Right-to-Buy packs and secure
                    priority access to selected FIFA World Cup
                    2026 ticket opportunities.

                </p>

            </section>


            {/* ========================= */}
            {/* LOADING */}
            {/* ========================= */}

            {loading && (

                <section className="rounded-[28px] border border-white/[0.08] bg-slate-900/60 p-16">

                    <div className="flex flex-col items-center text-center">

                        <RefreshCw
                            size={28}
                            className="animate-spin text-sky-400"
                        />

                        <h2 className="mt-5 text-xl font-semibold text-white">

                            Loading Drop Packs

                        </h2>

                        <p className="mt-2 text-sm text-slate-500">

                            Fetching available packs
                            from the tournament backend.

                        </p>

                    </div>

                </section>

            )}


            {/* ========================= */}
            {/* ERROR */}
            {/* ========================= */}

            {!loading && error && (

                <section className="rounded-[28px] border border-red-400/20 bg-red-400/[0.05] p-12">

                    <div className="text-center">

                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-400/10 text-red-300">

                            <Package size={28} />

                        </div>

                        <h2 className="mt-5 text-xl font-semibold text-white">

                            Unable to load packs

                        </h2>

                        <p className="mt-2 text-sm text-slate-500">

                            {error}

                        </p>

                    </div>

                </section>

            )}


            {/* ========================= */}
            {/* EMPTY */}
            {/* ========================= */}

            {!loading &&
                !error &&
                packs.length === 0 && (

                    <section className="rounded-[28px] border border-white/[0.08] bg-slate-900/60 p-16">

                        <div className="flex flex-col items-center text-center">

                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-400/10 text-sky-300">

                                <Package size={28} />

                            </div>


                            <h2 className="mt-5 text-xl font-semibold text-white">

                                No Drop Packs Available

                            </h2>


                            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">

                                New RTB Packs will appear here
                                when they are published by the
                                tournament manager.

                            </p>

                        </div>

                    </section>

                )}


            {/* ========================= */}
            {/* PACK LIST */}
            {/* ========================= */}

            {!loading &&
                !error &&
                packs.length > 0 && (

                    <section>

                        <div className="mb-6 flex items-center justify-between">

                            <div>

                                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">

                                    Available drops

                                </p>

                                <h2 className="mt-1 text-2xl font-bold text-white">

                                    RTB Packs

                                </h2>

                            </div>


                            <span className="text-sm text-slate-500">

                                {packs.length}{" "}
                                {packs.length === 1
                                    ? "pack"
                                    : "packs"}

                            </span>

                        </div>


                        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

                            {packs.map(
                                (pack) => (

                                    <PackCard
                                        key={pack.packId}
                                        pack={pack}
                                    />

                                )
                            )}

                        </div>

                    </section>

                )}

        </main>

    );
}


/* ================================================= */
/* PACK CARD */
/* ================================================= */

function PackCard({
    pack,
}: {
    pack: RTBPack;
}) {

    const available =
        pack.available !== false;


    return (

        <article className="group overflow-hidden rounded-[28px] border border-white/[0.08] bg-slate-900/70 transition duration-300 hover:-translate-y-1 hover:border-white/[0.15]">


            {/* IMAGE */}

            <div className="relative aspect-[16/10] overflow-hidden bg-slate-800">

                {pack.image ? (

                    <img
                        src={pack.image}
                        alt={pack.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                ) : (

                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 to-blue-950">

                        <Package
                            size={56}
                            className="text-sky-300/50"
                        />

                    </div>

                )}


                {/* STATUS */}

                <div className="absolute left-4 top-4">

                    <span
                        className={[
                            "rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider",

                            available
                                ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                                : "border-red-400/20 bg-red-400/10 text-red-300",
                        ].join(" ")}
                    >

                        {available
                            ? "Available"
                            : "Sold Out"}

                    </span>

                </div>

            </div>


            {/* CONTENT */}

            <div className="p-6">


                <h3 className="text-xl font-bold text-white">

                    {pack.name}

                </h3>


                <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-400">

                    {pack.description ||
                        "Right-to-Buy pack for FIFA World Cup 2026 ticket access."}

                </p>


                {/* INFO */}

                <div className="mt-6 grid grid-cols-2 gap-3">


                    <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-4">

                        <div className="flex items-center gap-2 text-slate-500">

                            <Ticket size={15} />

                            <span className="text-xs">
                                RTB
                            </span>

                        </div>


                        <p className="mt-2 font-semibold text-white">

                            {pack.quantity ?? 1}

                        </p>

                    </div>


                    <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-4">

                        <p className="text-xs text-slate-500">
                            Match
                        </p>


                        <p className="mt-2 truncate font-semibold text-white">

                            {pack.matchId ||
                                "Multiple"}

                        </p>

                    </div>

                </div>


                {/* FOOTER */}

                <div className="mt-6 flex items-end justify-between gap-4">


                    <div>

                        <p className="text-xs uppercase tracking-wider text-slate-500">

                            Price

                        </p>


                        <p className="mt-1 text-2xl font-black text-white">

                            ${Number(
                                pack.price
                            ).toFixed(2)}

                        </p>

                    </div>


                    <Link
                        to={`/drop-packs/${pack.packId}`}
                        className={[
                            "flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition",

                            available
                                ? "bg-white text-slate-950 hover:bg-sky-50"
                                : "cursor-not-allowed border border-white/[0.08] text-slate-500",
                        ].join(" ")}
                        onClick={(event) => {

                            if (!available) {
                                event.preventDefault();
                            }

                        }}
                    >

                        {available
                            ? "View Pack"
                            : "Sold Out"}

                        {available && (
                            <ArrowRight
                                size={16}
                            />
                        )}

                    </Link>

                </div>

            </div>

        </article>

    );
}