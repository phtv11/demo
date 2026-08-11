import {
    Request,
    Response,
    NextFunction
} from "express";

import {
    getRedeemInfo
} from "../services/redeemService";


// ============================================
// GET /api/redeem/:rtbTokenId
// ============================================

export async function getRedeemInfoController(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const {
            rtbTokenId
        } = req.params;


        if (
            typeof rtbTokenId !== "string"
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "RTB Token ID không hợp lệ"

            });

        }


        const tokenId =
            Number(rtbTokenId);


        if (
            !Number.isInteger(tokenId) ||
            tokenId <= 0
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "RTB Token ID không hợp lệ"

            });

        }


        const result =
            await getRedeemInfo(
                tokenId
            );


        return res.status(200).json({

            success: true,

            data: result

        });

    }
    catch (error) {

        next(error);

    }

}