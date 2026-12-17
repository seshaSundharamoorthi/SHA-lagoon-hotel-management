import express from "express";
import cors from "cors";
import path from "node:path";
import hotelsRouter from "./routes/hotels.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());
app.use("/uploads", express.static(path.resolve("uploads")));
app.use("/api/hotels", hotelsRouter);

app.use((error, _request, response, _next) => {
  if (error instanceof Error && error.name === "MulterError") {
    response.status(400).json({
      error: error.code === "LIMIT_FILE_SIZE"
        ? "Image must be 5 MB or smaller."
        : "The image upload could not be processed.",
    });
    return;
  }
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status === 500) console.error(error);
  response.status(status).json({
    error: status === 500 ? "The server could not complete the request." : error.message,
  });
});

export default app;
