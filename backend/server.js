import express from "express";
import cors from "cors";
import endpoints from "express-list-endpoints";
import mongoose from "mongoose";
import { authorRoute } from "./services/authors/index.js";
import { blogRoute } from "./services/blogs/index.js";
import {
    badRequestHandler,
    forbiddenHandler,
    genericErrorHandler,
    notfoundHandler,
    unauthorizedHandler,
} from "./errorHandlers.js";
import { loginRoute } from "./services/login/index.js";
import passport from "passport";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

const whitelist = [process.env.FE_URL, "http://localhost:3000"].filter(Boolean);
app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || whitelist.includes(origin)) {
                callback(null, true);
            } else {
                callback(new Error(`Origin ${origin} not allowed by CORS`));
            }
        },
        credentials: true,
    }),
);
app.use(express.json());

app.get("/health", (req, res) => res.send({ ok: true }));

app.use("/authors", authorRoute);
app.use("/blogs", blogRoute);
app.use("/login", loginRoute);

app.use(badRequestHandler); // 400
app.use(unauthorizedHandler); // 401
app.use(forbiddenHandler); // 403
app.use(notfoundHandler); // 404
app.use(genericErrorHandler); // 500

const initServer = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("🌚 The server has successfully connected to mongodb.");
        app.listen(PORT, () => {
            console.log(
                "🌚 Server has started on port " +
                    PORT +
                    "!" +
                    " \n🌝 The server has these endpoints: \n",
            );
            console.table(endpoints(app));
        });
    } catch (error) {
        console.log("❌ CONNECTION FAILED! Error: ", error);
    }
};

initServer();
