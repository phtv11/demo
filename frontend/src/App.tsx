import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Collection from "./pages/Collection";
import Ticket from "./pages/Ticket";
// Future pages
// import Matches from "./pages/Matches";
// import MatchDetail from "./pages/MatchDetail";
import RTBPacks from "./pages/RTBPacks";
import RTBDetail from "./pages/RTBDetail";
import RTBPackDetail from "./pages/RTBPackDetail.tsx";
// import RTTDetail from "./pages/RTTDetail";
// import Orders from "./pages/Orders";

// Manager
// import ManagerDashboard from "./pages/manager/Dashboard";
// import ManagerMatches from "./pages/manager/Matches";
// import ManagerPacks from "./pages/manager/Packs";

// Admin
// import AdminDashboard from "./pages/admin/Dashboard";
// import AdminUsers from "./pages/admin/Users";
// import AdminManagers from "./pages/admin/Managers";
// import AdminOrders from "./pages/admin/Orders";
// import AdminRevenue from "./pages/admin/Revenue";
// import AdminTransactions from "./pages/admin/Transactions";

function App() {
    return (
        <BrowserRouter>
            <div className="min-h-screen bg-[#050816] text-white">
                <Navbar />

                <main className="min-h-screen pt-[76px]">
                    <Routes>

                        {/* =========================
                            PUBLIC / FAN
                        ========================= */}

                        <Route
                            path="/"
                            element={<Home />}
                        />

                        <Route
                            path="/collection"
                            element={<Collection />}
                        />

                        <Route
                            path="/ticket"
                            element={<Ticket />}
                        />

                        {/* =========================
                            FUTURE FAN ROUTES
                        ========================= */}

                        {/*
                        <Route
                            path="/matches"
                            element={<Matches />}
                        />

                        <Route
                            path="/matches/:matchId"
                            element={<MatchDetail />}
                        />
                        */}
                        <Route
                            path="/drop-packs"
                            element={<RTBPacks />}
                        />
                        <Route
                            path="/drop-packs/:packId"
                            element={<RTBPackDetail />}
                        />
                        <Route
                            path="/rtb/:tokenId"
                            element={<RTBDetail />}
                        />
                        {/*
                        <Route
                            path="/rtt/:tokenId"
                            element={<RTTDetail />}
                        />

                        <Route
                            path="/orders"
                            element={<Orders />}
                        />
                        */}

                        {/* =========================
                            MANAGER
                        ========================= */}

                        {/*
                        <Route
                            path="/manager"
                            element={<ManagerDashboard />}
                        />

                        <Route
                            path="/manager/matches"
                            element={<ManagerMatches />}
                        />

                        <Route
                            path="/manager/packs"
                            element={<ManagerPacks />}
                        />
                        */}

                        {/* =========================
                            ADMIN
                        ========================= */}

                        {/*
                        <Route
                            path="/admin"
                            element={<AdminDashboard />}
                        />

                        <Route
                            path="/admin/users"
                            element={<AdminUsers />}
                        />

                        <Route
                            path="/admin/managers"
                            element={<AdminManagers />}
                        />

                        <Route
                            path="/admin/orders"
                            element={<AdminOrders />}
                        />

                        <Route
                            path="/admin/revenue"
                            element={<AdminRevenue />}
                        />

                        <Route
                            path="/admin/transactions"
                            element={<AdminTransactions />}
                        />
                        */}

                        {/* =========================
                            FALLBACK
                        ========================= */}

                        <Route
                            path="*"
                            element={<Navigate to="/" replace />}
                        />

                    </Routes>
                </main>
            </div>
        </BrowserRouter>
    );
}

export default App;