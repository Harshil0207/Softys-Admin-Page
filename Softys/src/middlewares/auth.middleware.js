import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { serverCache } from "../utils/cache.js"; // Assuming you have a cache module to store user data
import { Admin } from "../models/admin.model.js";

const authenticateJWT = async (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1];
  // Assuming the token is sent as a Bearer token

  if (!token) {
    const error = new Error("Access Denied: No Token Provided");
    error.statusCode = 401; // Bad Request
    throw error;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const _id = decoded._id; // Extract the user ID from the decoded token

    const cachedUser = serverCache.find((s) => s._id === _id);

    if (cachedUser) {
      const isMatch = await bcrypt.compare(
        decoded.password,
        cachedUser.password
      );
      if (isMatch) {
        req._id = _id; // Attach the user ID to the request object
        req.type = decoded.type; // Attach the user type to the request object
        return next(); // Proceed to the next middleware or route handler
      }
    }

    let user;
    if (decoded.type === "Admin") {
      user = await Admin.findById(_id);
    }
    //  else {
    //   user = await Salesman.findById(_id);
    // }

    if (!user) {
      const error = new Error("Session expired due to User not found");
      error.statusCode = 404; // Not Found
      throw error;
    }

    const isMatch = await bcrypt.compare(decoded.password, user.password);
    if (!isMatch) {
      const error = new Error("Session expired due to password change");
      error.statusCode = 403; // Forbidden
      throw error;
    }
    // Hash the password and store it in the cache
    const hashedPassword = await bcrypt.hash(user.password, 10);
    serverCache.push({
      _id: user._id,
      hashedPassword: hashedPassword,
    });

    req._id = _id; // Attach the user ID to the request object
    req.type = decoded.type; // Attach the user type to the request object

    next(); // Proceed to the next middleware or route handler
  } catch (err) {
    next(err); // Pass the error to the next middleware or error handler
  }
};

export { authenticateJWT };
