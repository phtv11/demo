export interface Match {
    matchId: string;
    name: string;
    date: string;
    stadium: string;
    totalSeats: number;
}

export interface MatchResponse {
    success: boolean;
    matches: Match[];
}