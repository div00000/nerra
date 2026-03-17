import { app } from "./app";
import { env } from "./config/env";

app.listen(env.API_PORT, () => {
  console.info(`Nerra API listening on http://localhost:${env.API_PORT}`);
});

