import {
    Router
} from "express";

import {
    getPacks,
    getPack,
    addPack
} from "../controllers/packController";

import {
    purchasePack
} from "../controllers/paymentController";

const router =
    Router();

router.get(
    "/",
    getPacks
);

router.get(
    "/:packId",
    getPack
);

router.post(
    "/",
    addPack
);

router.post(
    "/:packId/purchase",
    purchasePack
);

export default router;