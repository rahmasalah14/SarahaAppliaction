import mongoose from "mongoose"
import { DB_URI } from "../config.js"
import { UserModel } from "./model/user.model.js"
import { connectRedis } from "./redis.connection.js"
export const bootstrapDB = async (app, PORT) =>{
    try{

        await mongoose.connect(DB_URI)
        await UserModel.syncIndexes() // to create indexes in the database
        await connectRedis()
      const server = app.listen(PORT, "127.0.0.1");

server.on("error", console.error);
    }
    catch(error)
    {
        console.error(`Error connecting to DB: ${error.message}`);
    }
}