import { resolve } from "node:path";
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ path: resolve(process.cwd(), ".env") });
dotenv.config();

const envSchema = z.object({
  API_PORT: z.coerce.number().default(4000),
  MYSQL_HOST: z.string().default("127.0.0.1"),
  MYSQL_PORT: z.coerce.number().default(3306),
  MYSQL_DATABASE: z.string().default("nerra"),
  MYSQL_USER: z.string().default("root"),
  MYSQL_PASSWORD: z.string().default(""),
  ADMIN_APP_URL: z.string().url().default("http://localhost:3000"),
  JWT_SECRET: z.string().min(8).default("change-me-in-production"),
  PAYMENT_GATEWAY_PROVIDER: z.string().default("paystack"),
  PAYMENT_GATEWAY_SECRET: z.string().default("replace-with-real-secret"),
  CRYPTO_PROVIDER: z.string().default("mock-chain"),
  CRYPTO_PROVIDER_API_KEY: z.string().default("replace-with-real-key")
});

export const env = envSchema.parse(process.env);

