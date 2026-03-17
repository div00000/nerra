import cors from "cors";
import express from "express";
import helmet from "helmet";
import { authRouter } from "./routes/auth";
import { healthRouter } from "./routes/health";
import { transfersRouter } from "./routes/transfers";
import { walletsRouter } from "./routes/wallets";

export const app = express();

app.use(helmet());
app.use(
  cors({
    origin: true,
    credentials: true
  })
);
app.use(express.json());

app.use((request, _response, next) => {
  console.info(`${request.method} ${request.originalUrl}`);
  next();
});

app.use("/api/v1", healthRouter);
app.use("/api/v1", authRouter);
app.use("/api/v1", walletsRouter);
app.use("/api/v1", transfersRouter);

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  console.error(error);

  if (error instanceof Error) {
    response.status(500).json({
      message: error.message
    });
    return;
  }

  response.status(500).json({
    message: "Unexpected server error"
  });
});

