import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    user_id: { type: String, required: true, unique: true }, // WhatsApp number
    first_name: { type: String },
    email: { type: String, match: /.+\@.+\..+/ },
    state_mx: { type: String },
    points_total: { type: Number, default: 0 },
    tnc_accepted: { type: Boolean, default: true },
    
  },
  {
    collection: "User", // Specify the collection name
    timestamps: true, // Automatically manage createdAt and updatedAt fields
    versionKey: false,
  }
);

const User = mongoose.model("User", userSchema);
export { User };
