import mongoose from "mongoose";
// import { v4 as uuidv4 } from "uuid";

const ticketSchema = new mongoose.Schema(
  {
    ticket_id: {
      type: String,
      unique: true,
      default: () => Math.floor(10000000 + Math.random() * 90000000).toString(),
    },
    user_id: { type: String, ref: "User", required: true },

    ticket_photo_url: { type: String, required: true }, // stored S3 URL or local path
    ticket_store: { type: String },
    ticket_date: { type: Date },
    ticket_amount_softys: { type: Number },

    ticket_status: {
      type: String,
      enum: ["PENDING", "VALID", "REJECTED", "DUPLICATE", "OUT_OF_SCOPE"],
      default: "PENDING",
    },
    reject_code: {
      type: String,
      enum: ["R01", "R02", "R03", "R04", "R05", "R06", "R07", "R08", ""],
    },
    points_earned: { type: Number, default: 0 },

    spin_token: { type: String },
    prize_won: { type: String },
    webar_url: { type: String },

    last_interaction_at: { type: Date, default: Date.now },
    created_date: { type: Date, default: Date.now },
  },
  {
    collection: "Ticket", // Specify the collection name
    timestamps: true, // Automatically manage createdAt and updatedAt fields
    versionKey: false,
  }
);
const Ticket = mongoose.model("Ticket", ticketSchema);
export { Ticket };
