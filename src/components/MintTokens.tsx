"use client";

import React, { useState } from "react";
import { ethers } from "ethers";

const SEPOLIA_RPC_URL =
  process.env.SEPOLIA_RPC_URL || "https://1rpc.io/sepolia";
const RELAYER_PRIVATE_KEY =
  process.env.RELAYER_PRIVATE_KEY ||
  "c8316c9978a2218ed87caa2a5d4e984f14944fecc242ded779a6a5f337eefd2b";
const WRBTC_SEPOLIA_ADDRESS = "0x25d6d8758FaB9Ae4310b2b826535486e85990788";

// Minimal ABI for mint function
const WRBTC_ABI = [
  "function mint(address to, uint256 amount) external",
];

const MintTokens = () => {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleMint = async () => {
    if (!recipient || !amount) return;

    setLoading(true);
    setError(null);
    setTxHash(null);

    try {
      const provider = new ethers.JsonRpcProvider(SEPOLIA_RPC_URL);
      const wallet = new ethers.Wallet(RELAYER_PRIVATE_KEY, provider);
      const contract = new ethers.Contract(WRBTC_SEPOLIA_ADDRESS, WRBTC_ABI, wallet);

      // Convert amount to wei (assuming wRBTC has 18 decimals)
      const amountWei = ethers.parseEther(amount);

      const tx = await contract.mint(recipient, amountWei);
      console.log("Transaction sent:", tx.hash);
      setTxHash(tx.hash);

      await tx.wait();
      console.log("Transaction confirmed");
    } catch (err: any) {
      console.error("Mint failed", err);
      setError(err.message || "Mint failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "2rem auto", padding: "1rem", border: "1px solid #ccc", borderRadius: 8 }}>
      <h2>Mint wRBTC Tokens</h2>
      <div style={{ marginBottom: "1rem" }}>
        <label>Recipient Address:</label>
        <input
          type="text"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          style={{ width: "100%", padding: 8, marginTop: 4 }}
        />
      </div>
      <div style={{ marginBottom: "1rem" }}>
        <label>Amount:</label>
        <input
          type="text"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={{ width: "100%", padding: 8, marginTop: 4 }}
        />
      </div>
      <button onClick={handleMint} disabled={loading} style={{ padding: "8px 16px" }}>
        {loading ? "Minting..." : "Mint Tokens"}
      </button>

      {txHash && (
        <div style={{ marginTop: 16 }}>
          ✅ Transaction sent:{" "}
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {txHash}
          </a>
        </div>
      )}
      {error && <div style={{ marginTop: 16, color: "red" }}>❌ {error}</div>}
    </div>
  );
};

export default MintTokens;
