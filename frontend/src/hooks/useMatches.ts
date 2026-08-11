import { useCallback, useEffect, useState } from "react";
import { getMatches } from "../services/api";
import type { Match } from "../types/match";

interface UseMatchesResult {
    matches: Match[];
    loading: boolean;
    error: string | null;
    reload: () => Promise<void>;
}

export function useMatches(): UseMatchesResult {
    const [matches, setMatches] = useState<Match[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadMatches = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const data = await getMatches();

            if (!data?.success) {
                throw new Error("Không thể lấy danh sách trận đấu.");
            }

            setMatches(data.matches ?? []);
        } catch (err) {
            console.error("Load matches failed:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Không thể tải danh sách trận đấu."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadMatches();
    }, [loadMatches]);

    return {
        matches,
        loading,
        error,
        reload: loadMatches,
    };
}