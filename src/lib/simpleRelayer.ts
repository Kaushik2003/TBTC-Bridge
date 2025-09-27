import { ethers } from "ethers";
import { SEPOLIA_BRIDGE_ADDRESS, SEPOLIA_BRIDGE_ABI } from "./contracts";

const SEPOLIA_RPC_URL =
  process.env.SEPOLIA_RPC_URL || "https://1rpc.io/sepolia";
const RELAYER_PRIVATE_KEY =
process.env.RELAYER_PRIVATE_KEY ||
"c8316c9978a2218ed87caa2a5d4e984f14944fecc242ded779a6a5f337eefd2b";
console.log("---RELAYER_PRIVATE_KEY", RELAYER_PRIVATE_KEY);

if (!RELAYER_PRIVATE_KEY) {
  throw new Error("RELAYER_PRIVATE_KEY environment variable is required");
}

// Create Sepolia provider and relayer wallet
const sepoliaProvider = new ethers.JsonRpcProvider(SEPOLIA_RPC_URL);
const relayerWallet = new ethers.Wallet(RELAYER_PRIVATE_KEY, sepoliaProvider);

// Create Sepolia Bridge contract instance
const sepoliaBridge = new ethers.Contract(
  SEPOLIA_BRIDGE_ADDRESS,
  SEPOLIA_BRIDGE_ABI,
  relayerWallet
);

export async function mintTokens(userAddress: string, amount: string) {
  try {
    console.log(
      `Minting ${ethers.formatEther(amount)} wRBTC to ${userAddress}`
    );
    console.log(`Using Sepolia Bridge: ${SEPOLIA_BRIDGE_ADDRESS}`);
    console.log(`Relayer wallet: ${relayerWallet.address}`);

    // Call mintFromBridge function on Sepolia Bridge contract
    // This will internally call wRBTC.mint() where msg.sender is SepoliaBridge
    const tx = await sepoliaBridge.mintFromBridge(userAddress, amount);
    console.log("Mint transaction submitted:", tx.hash);

    // Wait for confirmation
    const receipt = await tx.wait();
    console.log("Mint transaction confirmed:", receipt.hash);

    return {
      success: true,
      txHash: receipt.hash,
    };
  } catch (error) {
    console.error("Error minting tokens:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export function getRelayerAddress(): string {
  return relayerWallet.address;
}
