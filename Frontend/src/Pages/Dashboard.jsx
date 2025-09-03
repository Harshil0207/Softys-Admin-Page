import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Clock,
  MessageCircleX,
  BadgeCheck,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Card from "../Components/Card"; // ✅ Custom Card component

export default function Dashboard() {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [userCounts, setUserCounts] = useState({
    PENDING: 0,
    VALID: 0,
    REJECTED: 0,
    DUPLICATE: 0,
    OUT_OF_SCOPE: 0,
    totalUsers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  // ✅ Card animation variants for smooth entrance animations
  const cardVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1 },
  };

  /**
   * Fetch user counts from backend API
   */
  const fetchUserCounts = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("authToken");

      if (!token) {
        setError("No authentication token found");
        return;
      }

      const response = await axios.get("/api/users/countUser", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.data && response.data.total_users) {
        setUserCounts(response.data.total_users);
      } else {
        setError("Invalid response format from server");
      }
    } catch (err) {
      console.error("Failed to fetch user counts:", err);
      if (err.response?.status === 401) {
        setError("Unauthorized. Please login again.");
      } else if (err.response?.status === 404) {
        setError("API endpoint not found");
      } else {
        setError("Failed to load user statistics");
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetch data on component mount
   */
  useEffect(() => {
    fetchUserCounts();
  }, []);

  /**
   * Handle card click navigation to customers page
   */
  const handleCardClick = (status) => {
    navigate("/customers", { state: { status } });
  };

  /**
   * Handle refresh button click
   */
  const handleRefresh = () => {
    fetchUserCounts();
  };

  return (
    <>
      <div className="p-4 sm:p-6 lg:p-8">
        {/* Header with Refresh Button */}
        <div className="flex justify-between items-center mb-4 sm:mb-6 lg:mb-8">
          <div className="flex items-center gap-3">
            <RefreshCw className="w-6 h-6 text-blue-800" />
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-700">
              Overview Statistics
            </h2>
          </div>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-800 text-white rounded-xl hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
            <p className="font-medium">{error}</p>
            <button
              onClick={handleRefresh}
              className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Divider line */}
        <div className="w-full h-px bg-gray-300 mb-4 sm:mb-6 lg:mb-8"></div>

        {/* ✅ Responsive Cards Grid with percentage-based sizing */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-2 sm:gap-3 md:gap-4 lg:gap-6 xl:gap-8">
          {/* Total Customers Card */}
          <motion.div
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            transition={{
              duration: 0.8,
              type: "spring",
              stiffness: 120,
              damping: 15,
            }}
            whileHover={{
              scale: 1.05,
              boxShadow: "0px 15px 35px rgba(0, 0, 0, 0.15)",
            }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleCardClick("ALL")}
          >
            <Card className="relative w-full h-24 sm:h-28 md:h-32 lg:h-36 xl:h-40 flex flex-col justify-between cursor-pointer bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl sm:rounded-2xl lg:rounded-3xl shadow-xl">
              {/* Icon */}
              <div className="absolute top-1 sm:top-2 md:top-3 lg:top-4 left-1 sm:left-2 md:left-3 lg:left-4 bg-blue-200 p-1.5 sm:p-2 md:p-3 lg:p-4 rounded-lg sm:rounded-xl md:rounded-2xl shadow-md">
                <Users className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-blue-800" />
              </div>
              {/* Card Content */}
              <div className="text-center mt-2 sm:mt-3 md:mt-4 lg:mt-5">
                <p className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-semibold text-gray-700 mb-0.5 sm:mb-1 md:mb-2">
                  Total Customers
                </p>
                <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-extrabold text-gray-900">
                  {loading ? "..." : userCounts.totalUsers.toLocaleString()}
                </h3>
              </div>
            </Card>
          </motion.div>

          {/* Total Pending Card */}
          <motion.div
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            transition={{
              duration: 0.8,
              type: "spring",
              stiffness: 120,
              damping: 15,
            }}
            whileHover={{
              scale: 1.05,
              boxShadow: "0px 15px 35px rgba(0, 0, 0, 0.15)",
            }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleCardClick("PENDING")}
          >
            <Card className="relative w-full h-24 sm:h-28 md:h-32 lg:h-36 xl:h-40 flex flex-col justify-between cursor-pointer bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200 rounded-xl sm:rounded-2xl lg:rounded-3xl shadow-lg">
              {/* Icon */}
              <div className="absolute top-1 sm:top-2 md:top-3 lg:top-4 left-1 sm:left-2 md:left-3 lg:left-4 bg-yellow-200 p-1.5 sm:p-2 md:p-3 lg:p-4 rounded-lg sm:rounded-xl md:rounded-2xl shadow-md">
                <Clock className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-yellow-700" />
              </div>
              {/* Card Content */}
              <div className="text-center mt-2 sm:mt-3 md:mt-4 lg:mt-5">
                <p className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-semibold text-gray-700 mb-0.5 sm:mb-1 md:mb-2">
                  Total Pending
                </p>
                <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-extrabold text-gray-900">
                  {loading ? "..." : userCounts.PENDING.toLocaleString()}
                </h3>
              </div>
            </Card>
          </motion.div>

          {/* Total Valid Card */}
          <motion.div
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            transition={{
              duration: 0.8,
              type: "spring",
              stiffness: 120,
              damping: 15,
            }}
            whileHover={{
              scale: 1.05,
              boxShadow: "0px 15px 35px rgba(0, 0, 0, 0.15)",
            }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleCardClick("VALID")}
          >
            <Card className="relative w-full h-24 sm:h-28 md:h-32 lg:h-36 xl:h-40 flex flex-col justify-between cursor-pointer bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl sm:rounded-2xl lg:rounded-3xl shadow-lg">
              {/* Icon */}
              <div className="absolute top-1 sm:top-2 md:top-3 lg:top-4 left-1 sm:left-2 md:left-3 lg:left-4 bg-green-200 p-1.5 sm:p-2 md:p-3 lg:p-4 rounded-lg sm:rounded-xl md:rounded-2xl shadow-md">
                <BadgeCheck className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-green-700" />
              </div>
              {/* Card Content */}
              <div className="text-center mt-2 sm:mt-3 md:mt-4 lg:mt-5">
                <p className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-semibold text-gray-700 mb-0.5 sm:mb-1 md:mb-2">
                  Total Valid
                </p>
                <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-extrabold text-gray-900">
                  {loading ? "..." : userCounts.VALID.toLocaleString()}
                </h3>
              </div>
            </Card>
          </motion.div>

          {/* Total Rejections Card */}
          <motion.div
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            transition={{
              duration: 0.8,
              type: "spring",
              stiffness: 120,
              damping: 15,
            }}
            whileHover={{
              scale: 1.05,
              boxShadow: "0px 15px 35px rgba(0, 0, 0, 0.15)",
            }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleCardClick("REJECTED")}
          >
            <Card className="relative w-full h-24 sm:h-28 md:h-32 lg:h-36 xl:h-40 flex flex-col justify-between cursor-pointer bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-xl sm:rounded-2xl lg:rounded-3xl shadow-lg">
              {/* Icon */}
              <div className="absolute top-1 sm:top-2 md:top-3 lg:top-4 left-1 sm:left-2 md:left-3 lg:left-4 bg-red-200 p-1.5 sm:p-2 md:p-3 lg:p-4 rounded-lg sm:rounded-xl md:rounded-2xl shadow-md">
                <MessageCircleX className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-red-700" />
              </div>
              {/* Card Content */}
              <div className="text-center mt-2 sm:mt-3 md:mt-4 lg:mt-5">
                <p className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-semibold text-gray-700 mb-0.5 sm:mb-1 md:mb-2">
                  Total Rejections
                </p>
                <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-extrabold text-gray-900">
                  {loading ? "..." : userCounts.REJECTED.toLocaleString()}
                </h3>
              </div>
            </Card>
          </motion.div>

          {/* Total Duplicates Card */}
          <motion.div
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            transition={{
              duration: 0.8,
              type: "spring",
              stiffness: 120,
              damping: 15,
            }}
            whileHover={{
              scale: 1.05,
              boxShadow: "0px 15px 35px rgba(0, 0, 0, 0.15)",
            }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleCardClick("DUPLICATE")}
          >
            <Card className="relative w-full h-24 sm:h-28 md:h-32 lg:h-36 xl:h-40 flex flex-col justify-between cursor-pointer bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl sm:rounded-2xl lg:rounded-3xl shadow-lg">
              {/* Icon */}
              <div className="absolute top-1 sm:top-2 md:top-3 lg:top-4 left-1 sm:left-2 md:left-3 lg:left-4 bg-purple-200 p-1.5 sm:p-2 md:p-3 lg:p-4 rounded-lg sm:rounded-xl md:rounded-2xl shadow-md">
                <Users className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-purple-700" />
              </div>
              {/* Card Content */}
              <div className="text-center mt-2 sm:mt-3 md:mt-4 lg:mt-5">
                <p className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-semibold text-gray-700 mb-0.5 sm:mb-1 md:mb-2">
                  Total Duplicates
                </p>
                <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-extrabold text-gray-900">
                  {loading ? "..." : userCounts.DUPLICATE.toLocaleString()}
                </h3>
              </div>
            </Card>
          </motion.div>

          {/* Total Out of Scope Card */}
          <motion.div
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            transition={{
              duration: 0.8,
              type: "spring",
              stiffness: 120,
              damping: 15,
            }}
            whileHover={{
              scale: 1.05,
              boxShadow: "0px 15px 35px rgba(0, 0, 0, 0.15)",
            }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleCardClick("OUT_OF_SCOPE")}
          >
            <Card className="relative w-full h-24 sm:h-28 md:h-32 lg:h-36 xl:h-40 flex flex-col justify-between cursor-pointer bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-xl sm:rounded-2xl lg:rounded-3xl shadow-lg">
              {/* Icon */}
              <div className="absolute top-1 sm:top-2 md:top-3 lg:top-4 left-1 sm:left-2 md:left-3 lg:left-4 bg-gray-200 p-1.5 sm:p-2 md:p-3 lg:p-4 rounded-lg sm:rounded-xl md:rounded-2xl shadow-md">
                <Users className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-gray-700" />
              </div>
              {/* Card Content */}
              <div className="text-center mt-2 sm:mt-3 md:mt-4 lg:mt-5">
                <p className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-semibold text-gray-700 mb-0.5 sm:mb-1 md:mb-2">
                  Out of Scope
                </p>
                <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-extrabold text-gray-900">
                  {loading ? "..." : userCounts.OUT_OF_SCOPE.toLocaleString()}
                </h3>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </>
  );
}
