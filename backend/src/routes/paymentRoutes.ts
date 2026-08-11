import { Router } from "express";

import {
    purchasePack,
    getOrder,
    submitRedeemTx,
    updateOrderStatus
} from "../controllers/paymentController";

const router = Router();


// ============================================
// Mua RTB Pack
//
// FE gửi:
// {
//     userAddress,
//     idempotencyKey
// }
//
// packId nằm trong URL.
//
// Backend tự lấy:
// - price từ rtb_packs
// - matchId từ rtb_packs
// ============================================

router.post(
    "/packs/:packId/purchase",
    purchasePack
);


// ============================================
// Lấy Order
// ============================================

router.get(
    "/order/:orderId",
    getOrder
);


// ============================================
// FE gửi txHash sau khi redeem RTB
// RTB -> RTT
// ============================================

router.post(
    "/redeem",
    submitRedeemTx
);


// ============================================
// Update Order Status
// Dùng cho backend/indexer/admin
// ============================================

router.put(
    "/order/status",
    updateOrderStatus
);


export default router;