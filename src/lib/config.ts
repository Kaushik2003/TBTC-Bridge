import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { defineChain } from "viem";
import { sepolia } from "viem/chains";

export { sepolia };

// Define RootStock Testnet chain
export const rootstockTestnet = defineChain({
  id: 31,
  name: "Rootstock Testnet",
  network: "rootstock-testnet",
  nativeCurrency: {
    decimals: 18,
    name: "Rootstock Testnet Bitcoin",
    symbol: "tRBTC",
  },
  rpcUrls: {
    default: {
      http: ["https://public-node.testnet.rsk.co"],
    },
    public: {
      http: ["https://public-node.testnet.rsk.co"],
    },
  },
  blockExplorers: {
    default: {
      name: "RSK Testnet Explorer",
      url: "https://explorer.testnet.rsk.co",
    },
  },
});

export const config = getDefaultConfig({
  appName: "tRBTC Bridge",
  projectId: "YOUR_WALLETCONNECT_PROJECT_ID", // You'll need to get this from WalletConnect
  chains: [rootstockTestnet, sepolia],
  ssr: true,
});
