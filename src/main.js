import express from "express";
import cors from "cors";
import helmet from "helmet";

import { globalErrorHandling } from "./middleware/index.js";
import { PORT } from "./config.js";
import {
  authenticationController,
  messageController,
  userController,
} from "./modules/index.js";
import { bootstrapDB } from "./DB/connection.db.js";
import { checkCountry, generateLimiter } from "./common/utils/limiter.js";
import morgan from 'morgan'
const app = express();
const port = PORT;

app.set("trust proxy", true);

const limiter = generateLimiter({ name: "global" });

// Start application
await bootstrapDB(app, port);

app.use(helmet(), morgan("dev"));
app.use(cors());
app.use(express.json());

app.use(checkCountry);
app.use(limiter);

app.use("/assets", express.static("assets"));

app.use("/authentication", authenticationController);
app.use("/message", messageController);
app.use("/user", userController);

app.get("/protected", (req, res) => {
  res.send("This is a protected route");
});

app.use(globalErrorHandling);