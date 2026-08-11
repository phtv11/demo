import {
    Request,
    Response,
    NextFunction
} from "express";

import * as packService
    from "../services/packService";


// ============================================
// GET /api/packs
// ============================================

export async function getPacks(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const packs =
            await packService.getPacks();

        res.json({
            success: true,
            data: packs
        });

    } catch (error) {

        next(error);

    }
}


// ============================================
// GET /api/packs/:packId
// ============================================

export async function getPack(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const packId = req.params.packId;

        if (typeof packId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Pack ID không hợp lệ"
            });
        }

        const pack =
            await packService.getPack(packId);

        res.json({
            success: true,
            data: pack
        });

    } catch (error) {
        next(error);
    }
}

// ============================================
// POST /api/packs
// Manager tạo Pack
// ============================================

export async function addPack(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const {

            packId,
            name,
            description,
            matchId,
            price,
            quantity,
            image,
            available,
            saleStartAt,
            saleEndAt

        } = req.body;


        if (!packId) {

            return res.status(400).json({

                success: false,

                message:
                    "Thiếu packId"

            });
        }


        if (!name) {

            return res.status(400).json({

                success: false,

                message:
                    "Thiếu tên Pack"

            });
        }


        if (!matchId) {

            return res.status(400).json({

                success: false,

                message:
                    "Thiếu matchId"

            });
        }


        const pack =
            await packService.addPack({

                packId,

                name,

                description,

                matchId,

                price:
                    Number(price),

                quantity:
                    Number(quantity),

                soldQuantity:
                    0,

                image,

                available:
                    available ?? true,

                saleStartAt:
                    new Date(
                        saleStartAt
                    ),

                saleEndAt:
                    new Date(
                        saleEndAt
                    )

            });


        res.status(201).json({

            success: true,

            data: pack

        });

    }
    catch (error) {

        next(error);

    }
}