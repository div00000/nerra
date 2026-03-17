import { ulid } from "ulid";

export type VirtualAccountProvisionRequest = {
  userId: string;
  fullName: string;
};

export type BankTransferRequest = {
  amount: number;
  currency: "NGN";
  bankCode: string;
  accountNumber: string;
  narration: string;
};

export class PaymentGatewayService {
  async createVirtualAccount(input: VirtualAccountProvisionRequest) {
    return {
      provider: "mock-paystack",
      providerReference: ulid(),
      bankName: "Providus Bank",
      accountNumber: `10${Math.floor(10000000 + Math.random() * 89999999)}`,
      accountName: input.fullName.toUpperCase()
    };
  }

  async initiateBankTransfer(input: BankTransferRequest) {
    return {
      provider: "mock-paystack",
      providerReference: ulid(),
      status: "queued",
      ...input
    };
  }
}

export const paymentGateway = new PaymentGatewayService();

