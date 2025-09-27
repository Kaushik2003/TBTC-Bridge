'use client';

import { useState } from 'react';
import { useBridge } from '@/hooks/useBridge';

export function BridgeInterface() {
    const [amount, setAmount] = useState('');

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

    const handleBridge = async () => {
        if (!amount || !address) return;

        if (isOnRootstock) {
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

            {isConfirmed && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-green-800 text-sm">
                        <strong>Success!</strong> tRBTC bridged and wRBTC minted! Check the explorer for details.
                    </p>
                </div>
            )}

            {txHash && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-blue-800 text-sm">
                        <strong>Mint Transaction Hash:</strong>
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
                            View Mint Transaction on Sepolia Explorer
                        </a>
                    </div>
                </div>
            )}
        </div>
    );
}
