'use client';

import { useAccount, useChainId } from 'wagmi';
import { rootstockTestnet, sepolia } from '@/lib/config';

export function NetworkStatus() {
    const { isConnected } = useAccount();
    const chainId = useChainId();

    if (!isConnected) {
        return null;
    }

    const getNetworkInfo = () => {
        switch (chainId) {
            case rootstockTestnet.id:
                return { name: 'Rootstock Testnet', color: 'bg-orange-500' };
            case sepolia.id:
                return { name: 'Sepolia', color: 'bg-purple-500' };
            default:
                return { name: 'Unsupported Network', color: 'bg-red-500' };
        }
    };

    const network = getNetworkInfo();

    return (
        <div className="flex items-center justify-center mb-4">
            <div className={`px-3 py-1 rounded-full text-white text-sm ${network.color}`}>
                {network.name}
            </div>
        </div>
    );
}
