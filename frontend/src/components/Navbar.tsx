import {
    ChevronDown,
    LayoutDashboard,
    Menu,
    Package,
    Ticket,
    Trophy,
    User,
    Wallet,
    X,
} from "lucide-react";

import {
    Link,
    NavLink,
} from "react-router-dom";

import {
    useState,
} from "react";

import { useWallet } from "../context/WalletContext";

function shortenAddress(address: string) {
    if (!address) return "";

    return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function Navbar() {
    const {
        address,
        connected,
        loading,
        connect,
        disconnect,
    } = useWallet();

    const [mobileOpen, setMobileOpen] = useState(false);

    const navItems = [
        {
            to: "/",
            label: "Home",
            icon: Trophy,
        },
        {
            to: "/collection",
            label: "My Collection",
            icon: Package,
        },
        {
            to: "/ticket",
            label: "My Tickets",
            icon: Ticket,
        },
        {
            to: "/drop-packs",
            label: "RTB Packs",
            icon: Package,
        },
    ];

    return (
        <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.06] bg-[#050816]/85 backdrop-blur-2xl">

            <div className="mx-auto flex h-[76px] max-w-[1400px] items-center px-4 sm:px-6 lg:px-8">

                {/* Logo */}

                <Link
                    to="/"
                    className="group flex items-center gap-3"
                    onClick={() => setMobileOpen(false)}
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 shadow-lg shadow-blue-500/20">
                        <Trophy
                            size={20}
                            strokeWidth={2.5}
                            className="text-white"
                        />
                    </div>

                    <div className="hidden sm:block">
                        <div className="text-sm font-bold tracking-[0.18em] text-white">
                            FIFA
                        </div>

                        <div className="text-[10px] font-semibold tracking-[0.28em] text-sky-400">
                            COLLECT
                        </div>
                    </div>
                </Link>

                {/* Desktop navigation */}

                <nav className="ml-10 hidden items-center gap-1 lg:flex">

                    {navItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                className={({ isActive }) =>
                                    [
                                        "flex items-center gap-2 rounded-xl px-4 py-2.5",
                                        "text-sm font-medium transition-all",
                                        isActive
                                            ? "bg-white/[0.08] text-white"
                                            : "text-slate-400 hover:bg-white/[0.04] hover:text-white",
                                    ].join(" ")
                                }
                            >
                                <Icon size={16} />
                                {item.label}
                            </NavLink>
                        );
                    })}

                </nav>

                {/* Right side */}

                <div className="ml-auto flex items-center gap-3">

                    {/* Future dashboard */}

                    <div className="hidden items-center gap-1 xl:flex">

                        <button
                            type="button"
                            className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-slate-400 transition hover:bg-white/[0.04] hover:text-white"
                        >
                            <LayoutDashboard size={16} />

                            Dashboard

                            <ChevronDown size={14} />
                        </button>

                    </div>

                    {/* Wallet */}

                    {connected && address ? (

                        <button
                            type="button"
                            onClick={disconnect}
                            className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.08] px-3.5 py-2.5 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-400/[0.14]"
                        >
                            <Wallet size={16} />

                            <span className="hidden sm:inline">
                                {shortenAddress(address)}
                            </span>

                            <span className="sm:hidden">
                                <User size={15} />
                            </span>
                        </button>

                    ) : (

                        <button
                            type="button"
                            onClick={connect}
                            disabled={loading}
                            className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-sky-50 disabled:opacity-60"
                        >
                            <Wallet size={16} />

                            {loading
                                ? "Connecting..."
                                : "Connect Wallet"
                            }
                        </button>

                    )}

                    {/* Mobile menu */}

                    <button
                        type="button"
                        onClick={() => setMobileOpen((value) => !value)}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-slate-300 lg:hidden"
                        aria-label="Toggle navigation"
                    >
                        {mobileOpen
                            ? <X size={20} />
                            : <Menu size={20} />
                        }
                    </button>

                </div>

            </div>

            {/* Mobile navigation */}

            {mobileOpen && (

                <div className="border-t border-white/[0.06] bg-[#050816]/95 px-4 py-4 lg:hidden">

                    <nav className="mx-auto flex max-w-[1400px] flex-col gap-1">

                        {navItems.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    onClick={() => setMobileOpen(false)}
                                    className={({ isActive }) =>
                                        [
                                            "flex items-center gap-3 rounded-xl px-4 py-3",
                                            "text-sm font-medium",
                                            isActive
                                                ? "bg-white/[0.08] text-white"
                                                : "text-slate-400 hover:bg-white/[0.04] hover:text-white",
                                        ].join(" ")
                                    }
                                >
                                    <Icon size={18} />
                                    {item.label}
                                </NavLink>
                            );
                        })}

                    </nav>

                </div>

            )}

        </header>
    );
}