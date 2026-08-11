import { connectDB } from "../config/database";

export interface PackRow {
    packId: string;
    name: string;
    description?: string | null;

    matchId: string;

    price: number;

    quantity: number;
    soldQuantity: number;

    image?: string | null;

    available: boolean;

    saleStartAt: Date;
    saleEndAt: Date;
}


// ============================================
// Lấy tất cả Pack đang có
// ============================================

export async function listPacks(): Promise<PackRow[]> {
    const pool = await connectDB();

    const result = await pool.request().query(`
        SELECT
            [packId],
            [name],
            [description],
            [matchId],
            [price],
            [quantity],
            [soldQuantity],
            [image],
            [available],
            [saleStartAt],
            [saleEndAt]
        FROM [dbo].[rtb_packs]
        ORDER BY [saleStartAt] ASC;
    `);

    return result.recordset || [];
}


// ============================================
// Lấy Pack theo ID
// ============================================

export async function findPackById(
    packId: string
): Promise<PackRow | null> {

    const pool = await connectDB();

    const result = await pool.request()
        .input("packId", packId)
        .query(`
            SELECT TOP 1
                [packId],
                [name],
                [description],
                [matchId],
                [price],
                [quantity],
                [soldQuantity],
                [image],
                [available],
                [saleStartAt],
                [saleEndAt]
            FROM [dbo].[rtb_packs]
            WHERE [packId] = @packId;
        `);

    return result.recordset[0] || null;
}


// ============================================
// Tạo Pack
// Dùng sau này cho Manager
// ============================================

export async function createPack(
    pack: PackRow
): Promise<PackRow | null> {

    const pool = await connectDB();

    await pool.request()
        .input("packId", pack.packId)
        .input("name", pack.name)
        .input("description", pack.description || null)
        .input("matchId", pack.matchId)
        .input("price", pack.price)
        .input("quantity", pack.quantity)
        .input("soldQuantity", pack.soldQuantity)
        .input("image", pack.image || null)
        .input("available", pack.available)
        .input("saleStartAt", pack.saleStartAt)
        .input("saleEndAt", pack.saleEndAt)
        .query(`
            INSERT INTO [dbo].[rtb_packs] (
                [packId],
                [name],
                [description],
                [matchId],
                [price],
                [quantity],
                [soldQuantity],
                [image],
                [available],
                [saleStartAt],
                [saleEndAt]
            )
            VALUES (
                @packId,
                @name,
                @description,
                @matchId,
                @price,
                @quantity,
                @soldQuantity,
                @image,
                @available,
                @saleStartAt,
                @saleEndAt
            );
        `);

    return findPackById(pack.packId);
}


// ============================================
// Tăng số lượng Pack đã bán
// ============================================

export async function incrementSoldQuantity(
    packId: string
): Promise<PackRow | null> {

    const pool = await connectDB();

    await pool.request()
        .input("packId", packId)
        .query(`
            UPDATE [dbo].[rtb_packs]
            SET [soldQuantity] = [soldQuantity] + 1
            WHERE [packId] = @packId
              AND [soldQuantity] < [quantity];
        `);

    return findPackById(packId);
}