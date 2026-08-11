import {
    Router
} from "express";

import {
    getRedeemInfoController
} from "../controllers/redeemController";


const router =
    Router();


router.get(
    "/:rtbTokenId",
    getRedeemInfoController
);


export default router;