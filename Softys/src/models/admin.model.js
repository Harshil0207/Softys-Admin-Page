import { mongoose } from "../utils/mongoose.js";
import bcrypt from "bcrypt";

const { Schema } = mongoose;
const loginSchema = new Schema(
  {
    username: { type: String, required: true },
    password: { type: String, required: true },
    type: { type: String, required: true },
    fcmToken: { type: String },
    tc_link: { type: String },
    ticket_image: { type: String },
  },
  {
    collection: "Admin", // Specify the collection name
    timestamps: true, // Automatically manage createdAt and updatedAt fields
    versionKey: false, // Disable the `__v` field
  }
);

// ✅ Hash the password before saving
loginSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const saltRounds = 10;
    this.password = await bcrypt.hash(this.password, saltRounds);
    next();
  } catch (error) {
    next(error);
  }
});

// ✅ Optional: Method to compare password
loginSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const Admin = mongoose.model("Admin", loginSchema);

export { Admin };
