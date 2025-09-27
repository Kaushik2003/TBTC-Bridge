import { WalletConnect } from '@/components/WalletConnect';
import { NetworkStatus } from '@/components/NetworkStatus';
import { BridgeInterface } from '@/components/BridgeInterface';
import MintTokens from '@/components/MintTokens';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              tRBTC Bridge
            </h1>
            <p className="text-gray-600">
              Bridge tRBTC between Rootstock Testnet and Sepolia networks
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="mb-6">
              <WalletConnect />
            </div>

            <NetworkStatus />

            <BridgeInterface />
          </div>

          <div className="mt-8 text-center text-sm text-gray-500">
            <div className="mb-4">
              <h3 className="font-semibold mb-2">Contract Addresses:</h3>
              <div className="space-y-1">
                <div>wRBTC (Sepolia): <code className="bg-gray-100 px-2 py-1 rounded">0x25d6d8758FaB9Ae4310b2b826535486e85990788</code></div>
                <div>Sepolia Bridge: <code className="bg-gray-100 px-2 py-1 rounded">0xa870B2C67D6A957a40C528Eb96E8b7e51FbbD092</code></div>
                <div>Rootstock Testnet Bridge: <code className="bg-gray-100 px-2 py-1 rounded">0x12FA616A8c8c5B892189743eCE97B97ca8360ac4</code></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <MintTokens/>
    </div>
  );
}
