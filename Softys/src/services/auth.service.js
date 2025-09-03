import jwt from "jsonwebtoken";

const generateToken = (user) => {
  // Sign the token with a secret key
  return jwt.sign(user, process.env.JWT_SECRET, { expiresIn: "30d" });
};

export { generateToken };
