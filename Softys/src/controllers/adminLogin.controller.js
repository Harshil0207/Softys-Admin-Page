import { generateToken } from "../services/auth.service.js";
import {
  addTCLink,
  addTicketImage,
  findOne,
  getSettingDetail,
  getUserDetail,
  insert,
} from "../services/adminLogin.service.js";
import bcrypt from "bcrypt";

const register = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      const error = new Error("Username and password are required");
      error.statusCode = 400; // Bad Request
      throw error;
    }

    const adminData = {
      username,
      password,
      type: "Admin",
    };

    await insert(adminData);
    res.status(201).json({
      err: "N",
      msg: "Record inserted successfully",
    });
  } catch (err) {
    return next(err); // Pass the original error to the error handling middleware
  }
};

const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      const error = new Error("Username and password are required");
      error.statusCode = 400; // Bad Request
      throw error;
    }

    const user = await findOne(username);

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      const error = new Error("Invalid Password");
      error.statusCode = 401; // Unauthorized
      throw error;
    }

    // const hashedPassword = await bcrypt.hash(user.password, 10);
    const token = generateToken({
      _id: user._id,
      password: password,
      type: user.type,
    });

    return res.status(200).json({
      err: "N",
      msg: "Login Successfully",
      token: token,
      id: user._id,
      type: user.type,
    });
  } catch (err) {
    return next(err); // Pass the original error to the error handling middleware
  }
};
const getAdminDetails = async (req, res, next) => {
  try {
    const userId = req._id;
    const result = await getUserDetail(userId);
    if (!result.success) {
      return res.status(404).json(result);
    }
    return res.status(200).json({
      err: "N",
      msg: "Term and Condition link added Successfully",
      user: result.user,
    });
  } catch (err) {
    return next(err); // Pass the original error to the error handling middleware
  }
};
const getSettingDetails = async (req, res, next) => {
  try {
    const userId = req._id;
    const result = await getSettingDetail();
    if (!result.success) {
      return res.status(404).json(result);
    }
    const settingDetail = {
      tc_link: result.user.tc_link ?? "",
      ticket_image: result.user.ticket_image ?? "",
    };
    return res.status(200).json({
      err: "N",
      msg: "Term and Condition link added Successfully",
      settings: settingDetail,
    });
  } catch (err) {
    return next(err); // Pass the original error to the error handling middleware
  }
};
const addTCLinkController = async (req, res, next) => {
  try {
    const userId = req._id;
    const { tc_link } = req.body;
    const result = await addTCLink(userId, tc_link);
    if (!result.success) {
      return res.status(404).json(result);
    }
    return res.status(200).json({
      err: "N",
      msg: "Term and Condition link added Successfully",
      user: result.user,
    });
  } catch (err) {
    return next(err); // Pass the original error to the error handling middleware
  }
};

const addTicketImageController = async (req, res, next) => {
  try {
    const userId = req._id;
    const hostName = `${req.protocol}://${req.get("host")}`;

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const user = await addTicketImage(userId, req.file, hostName);

    res.status(200).json({
      message: "Image uploaded successfully",
      user: {
        _id: user._id,
        username: user.username,
        type: user.type,
        ticket_image: user.ticket_image,
        tc_link: user.tc_link,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// const changePassword = async (req, res, next) => {
//     try {
//       const { _id } = req.params;
//       const { clientId, cPass, sPass } = req.body;

//       // Validate input data
//       if (!clientId || !cPass || !sPass || !_id) {
//         const error = new Error("All fields are required.");
//         error.statusCode = 400; // Bad Request
//         throw error;
//       }

//       await match({ _id: clientId, password: cPass });

//       // Update only if fields have changed
//       const updatedData = {};
//       updatedData.password = sPass;

//       const updateResult = await update(_id, updatedData);
//       if (updateResult.modifiedCount > 0) {
//         return res.status(200).json({
//           err: "N",
//           msg: "Password Update Successfully.",
//         });
//       } else {
//         const error = new Error("Failed to update Salesman");
//         error.statusCode = 400; // Bad Request
//         throw error;
//       }
//     } catch (err) {
//       return next(err);
//     }
//   };

export {
  login,
  register,
  addTCLinkController,
  getAdminDetails,
  addTicketImageController,
  getSettingDetails,
};
