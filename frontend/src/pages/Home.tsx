import {
    AlertCircle,
    ArrowRight,
    CalendarDays,
    Loader2,
    RefreshCw,
    ShieldCheck,
    Sparkles,
    Ticket,
    Trophy,
} from "lucide-react";

import HeroBanner from "../components/HeroBanner";
import MatchCard from "../components/MatchCard";
import { useMatches } from "../hooks/useMatches";

export default function Home() {
    const {
        matches,
        loading,
        error,
        reload,
    } = useMatches();

    return (
        <main className="w-full">

            <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">

                {/* =========================
                    HERO
                ========================= */}

                <section className="pt-6">
                    <HeroBanner />
                </section>

                {/* =========================
                    COLLECTION
                ========================= */}

                <section className="py-20">

                    <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

                        <div>

                            <div className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] text-sky-300">
                                <Sparkles size={15} />
                                Start your collection
                            </div>

                            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                                FIFA Collect Pack
                            </h2>

                            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
                                Get your Right-to-Buy and unlock priority access
                                to FIFA World Cup 2026 tickets.
                            </p>

                        </div>

                        <div className="flex items-center gap-2 self-start rounded-2xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-slate-300 lg:self-auto">
                            <ShieldCheck
                                size={16}
                                className="text-emerald-400"
                            />

                            Avalanche Fuji
                        </div>

                    </div>

                    

                </section>

                {/* =========================
                    MATCHES
                ========================= */}

                <section className="pb-24">

                    <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">

                        <div>

                            <div className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] text-sky-300">
                                <CalendarDays size={15} />
                                Tournament schedule
                            </div>

                            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                                Featured Matches
                            </h2>

                            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
                                Browse matches available in the FIFA World Cup
                                2026 collection.
                            </p>

                        </div>

                        {!loading && !error && (

                            <div className="flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-slate-300">

                                <Trophy
                                    size={16}
                                    className="text-sky-400"
                                />

                                {matches.length} matches

                            </div>

                        )}

                    </div>

                    {/* Loading */}

                    {loading && (

                        <div className="flex min-h-[280px] items-center justify-center rounded-[28px] border border-white/[0.08] bg-slate-900/50">

                            <div className="flex flex-col items-center gap-4">

                                <Loader2
                                    size={32}
                                    className="animate-spin text-sky-400"
                                />

                                <p className="text-sm text-slate-400">
                                    Loading matches...
                                </p>

                            </div>

                        </div>

                    )}

                    {/* Error */}

                    {!loading && error && (

                        <div className="rounded-[28px] border border-red-400/20 bg-red-400/[0.05] p-8">

                            <div className="flex flex-col items-center text-center">

                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-400/10 text-red-400">
                                    <AlertCircle size={22} />
                                </div>

                                <h3 className="mt-4 text-lg font-semibold text-white">
                                    Unable to load matches
                                </h3>

                                <p className="mt-2 max-w-lg text-sm text-slate-400">
                                    {error}
                                </p>

                                <button
                                    type="button"
                                    onClick={reload}
                                    className="mt-5 flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-sky-50"
                                >
                                    <RefreshCw size={15} />
                                    Try again
                                </button>

                            </div>

                        </div>

                    )}

                    {/* Empty */}

                    {!loading && !error && matches.length === 0 && (

                        <div className="rounded-[28px] border border-white/[0.08] bg-slate-900/50 p-12">

                            <div className="flex flex-col items-center text-center">

                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.05] text-slate-500">
                                    <Ticket size={24} />
                                </div>

                                <h3 className="mt-5 text-lg font-semibold text-white">
                                    No matches available
                                </h3>

                                <p className="mt-2 text-sm text-slate-500">
                                    Matches will appear here once they are added
                                    by the tournament manager.
                                </p>

                            </div>

                        </div>

                    )}

                    {/* Matches */}

                    {!loading && !error && matches.length > 0 && (

                        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

                            {matches.map((match) => (
                                <MatchCard
                                    key={match.matchId}
                                    match={match}
                                />
                            ))}

                        </div>

                    )}

                    {/* View all */}

                    {!loading && !error && matches.length > 0 && (

                        <div className="mt-10 flex justify-center">

                            <button
                                type="button"
                                className="group flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-sky-400/30 hover:bg-sky-400/[0.08] hover:text-white"
                            >
                                View all matches

                                <ArrowRight
                                    size={16}
                                    className="transition-transform group-hover:translate-x-1"
                                />
                            </button>

                        </div>

                    )}

                </section>

            </div>

        </main>
    );
}