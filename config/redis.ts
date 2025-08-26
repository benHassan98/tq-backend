import { createClient } from "@redis/client";
import { REDIS_URL } from "../config/configStore.ts";
const url = REDIS_URL;
const client = createClient({ url });

client.on("connect", () => console.log("REDIS CLIENT CONNECTED"));
client.on("error", () => console.log("REDIS CLIENT NOT CONNECTED"));

await client.connect();

export default client;
