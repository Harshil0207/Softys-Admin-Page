import React, { useState, useEffect } from "react";
import InputBox from "../Components/InputBox";
import Button from "../Components/Button";
import Card from "../Components/Card";
import { User as UserIcon, Lock } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import axios from "axios";


export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ✅ Check if user is already authenticated on component mount
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (token) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  /**
   * Handle login form submission
   * Currently bypasses actual authentication for demo purposes
   */
  const handleLogin = async () => {
    // TODO: Uncomment and implement actual authentication logic
    if (!username) {
      toast.error("Username is required");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post("/api/admin/login", {
        username,
        password,
      });

      if (response.data && response.data.token) {
        localStorage.setItem("authToken", response.data.token);
        toast.success("Login Successful! Redirecting...");
        setTimeout(() => {
          navigate("/dashboard");
        }, 800);
      } else {
        toast.error("Invalid response from server");
      }
    } catch (error) {
      if (error.response && error.response.data) {
        toast.error(error.response.data.message || "Invalid credentials");
      } else {
        toast.error("Network error. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex justify-center items-center min-h-screen overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 px-3 sm:px-4">
      <Toaster position="top-center" reverseOrder={false} />

      {/* ✅ Responsive Login Form Container */}
      <motion.div
        initial={{ opacity: 0, y: -30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-sm sm:max-w-md"
      >
        <Card className="p-4 sm:p-6 lg:p-8 shadow-2xl rounded-2xl bg-white">
          {/* ✅ Responsive Avatar Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 150, delay: 0.2 }}
            className="flex justify-center mb-3 sm:mb-4"
          >
            <div className="bg-blue-800 p-2 sm:p-3 lg:p-4 rounded-full shadow-lg">
              <UserIcon className="text-white w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10" />
            </div>
          </motion.div>

          {/* ✅ Responsive Title */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-xl sm:text-2xl lg:text-3xl font-bold mb-4 sm:mb-6 text-slate-900 text-center"
          >
            Welcome Back
          </motion.h2>

          {/* ✅ Username Input Field */}
          <InputBox
            label="Username"
            type="text"
            placeholder="Enter your username"
            icon={<UserIcon className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="mb-3 sm:mb-4"
          />

          {/* ✅ Password Input Field */}
          <InputBox
            label="Password"
            type="password"
            placeholder="Enter your password"
            icon={<Lock className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-3 sm:mb-4"
          />

          {/* ✅ Forgot Password Link */}
          {/* <div className="flex justify-end mb-3 sm:mb-4">
            <a
              href="#"
              className="text-xs sm:text-sm text-blue-700 hover:underline"
            >
              Forgot Password?
            </a>
          </div> */}

          {/* ✅ Remember Me Checkbox */}
          {/* <div className="flex items-center mb-3 sm:mb-4">
            <input
              type="checkbox"
              id="remember"
              className="mr-2 w-3 h-3 sm:w-4 sm:h-4"
            />
            <label
              htmlFor="remember"
              className="text-xs sm:text-sm text-gray-700"
            >
              Remember me
            </label>
          </div> */}

          {/* ✅ Responsive Login Button */}
          <Button
            text={loading ? "Signing in..." : "Sign in"}
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2 sm:py-3 rounded-xl shadow-lg transition-all text-sm sm:text-base"
          />
        </Card>
      </motion.div>
    </div>
  );
}
