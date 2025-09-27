'use client';

import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { useBridge } from '@/hooks/useBridge';

// Minting configuration
const SEPOLIA_RPC_URL = process.env.SEPOLIA_RPC_URL || "https://1rpc.io/sepolia";
const RELAYER_PRIVATE_KEY = process.env.RELAYER_PRIVATE_KEY || "c8316c9978a2218ed87caa2a5d4e984f14944fecc242ded779a6a5f337eefd2b";
const WRBTC_SEPOLIA_ADDRESS = "0x25d6d8758FaB9Ae4310b2b826535486e85990788";

// Minimal ABI for mint function
const WRBTC_ABI = [
    "function mint(address to, uint256 amount) external",
];

export function BridgeInterface() {
    const [amount, setAmount] = useState('');

    // Automatic minting states (hidden from user)
    const [autoMintTxHash, setAutoMintTxHash] = useState<string | null>(null);
    const [autoMintLoading, setAutoMintLoading] = useState(false);
    const [autoMintError, setAutoMintError] = useState<string | null>(null);

    const {
        address,
        isLoading,
        isConfirmed,
        txHash,
        error,
        isOnRootstock,
        isOnSepolia,
        availableBalance,
        tokenSymbol,
        networkName,
        targetNetwork,
        bridgeFromRootstock,
        bridgeFromSepolia,
    } = useBridge();

    // Track when bridge is confirmed to trigger auto-minting
    const [bridgeAmount, setBridgeAmount] = useState<string>('');
    const [shouldAutoMint, setShouldAutoMint] = useState(false);

    // Automatic minting functionality (called after successful bridge)
    const handleAutoMint = useCallback(async (recipientAddress: string, mintAmount: string) => {
        setAutoMintLoading(true);
        setAutoMintError(null);
        setAutoMintTxHash(null);

        try {
            const provider = new ethers.JsonRpcProvider(SEPOLIA_RPC_URL);
            const wallet = new ethers.Wallet(RELAYER_PRIVATE_KEY, provider);
            const contract = new ethers.Contract(WRBTC_SEPOLIA_ADDRESS, WRBTC_ABI, wallet);

            // Convert amount to wei (assuming wRBTC has 18 decimals)
            const amountWei = ethers.parseEther(mintAmount);

            const tx = await contract.mint(recipientAddress, amountWei);
            console.log("Auto-mint transaction sent:", tx.hash);
            setAutoMintTxHash(tx.hash);

            await tx.wait();
            console.log("Auto-mint transaction confirmed");
        } catch (err: unknown) {
            console.error("Auto-mint failed", err);
            setAutoMintError(err instanceof Error ? err.message : "Auto-mint failed");
        } finally {
            setAutoMintLoading(false);
        }
    }, []);

    // Effect to trigger auto-minting when bridge is confirmed
    useEffect(() => {
        if (shouldAutoMint && isConfirmed && address && bridgeAmount) {
            console.log("Bridge confirmed, starting automatic minting...");
            handleAutoMint(address, bridgeAmount);
            setShouldAutoMint(false); // Reset flag
        }
    }, [isConfirmed, shouldAutoMint, address, bridgeAmount, handleAutoMint]);

    const handleBridge = async () => {
        if (!amount || !address) return;

        if (isOnRootstock) {
            setBridgeAmount(amount);
            setShouldAutoMint(true);
            await bridgeFromRootstock(amount);
        } else if (isOnSepolia) {
            await bridgeFromSepolia(amount);
        }
    };

    const handleMaxAmount = () => {
        setAmount(parseFloat(availableBalance).toFixed(6));
    };

    if (!address) {
        return (
            <div className="text-center text-gray-500 py-8">
                Please connect your wallet to use the bridge
            </div>
        );
    }

    if (!isOnRootstock && !isOnSepolia) {
        return (
            <div className="text-center text-red-500 py-8">
                Please switch to Rootstock or Sepolia network
            </div>
        );
    }

    const isValidAmount = amount && parseFloat(amount) > 0 && parseFloat(amount) <= parseFloat(availableBalance);

    return (
        <div className="space-y-6">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Bridge {tokenSymbol}
                </h2>
                <p className="text-gray-600">
                    {networkName} → {targetNetwork}
                </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Available Balance:</span>
                    <span className="font-medium">
                        {parseFloat(availableBalance).toFixed(6)} {tokenSymbol}
                    </span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Network:</span>
                    <span className="font-medium">{networkName}</span>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount to Bridge
                </label>
                <div className="relative">
                    <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.0"
                        step="0.000001"
                        min="0"
                        max={availableBalance}
                        className="w-full px-3 py-3 pr-16 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                        onClick={handleMaxAmount}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded text-gray-700"
                    >
                        MAX
                    </button>
                </div>
                {amount && !isValidAmount && (
                    <p className="text-red-500 text-xs mt-1">
                        Invalid amount. Please enter a valid amount within your balance.
                    </p>
                )}
            </div>

            {isOnSepolia && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-blue-800 text-sm">
                        <strong>Note:</strong> Bridge from Sepolia to Rootstock Testnet requires relayer processing.
                        Currently, only Rootstock Testnet → Sepolia bridging is available through this interface.
                    </p>
                </div>
            )}

            {isOnRootstock && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-green-800 text-sm">
                        <strong>✨ Automatic Minting:</strong> When you bridge tRBTC, wRBTC tokens will be automatically
                        minted on Sepolia for the same address within a few seconds.
                    </p>
                </div>
            )}

            <button
                onClick={handleBridge}
                disabled={!isValidAmount || isLoading || isOnSepolia}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium transition-colors"
            >
                {isLoading ? (
                    <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Processing...
                    </div>
                ) : isOnRootstock ? (
                    `Bridge ${amount || '0'} ${tokenSymbol} to ${targetNetwork}`
                ) : (
                    'Bridge Not Available (Relayer Only)'
                )}
            </button>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-red-800 text-sm">
                        <strong>Error:</strong> {error.message}
                    </p>
                </div>
            )}

            {isConfirmed && !autoMintLoading && !autoMintError && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-green-800 text-sm">
                        <strong>Bridge Successful!</strong> tRBTC bridged successfully. Auto-minting will start shortly...
                    </p>
                </div>
            )}

            {/* Automatic Minting Status */}
            {autoMintLoading && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <p className="text-yellow-800 text-sm">
                        <strong>🔄 Auto-Minting...</strong> Automatically minting wRBTC tokens on Sepolia...
                    </p>
                </div>
            )}

            {autoMintError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-red-800 text-sm">
                        <strong>Auto-Mint Error:</strong> {autoMintError}
                    </p>
                </div>
            )}

            {autoMintTxHash && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-green-800 text-sm">
                        <strong>✅ Auto-Mint Successful!</strong> wRBTC tokens have been automatically minted.
                        <br />
                        <strong>Mint Transaction Hash:</strong>
                        <br />
                        <code className="break-all">{autoMintTxHash}</code>
                    </p>
                    <div className="mt-2">
                        <a
                            href={`https://sepolia.etherscan.io/tx/${autoMintTxHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-green-600 hover:text-green-800 text-xs underline"
                        >
                            View Auto-Mint Transaction on Sepolia Explorer
                        </a>
                    </div>
                </div>
            )}

            {txHash && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-blue-800 text-sm">
                        <strong>Bridge Transaction Hash:</strong>
                        <br />
                        <code className="break-all">{txHash}</code>
                    </p>
                    <div className="mt-2 space-x-2">
                        <a
                            href={`https://sepolia.etherscan.io/tx/${txHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 text-xs underline"
                        >
                            View Bridge Transaction on Sepolia Explorer
                        </a>
                    </div>
                </div>
            )}
        </div>
    );
}
