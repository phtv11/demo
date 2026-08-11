import {
    CalendarDays,
    MapPin,
    Trophy,
    Users,
} from "lucide-react";

import type { Match } from "../types/match";

interface Props {
    match: Match;
}

function formatDate(date: string) {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return date;
    }

    return parsedDate.toLocaleDateString("en-US", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

export default function MatchCard({ match }: Props) {
    return (
        <article
            className="
                group
                overflow-hidden
                rounded-[28px]
                border border-white/[0.08]
                bg-slate-900/70
                shadow-2xl shadow-black/20
                backdrop-blur-xl
                transition duration-300
                hover:-translate-y-1
                hover:border-sky-400/30
                hover:bg-slate-900/90
            "
        >

            {/* Header */}

            <div
                className="
                    relative
                    overflow-hidden
                    bg-gradient-to-br
                    from-blue-700
                    via-blue-600
                    to-cyan-500
                    px-6
                    py-7
                "
            >

                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />

                <div className="relative">

                    <div className="mb-5 flex items-center justify-between">

                        <div
                            className="
                                flex
                                h-11
                                w-11
                                items-center
                                justify-center
                                rounded-2xl
                                bg-white/15
                                ring-1
                                ring-white/20
                            "
                        >
                            <Trophy size={20} />
                        </div>

                        <span
                            className="
                                rounded-full
                                border border-white/20
                                bg-white/10
                                px-3
                                py-1.5
                                text-[11px]
                                font-bold
                                uppercase
                                tracking-wider
                                text-white/90
                            "
                        >
                            FIFA WC 2026
                        </span>

                    </div>

                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-100">
                        Match
                    </p>

                    <h3 className="mt-1 text-xl font-bold text-white">
                        {match.name}
                    </h3>

                </div>

            </div>

            {/* Content */}

            <div className="p-6">

                {/* Match ID */}

                <div className="mb-5">

                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                        Match ID
                    </p>

                    <p className="mt-1 font-mono text-sm text-slate-300">
                        {match.matchId}
                    </p>

                </div>

                {/* Information */}

                <div className="space-y-4">

                    <div className="flex items-center gap-3">

                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-400/10 text-sky-300">
                            <CalendarDays size={17} />
                        </div>

                        <div>
                            <p className="text-xs text-slate-500">
                                Date
                            </p>

                            <p className="text-sm font-medium text-slate-200">
                                {formatDate(match.date)}
                            </p>
                        </div>

                    </div>

                    <div className="flex items-center gap-3">

                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-400/10 text-sky-300">
                            <MapPin size={17} />
                        </div>

                        <div className="min-w-0">
                            <p className="text-xs text-slate-500">
                                Stadium
                            </p>

                            <p className="truncate text-sm font-medium text-slate-200">
                                {match.stadium}
                            </p>
                        </div>

                    </div>

                    <div className="flex items-center gap-3">

                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-400/10 text-sky-300">
                            <Users size={17} />
                        </div>

                        <div>
                            <p className="text-xs text-slate-500">
                                Capacity
                            </p>

                            <p className="text-sm font-medium text-slate-200">
                                {match.totalSeats.toLocaleString()} seats
                            </p>
                        </div>

                    </div>

                </div>

                {/* Footer */}

                <div className="mt-6 border-t border-white/[0.06] pt-5">

                    <button
                        type="button"
                        className="
                            w-full
                            rounded-xl
                            border border-white/[0.08]
                            bg-white/[0.04]
                            px-4
                            py-3
                            text-sm
                            font-semibold
                            text-slate-200
                            transition
                            hover:border-sky-400/30
                            hover:bg-sky-400/[0.08]
                            hover:text-white
                        "
                    >
                        View Match
                    </button>

                </div>

            </div>

        </article>
    );
}