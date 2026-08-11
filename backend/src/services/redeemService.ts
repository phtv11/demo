import { ethers } from "ethers";

import {
    findOrderByRtbTokenId,
    updateOrderStatus as updateOrderStatusRepo
} from "../repositories/orderRepository";

import {
    findMatchById
} from "../repositories/matchRepository";

import {
    ownerOf,
    getTokenInfo,
    exists
} from "./rtbService";


// ============================================
// Lấy thông tin để Redeem RTB
// ============================================

export async function getRedeemInfo(
    rtbTokenId: number
) {

    if (!Number.isInteger(rtbTokenId) || rtbTokenId <= 0) {
        throw new Error("RTB Token ID không hợp lệ");
    }


    // ========================================
    // Kiểm tra RTB còn tồn tại
    // ========================================

    const tokenExists =
        await exists(rtbTokenId);

    if (!tokenExists) {
        throw new Error(
            "RTB không tồn tại hoặc đã được redeem"
        );
    }


    // ========================================
    // Lấy owner
    // ========================================

    const owner =
        await ownerOf(rtbTokenId);


    // ========================================
    // Lấy TokenInfo từ Smart Contract
    // ========================================

    const tokenInfo =
        await getTokenInfo(rtbTokenId);


    // ========================================
    // Lấy Order
    // ========================================

    const order =
        await findOrderByRtbTokenId(
            rtbTokenId
        );

    if (!order) {
        throw new Error(
            "Không tìm thấy Order của RTB"
        );
    }


    // ========================================
    // Kiểm tra Match
    // ========================================

    const match =
        await findMatchById(
            tokenInfo.matchId
        );

    if (!match) {
        throw new Error(
            "Không tìm thấy Match của RTB"
        );
    }


    // ========================================
    // Kiểm tra Order đã Redeem chưa
    // ========================================

    if (
        order.status === "REDEEMED" ||
        order.rttTokenId !== null
    ) {

        throw new Error(
            "RTB này đã được redeem"
        );

    }


    // ========================================
    // Kiểm tra owner
    // ========================================

    if (
        owner.toLowerCase() !==
        order.userId.toLowerCase()
    ) {

        throw new Error(
            "Ví hiện tại không khớp với Order"
        );

    }


    return {

        rtbTokenId,

        owner,

        tokenInfo: {

            matchId:
                tokenInfo.matchId,

            mintedAt:
                tokenInfo.mintedAt

        },

        match,

        order,

        canRedeem: true

    };
}