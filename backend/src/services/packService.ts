import {
    createPack,
    findPackById,
    incrementSoldQuantity,
    listPacks,
    PackRow
} from "../repositories/packRepository";

import { findMatchById } from "../repositories/matchRepository";


// ============================================
// Helper
// ============================================

function calculatePackStatus(pack: PackRow) {

    const now = new Date();

    const saleStartAt =
        new Date(pack.saleStartAt);

    const saleEndAt =
        new Date(pack.saleEndAt);

    const remaining =
        Math.max(
            0,
            pack.quantity - pack.soldQuantity
        );

    const isSoldOut =
        pack.soldQuantity >= pack.quantity;

    const isBeforeSale =
        now < saleStartAt;

    const isAfterSale =
        now > saleEndAt;

    const isWithinSaleWindow =
        !isBeforeSale &&
        !isAfterSale;

    const purchasable =
        pack.available &&
        !isSoldOut &&
        isWithinSaleWindow;

    return {
        remaining,
        isSoldOut,
        isBeforeSale,
        isAfterSale,
        isWithinSaleWindow,
        purchasable
    };
}


// ============================================
// Lấy danh sách Pack
// ============================================

export async function getPacks() {

    const packs = await listPacks();

    return packs.map(pack => ({

        ...pack,

        ...calculatePackStatus(pack)

    }));
}


// ============================================
// Lấy Pack + Match
// ============================================

export async function getPack(
    packId: string
) {

    const pack =
        await findPackById(packId);

    if (!pack) {

        throw new Error(
            "Không tìm thấy RTB Pack"
        );

    }

    const match =
        await findMatchById(
            pack.matchId
        );

    if (!match) {

        throw new Error(
            "Match của Pack không tồn tại"
        );

    }

    return {

        ...pack,

        match,

        ...calculatePackStatus(pack)

    };
}


// ============================================
// Tạo Pack
// ============================================

export async function addPack(
    data: PackRow
) {

    // ----------------------------------------
    // Kiểm tra Match
    // ----------------------------------------

    const match =
        await findMatchById(
            data.matchId
        );

    if (!match) {

        throw new Error(
            "Match không tồn tại"
        );

    }


    // ----------------------------------------
    // Kiểm tra giá
    // ----------------------------------------

    if (data.price <= 0) {

        throw new Error(
            "Giá Pack không hợp lệ"
        );

    }


    // ----------------------------------------
    // Kiểm tra quantity
    // ----------------------------------------

    if (data.quantity <= 0) {

        throw new Error(
            "Quantity phải lớn hơn 0"
        );

    }


    // ----------------------------------------
    // Kiểm tra sale window
    // ----------------------------------------

    const saleStart =
        new Date(data.saleStartAt);

    const saleEnd =
        new Date(data.saleEndAt);

    if (
        Number.isNaN(
            saleStart.getTime()
        ) ||
        Number.isNaN(
            saleEnd.getTime()
        )
    ) {

        throw new Error(
            "Thời gian mở bán không hợp lệ"
        );

    }

    if (saleStart >= saleEnd) {

        throw new Error(
            "saleStartAt phải trước saleEndAt"
        );

    }


    // ----------------------------------------
    // Pack phải mở bán trước trận đấu
    // ----------------------------------------

    const matchDate =
        new Date(match.date);

    if (
        saleEnd >= matchDate
    ) {

        throw new Error(
            "Thời gian bán Pack phải kết thúc trước thời gian trận đấu"
        );

    }


    // ----------------------------------------
    // Chuẩn hóa dữ liệu
    // ----------------------------------------

    const pack: PackRow = {

        ...data,

        soldQuantity:
            data.soldQuantity ?? 0,

        available:
            data.available ?? true

    };


    return createPack(pack);
}


// ============================================
// Kiểm tra Pack có thể mua
// ============================================

export async function validatePackForPurchase(
    packId: string
) {

    const pack =
        await findPackById(
            packId
        );

    if (!pack) {

        throw new Error(
            "Không tìm thấy RTB Pack"
        );

    }


    // ----------------------------------------
    // Kiểm tra Match
    // ----------------------------------------

    const match =
        await findMatchById(
            pack.matchId
        );

    if (!match) {

        throw new Error(
            "Match của Pack không tồn tại"
        );

    }


    const now =
        new Date();


    // ----------------------------------------
    // Pack disabled
    // ----------------------------------------

    if (!pack.available) {

        throw new Error(
            "Pack hiện không khả dụng"
        );

    }


    // ----------------------------------------
    // Sold out
    // ----------------------------------------

    if (
        pack.soldQuantity >=
        pack.quantity
    ) {

        throw new Error(
            "RTB Pack đã hết"
        );

    }


    // ----------------------------------------
    // Chưa mở bán
    // ----------------------------------------

    if (
        now <
        new Date(pack.saleStartAt)
    ) {

        throw new Error(
            "Pack chưa mở bán"
        );

    }


    // ----------------------------------------
    // Đã đóng bán
    // ----------------------------------------

    if (
        now >
        new Date(pack.saleEndAt)
    ) {

        throw new Error(
            "Pack đã hết thời gian mở bán"
        );

    }


    // ----------------------------------------
    // Match phải tồn tại
    // ----------------------------------------

    if (
        now >=
        new Date(match.date)
    ) {

        throw new Error(
            "Trận đấu đã bắt đầu, không thể mua Pack"
        );

    }


    return {

        ...pack,

        match,

        ...calculatePackStatus(pack)

    };
}


// ============================================
// Reserve Pack
// ============================================

export async function reservePack(
    packId: string
) {

    await validatePackForPurchase(
        packId
    );


    const updated =
        await incrementSoldQuantity(
            packId
        );


    if (!updated) {

        throw new Error(
            "RTB Pack vừa hết hoặc không còn khả dụng"
        );

    }


    return updated;
}