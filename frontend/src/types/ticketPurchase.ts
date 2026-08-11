export interface TicketPurchaseForm {
    matchId: string;
    category: string;
    seat: string;

    fullName: string;
    email: string;
    identityNumber: string;
}

export interface TicketPurchaseOrder {
    orderId: string;
    status: string;

    userId: string;
    matchId: string;

    category: string;
    seat: string;

    price: number;

    rtbTokenId: number;
    rttTokenId: number | null;

    txHash: string | null;
}