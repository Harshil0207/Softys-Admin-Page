import { Admin } from "../models/admin.model.js";
import path from "path";
import fs from "fs";

const insert = async (data) => {
  try {
    const existingAdmin = await Admin.findOne({
      username: data.username,
    });
    if (existingAdmin) {
      const error = new Error("Admin Username Already Available");
      error.statusCode = 409; // Conflict
      throw error;
    }
    return Admin.create(data);
  } catch (err) {
    throw err;
  }
};

const findOne = async (username) => {
  try {
    const user = await Admin.findOne({ username });
    if (!user) {
      const error = new Error("Invalid Username");
      error.statusCode = 404; // Not Found
      throw error;
    }
    return user;
  } catch (err) {
    throw err;
  }
};
const getUserDetail = async (userId) => {
  try {
    const user = await Admin.findById(userId).select("-password");
    return { success: true, user };
  } catch (err) {
    throw new Error(err.message);
  }
};
const getSettingDetail = async () => {
  try {
    const user = await Admin.findOne({ type: "Admin" }).select("-password");
    return { success: true, user };
  } catch (err) {
    throw new Error(err.message);
  }
};
const addTCLink = async (userId, tc_link) => {
  try {
    const user = await Admin.findById(userId).select("-password");
    if (!tc_link) {
      return {
        success: false,
        err: "Y",
        msg: "Term and Condition link is required.",
      };
    }
    user.tc_link = tc_link;
    user.save();
    return { success: true, user };
  } catch (err) {
    throw new Error(err.message);
  }
};

const addTicketImage = async (userId, file, hostName) => {
  const user = await Admin.findById(userId);
  if (!user) {
    throw new Error("User not found");
  }

  // If user already has an image → delete old file
  if (user.ticket_image) {
    const oldPath = path.join(process.cwd(), user.ticket_image);
    if (fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath);
    }
  }

  // Save new image path (relative path for serving)
  user.ticket_image = `http://3.139.53.25:3344/uploads/${file.filename}`;
  await user.save();

  return user;
};

export {
  insert,
  findOne,
  addTCLink,
  getUserDetail,
  addTicketImage,
  getSettingDetail,
};
