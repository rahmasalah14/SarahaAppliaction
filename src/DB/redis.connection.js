import { createClient } from "redis"
import { REDIS_CLOUD_URL } from "../config.js";

export const client = createClient({
  url: REDIS_CLOUD_URL
});

// Without this listener, a dropped connection crashes the process
client.on("error", (error) => {
  console.error("Redis client error", error);
});

export default client;

export async function connectRedis() {
    try{
        await client.connect()
    }
    catch(error){
        console.error("Failed Redis connection", error)
    }
}

