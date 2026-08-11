import { ethers } from "ethers";
import { provider } from "../config/blockchain";
import RTB from "../contracts/FIFARTB.json";
import { mintRTB } from "./rtbService";
import {
    createOrder,
    findOrderById,
    findOrderByIdempotencyKey,
    findOrderByRtbTokenId,
    findOrderByUserAndPack,
    updateOrderAfterMint,
    updateOrderAfterRedeem,
    updateOrderStatus as updateOrderStatusRepo,
    OrderRow
} from "../repositories/orderRepository";

import {
    findPackById,
    incrementSoldQuantity
} from "../repositories/packRepository";

import {
    findMatchById
} from "../repositories/matchRepository";


// ============================================
// Mua RTB Pack
//
// Fan chỉ chọn:
// - packId
// - wallet
//
// Backend tự lấy:
// - matchId
// - price
//
// Chưa chọn:
// - category
// - seat
// ============================================

export async function purchasePack(
    userAddress: string,
    packId: string,
    idempotencyKey?: string
) {

    // ========================================
    // Validate input
    // ========================================

    if (!userAddress) {
        throw new Error("Thiếu địa chỉ user");
    }

    if (!packId) {
        throw new Error("Thiếu Pack ID");
    }

    const existingPurchase =
        await findOrderByUserAndPack(
            userAddress,
            packId
        );

    if (existingPurchase) {
        throw new Error(
            "Bạn đã mua RTB Pack này rồi"
        );
    }
    // ========================================
    // Idempotency
    // ========================================

    if (idempotencyKey) {

        const existing =
            await findOrderByIdempotencyKey(
                idempotencyKey
            );

        if (existing) {

            return {
                message: "Order đã tồn tại",

                orderId:
                    existing.id,

                status:
                    existing.status,

                packId:
                    existing.packId,

                matchId:
                    existing.matchId,

                price:
                    existing.price,

                rtbTokenId:
                    existing.rtbTokenId,

                txHash:
                    existing.txHash
            };
        }
    }


    // ========================================
    // Lấy Pack
    // ========================================

    const pack =
        await findPackById(packId);

    if (!pack) {

        throw new Error(
            "Không tìm thấy RTB Pack"
        );
    }


    // ========================================
    // Validate Pack
    // ========================================

    if (!pack.available) {

        throw new Error(
            "RTB Pack hiện không khả dụng"
        );
    }


    if (
        pack.soldQuantity >=
        pack.quantity
    ) {

        throw new Error(
            "RTB Pack đã hết"
        );
    }


    const now =
        new Date();


    if (
        now <
        new Date(pack.saleStartAt)
    ) {

        throw new Error(
            "RTB Pack chưa mở bán"
        );
    }


    if (
        now >
        new Date(pack.saleEndAt)
    ) {

        throw new Error(
            "RTB Pack đã hết thời gian mở bán"
        );
    }


    // ========================================
    // Match cố định của Pack
    // ========================================

    const match =
        await findMatchById(
            pack.matchId
        );

    if (!match) {

        throw new Error(
            "Match của Pack không tồn tại"
        );
    }


    // ========================================
    // Không được mua sau khi Match bắt đầu
    // ========================================

    if (
        now >=
        new Date(match.date)
    ) {

        throw new Error(
            "Trận đấu đã bắt đầu, không thể mua Pack"
        );
    }


    // ========================================
    // Tạo Order
    // ========================================

    const orderId =
        `ORDER_${Date.now()}`;


    const order: OrderRow = {

        id:
            orderId,

        userId:
            userAddress,

        packId:
            packId,

        matchId:
            pack.matchId,

        // Chưa chọn khi mua Pack
        category:
            null,

        // Chưa chọn khi mua Pack
        seat:
            null,

        price:
            Number(pack.price),

        status:
            "PENDING",

        rtbTokenId:
            null,

        rttTokenId:
            null,

        txHash:
            null,

        idempotencyKey:
            idempotencyKey || null,

        createdAt:
            new Date()
    };


    await createOrder(order);
    

    // ========================================
    // Mint RTB
    //
    // Backend dùng wallet/operator
    // để gọi Smart Contract
    // ========================================

    let minted;

    try {

        minted =
            await mintRTB(
                userAddress,
                pack.matchId
            );

    } catch (error) {

        // Không mint được RTB
        // Order vẫn tồn tại để trace lỗi

        await updateOrderStatusRepo(
            orderId,
            "MINT_FAILED"
        );

        throw error;
    }


    // ========================================
    // Cập nhật Order
    // ========================================

    const updatedOrder =
        await updateOrderAfterMint(

            orderId,

            minted.tokenId,

            minted.txHash
        );


    // ========================================
    // Chỉ tăng soldQuantity
    // sau khi RTB mint thành công
    // ========================================

    const reserved =
        await incrementSoldQuantity(
            packId
        );


    if (!reserved) {

        console.error(
            `RTB ${minted.tokenId} đã mint nhưng không thể cập nhật soldQuantity cho Pack ${packId}`
        );

        await updateOrderStatusRepo(
            orderId,
            "MINTED_RESERVE_FAILED"
        );

        throw new Error(
            "RTB đã được mint nhưng không thể cập nhật số lượng Pack"
        );
    }


    // ========================================
    // Response
    // ========================================

    return {

        message:
            "Mua RTB Pack thành công",

        orderId,

        packId,

        matchId:
            pack.matchId,

        price:
            Number(pack.price),

        rtbTokenId:
            minted.tokenId,

        txHash:
            minted.txHash,

        status:
            "MINTED",

        order:
            updatedOrder
    };
}


// ============================================
// Lấy Order
// ============================================

export async function getOrder(
    orderId: string
) {

    return await findOrderById(
        orderId
    );
}


// ============================================
// Nhận txHash sau khi redeem RTB
// ============================================

export async function processRedeemTx(
    txHash: string,
    category: string,
    seat: string
) {

    if (!txHash) {
        throw new Error(
            "Thiếu transaction hash"
        );
    }

    if (!category) {
        throw new Error(
            "Thiếu category"
        );
    }

    if (!seat) {
        throw new Error(
            "Thiếu seat"
        );
    }


    // ========================================
    // Lấy transaction receipt
    // ========================================

    const receipt =
        await provider.getTransactionReceipt(
            txHash
        );

    if (!receipt) {
        throw new Error(
            "Transaction chưa được xác nhận"
        );
    }


    // ========================================
    // Transaction phải thành công
    // ========================================

    if (receipt.status !== 1) {
        throw new Error(
            "Transaction redeem thất bại"
        );
    }


    // ========================================
    // Parse event
    // ========================================

    const rtbInterface =
        new ethers.Interface(
            RTB.abi
        );


    let rtbTokenId:
        number | undefined;

    let rttTokenId:
        number | undefined;

    let holder:
        string | undefined;


    for (
        const log of receipt.logs
    ) {

        try {

            const parsed =
                rtbInterface.parseLog({

                    topics:
                        log.topics as string[],

                    data:
                        log.data

                });


            if (
                parsed &&
                parsed.name ===
                    "RedeemedToRTT"
            ) {

                rtbTokenId =
                    Number(
                        parsed.args.rtbTokenId
                    );

                holder =
                    parsed.args.holder;

                rttTokenId =
                    Number(
                        parsed.args.rttTokenId
                    );

                break;
            }

        } catch {
            continue;
        }
    }


    // ========================================
    // Event phải tồn tại
    // ========================================

    if (
        rtbTokenId === undefined ||
        rttTokenId === undefined ||
        !holder
    ) {

        throw new Error(
            "Không tìm thấy event RedeemedToRTT"
        );
    }


    // ========================================
    // Tìm Order
    // ========================================

    const order =
        await findOrderByRtbTokenId(
            rtbTokenId
        );


    if (!order) {

        throw new Error(
            "Không tìm thấy order của RTB"
        );
    }


    // ========================================
    // Order phải ở trạng thái MINTED
    // ========================================

    if (
        order.status !== "MINTED"
    ) {

        throw new Error(
            `Order không thể redeem. Status hiện tại: ${order.status}`
        );
    }


    // ========================================
    // Verify holder
    // ========================================

    if (
        order.userId.toLowerCase() !==
        holder.toLowerCase()
    ) {

        throw new Error(
            "Ví redeem không phải chủ sở hữu Order"
        );
    }


    // ========================================
    // Update Order
    // ========================================

    const updated =
        await updateOrderAfterRedeem(

            order.id,

            rttTokenId,

            category,

            seat,

            txHash
        );


    return updated;
}
// ============================================
// Update Order Status
// ============================================

export async function updateOrderStatus(
    orderId: string,
    status: string,
    rttTokenId?: number
) {
    if (!orderId) {
        throw new Error("Thiếu Order ID");
    }

    if (!status) {
        throw new Error("Thiếu trạng thái Order");
    }

    return await updateOrderStatusRepo(
        orderId,
        status,
        rttTokenId
    );
}