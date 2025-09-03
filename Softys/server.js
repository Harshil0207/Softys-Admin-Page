import express from "express";
import routes from "./src/app.js";
import mongoose from "mongoose";
import dotenv from "dotenv";
import commonMiddleware from "./src/middlewares/common.middleware.js";
import errorMiddleware from "./src/middlewares/error.middleware.js";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

commonMiddleware(app);

app.use("/api", routes);
const PORT = process.env.PORT || 5000;

// Serve uploaded files publicly via http://<host>:<port>/uploads/filename
app.use("/uploads", express.static(path.join(process.cwd(), "src", "uploads")));
const exportDir = path.join(__dirname, "src", "uploads");
app.use("/uploads", express.static(exportDir));
app.use(errorMiddleware);

app.use(express.static(path.join(__dirname, "SoftysWeb")));
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "SoftysWeb/index.html"));
});

app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, "SoftysWeb/index.html"));
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, "0.0.0.0", () =>
      console.log(`Server running on port http://localhost:${PORT}`)
    );
  })
  .catch((err) => console.error(err));
// app.listen(PORT, "0.0.0.0", () =>
//   console.log(`Server running on port http://localhost:${PORT}`)
// );
