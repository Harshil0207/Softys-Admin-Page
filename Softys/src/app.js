import express from "express";
import userRoutes from "./routes/user.routes.js";
import ticketRoutes from "./routes/ticket.routes.js";
import adminRoutes from "./routes/admin.routes.js";

const app = express();

app.use(express.json());

app.use("/users", userRoutes);
app.use("/tickets", ticketRoutes);
app.use("/admin", adminRoutes);

export default app;
