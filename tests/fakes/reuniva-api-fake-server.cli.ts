import { createReunivaApiFakeServer } from "./reuniva-api-fake-server.ts";

const port = Number.parseInt(process.env.FAKE_API_PORT ?? "8000", 10);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("FAKE_API_PORT must be an integer between 1 and 65535.");
}

const server = createReunivaApiFakeServer();
await server.start(port, "127.0.0.1");

console.info(`Reuniva API fake server listening at ${server.url}`);
console.info("Verified login: admin@reuniva.test / SenhaSegura123");

async function shutdown() {
  await server.stop();
  process.exit(0);
}

process.once("SIGINT", () => void shutdown());
process.once("SIGTERM", () => void shutdown());
