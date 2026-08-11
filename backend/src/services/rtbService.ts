import { ethers } from "ethers";
import { wallet } from "../config/blockchain";
import RTB from "../contracts/FIFARTB.json";

const rtbContract = new ethers.Contract(
    process.env.RTB_ADDRESS!,
    RTB.abi,
    wallet
);

// ==========================
// Mint RTB (Backend ký)
// ==========================
export async function mintRTB(
    to: string,
    matchId: string
): Promise<{ txHash: string; tokenId: number }> {

    if (!to) {
        throw new Error("Thiếu địa chỉ người nhận");
    }

    if (!matchId) {
        throw new Error("Thiếu matchId");
    }

    const tx = await rtbContract.mintRTB(
        to,
        matchId
    );

    const receipt = await tx.wait();

    const rtbInterface = new ethers.Interface(
        RTB.abi
    );

    let tokenId: number | undefined;

    for (const log of receipt.logs) {

        try {

            const parsed =
                rtbInterface.parseLog({
                    topics: log.topics as string[],
                    data: log.data
                });

            if (
                parsed &&
                parsed.name === "RTBMinted"
            ) {

                tokenId = Number(
                    parsed.args.tokenId
                );

                break;
            }

        } catch {
            continue;
        }
    }

    if (tokenId === undefined) {
        throw new Error(
            "Không tìm thấy event RTBMinted"
        );
    }

    return {
        txHash: tx.hash,
        tokenId
    };
}

// ==========================
// Lấy chủ sở hữu RTB
// ==========================
export async function ownerOf(
    tokenId: number
): Promise<string> {

    return await rtbContract.ownerOf(
        tokenId
    );
}

// ==========================
// Lấy thông tin RTB
// ==========================
export async function getTokenInfo(
    tokenId: number
) {

    const info = await rtbContract.tokenInfo(
        tokenId
    );

    return {
        matchId: info.matchId,
        mintedAt: Number(info.mintedAt)
    };

}

// ==========================
// Kiểm tra token còn tồn tại
// (Nếu đã redeem thì ownerOf sẽ revert)
// ==========================
export async function exists(
    tokenId: number
): Promise<boolean> {

    try {

        await rtbContract.ownerOf(
            tokenId
        );

        return true;

    } catch {

        return false;

    }

}

// ==========================
// Lấy tokenId sẽ được mint tiếp theo
// ==========================
export async function getNextTokenId(): Promise<number> {

    const id =
        await rtbContract.nextTokenId();

    return Number(id);

}

// ==========================
// Lấy địa chỉ RTT Contract
// ==========================
export async function getRTTContract(): Promise<string> {

    return await rtbContract.rttContract();

}

// ==========================
// Kiểm tra quyền Operator
// ==========================
export async function isOperator(
    address: string
): Promise<boolean> {

    const role =
        await rtbContract.OPERATOR_ROLE();

    return await rtbContract.hasRole(
        role,
        address
    );

}

// ==========================
// Kiểm tra quyền Admin
// ==========================
export async function isAdmin(
    address: string
): Promise<boolean> {

    const role =
        await rtbContract.DEFAULT_ADMIN_ROLE();

    return await rtbContract.hasRole(
        role,
        address
    );

}

// ==========================
// Lấy tên Collection
// ==========================
export async function getName(): Promise<string> {

    return await rtbContract.name();

}

// ==========================
// Lấy Symbol
// ==========================
export async function getSymbol(): Promise<string> {

    return await rtbContract.symbol();

}

// ==========================
// Lấy địa chỉ Contract
// ==========================
export async function getContractAddress(): Promise<string> {

    return await rtbContract.getAddress();

}
// ==========================
// Lấy danh sách RTB của ví
// ==========================
export async function getRTBsByOwner(
    ownerAddress: string
) {
    if (!ownerAddress) {
        throw new Error("Thiếu địa chỉ ví");
    }

    if (!ethers.isAddress(ownerAddress)) {
        throw new Error("Địa chỉ ví không hợp lệ");
    }

    const currentNextTokenId =
        await getNextTokenId();

    const tokens = [];

    for (
        let tokenId = 1;
        tokenId < currentNextTokenId;
        tokenId++
    ) {
        try {
            const owner =
                await rtbContract.ownerOf(tokenId);

            if (
                owner.toLowerCase() !==
                ownerAddress.toLowerCase()
            ) {
                continue;
            }

            const info =
                await getTokenInfo(tokenId);

            tokens.push({
                tokenId,

                owner,

                matchId:
                    info.matchId,

                mintedAt:
                    info.mintedAt
            });

        } catch {
            // Token đã bị burn khi redeem
            continue;
        }
    }

    return tokens;
}