import { ulid } from "ulid";

export type CryptoAddressRequest = {
  assetSymbol: "BTC" | "USDT";
  network: "BTC" | "TRON" | "ETHEREUM";
};

export type CryptoWithdrawalRequest = {
  assetSymbol: "BTC" | "USDT";
  network: "BTC" | "TRON" | "ETHEREUM";
  amount: number;
  destinationAddress: string;
};

export class CryptoProviderService {
  async createDepositAddress(input: CryptoAddressRequest) {
    return {
      providerReference: ulid(),
      network: input.network,
      assetSymbol: input.assetSymbol,
      address: `${input.assetSymbol}_${input.network}_${ulid()}`
    };
  }

  async submitWithdrawal(input: CryptoWithdrawalRequest) {
    return {
      providerReference: ulid(),
      txHash: `0x${ulid().toLowerCase()}`,
      status: "submitted",
      ...input
    };
  }
}

export const cryptoProvider = new CryptoProviderService();

