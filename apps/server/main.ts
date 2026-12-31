import { createApp } from "./app.ts";

const PORT = Number(Deno.env.get("PORT") ?? 31102);
const handleRequest = createApp();

console.log(`Server running on http://localhost:${PORT}`);

Deno.serve({ port: PORT }, handleRequest);
