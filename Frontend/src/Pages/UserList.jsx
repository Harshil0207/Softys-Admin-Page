import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Edit,
  Trash2,
  Users,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

export default function UserList() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const recordsPerPage = 10;

  const statusOptions = [
    { label: "All", color: "bg-gray-100 text-gray-700" },
    { label: "Pending", color: "bg-yellow-100 text-yellow-700" },
    { label: "Valid", color: "bg-green-100 text-green-700" },
    { label: "Rejected", color: "bg-red-100 text-red-700" },
    { label: "Duplicate", color: "bg-purple-100 text-purple-700" },
    { label: "OUT_OF_SCOPE", color: "bg-gray-200 text-gray-800" },
  ];

  const normalizeStatus = (str) =>
    (str || "")
      .toLowerCase()
      .replace(/[\s_]+/g, " ")
      .trim();


  useEffect(() => {
    let status = selectedStatus;
    if (location.state?.status) {
      status = location.state.status;
      // If preserveFilter is true, don't refetch immediately
      if (!location.state?.preserveFilter) {
        fetchUsers(status);
      }
    } else {
      fetchUsers(status);
    }
    setSelectedStatus(status);
    // eslint-disable-next-line
  }, [location.state]);

  // ✅ Fetch users from API based on status
  const fetchUsers = async (status) => {
    setLoading(true);
    setError("");
    let apiStatus = status.toUpperCase();
    if (apiStatus === "ALL") apiStatus = "ALL";

    try {
      const token = localStorage.getItem("authToken");
      const response = await axios.get(`/api/users/user-list/${apiStatus}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      const raw = response?.data;
      const list = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.data)
        ? raw.data
        : Array.isArray(raw?.users)
        ? raw.users
        : Array.isArray(raw?.data?.users)
        ? raw.data.users
        : [];

      setUsers(list);
      setCurrentPage(1);
    } catch (err) {
      if (err.response) {
        console.error("[UserList] API error:", {
          status: err.response.status,
          data: err.response.data,
        });
      } else if (err.request) {
        console.error("[UserList] No response:", err.request);
      } else {
        console.error("[UserList] Error:", err.message);
      }
      setError("Unable to load users. Please try again.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Initial fetch
  useEffect(() => {
    if (location.state?.status) {
      setSelectedStatus(location.state.status);
      // Only fetch if not preserving filter
      if (!location.state?.preserveFilter) {
        fetchUsers(location.state.status);
      }
    } else {
      fetchUsers(selectedStatus);
    }
  }, [location.state]);

  // ✅ Fetch users when selectedStatus changes (for manual filter changes)
  useEffect(() => {
    // Only fetch if we're not in a preserve filter state
    if (!location.state?.preserveFilter) {
      fetchUsers(selectedStatus);
    }
  }, [selectedStatus]);

  const handleStatusChange = (status) => {
    setSelectedStatus(status);
    setDropdownOpen(false);
    // Clear any preserve filter state when manually changing
    if (location.state?.preserveFilter) {
      navigate("/customers", {
        state: { status: status },
        replace: true,
      });
    } else {
      fetchUsers(status);
    }
  };

  const totalPages = Math.ceil(users.length / recordsPerPage) || 1;
  const indexOfLast = currentPage * recordsPerPage;
  const indexOfFirst = indexOfLast - recordsPerPage;
  const currentUsers = users.slice(indexOfFirst, indexOfLast);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ✅ Clear preserve filter state when component mounts
  useEffect(() => {
    if (location.state?.preserveFilter) {
      // Clear the preserve filter state after a short delay
      const timer = setTimeout(() => {
        navigate("/customers", {
          state: { status: selectedStatus },
          replace: true,
        });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [location.state?.preserveFilter, selectedStatus, navigate]);

  const getStatusBadgeClass = (status) => {
    const s = normalizeStatus(status);
    if (s === "pending") return "bg-yellow-100 text-yellow-700";
    if (s === "valid") return "bg-green-100 text-green-700";
    if (s === "rejected") return "bg-red-100 text-red-700";
    if (s === "duplicate") return "bg-purple-100 text-purple-700";
    if (s === "Out of Scope") return "bg-gray-200 text-gray-800";
    return "bg-gray-100 text-gray-700";
  };

  const formatStatusLabel = (status) => {
    const s = normalizeStatus(status);
    return s ? s.replace(/\b\w/g, (c) => c.toUpperCase()) : "-";
  };

  return (
    <>
      <div className="w-full overflow-x-hidden p-4 sm:p-6 lg:p-8 min-h-screen ">
        {/* ✅ Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0 mb-6 sm:mb-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-700">
              User's List
            </h2>
          </div>

          <div className="relative w-full sm:w-auto" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="w-full sm:w-auto bg-blue-800 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-900 transition"
            >
              {selectedStatus}
              <ChevronDown className="w-4 h-4" />
            </button>

            {dropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0 mt-2 w-full sm:w-56 bg-white border rounded-xl shadow-xl z-50"
              >
                {statusOptions.map((status) => (
                  <div
                    key={status.label}
                    onClick={() => handleStatusChange(status.label)}
                    className={`px-4 py-3 cursor-pointer hover:bg-blue-50 ${status.color}`}
                  >
                    {status.label}
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        </div>

        <div className="w-full h-px bg-gray-300 mb-6"></div>

        {loading && (
          <div className="flex justify-center items-center py-12 text-gray-600">
            Loading users...
          </div>
        )}
        {error && !loading && (
          <div className="flex justify-center items-center py-12 text-red-600">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="bg-white shadow-xl rounded-xl border border-gray-200">
            <div className="overflow-x-auto">
              <table className="min-w-[900px] w-full border-collapse">
                <thead className="bg-gray-100 sticky top-0 z-10">
                  <tr className="text-gray-700 text-xs sm:text-sm uppercase">
                    <th className="px-3 sm:px-6 py-3 w-16"></th>
                    <th className="px-3 sm:px-6 py-3 text-left w-32">Name</th>
                    <th className="px-3 sm:px-6 py-3 text-left w-32">
                      User ID
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left w-48">Email</th>
                    <th className="px-3 sm:px-6 py-3 text-left w-24">Points</th>
                    <th className="px-3 sm:px-6 py-3 text-left w-24">State</th>
                    <th className="px-3 sm:px-6 py-3 text-left w-32">Status</th>
                    <th className="px-3 sm:px-6 py-3 text-left w-24">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {currentUsers.map((user) => (
                    <motion.tr
                      key={user._id || user.user_id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="border-b hover:bg-teal-50"
                    >
                      <td className="px-3 sm:px-6 py-3">
                        <div className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-200 text-blue-700 font-bold">
                          {(user.first_name || "?").charAt(0).toUpperCase()}
                        </div>
                      </td>

                      <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm">
                        {user.first_name}
                      </td>
                      <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm">
                        {user.user_id}
                      </td>
                      <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm">
                        {user.email}
                      </td>
                      <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm">
                        {user.points_total}
                      </td>
                      <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm">
                        {user.state_mx}
                      </td>
                      <td className="px-3 sm:px-6 py-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${getStatusBadgeClass(
                            user.ticket_status
                          )}`}
                        >
                          {formatStatusLabel(user.ticket_status)}
                        </span>
                      </td>
                      <td className="px-3 sm:px-6 py-3 text-center">
                        <button
                          onClick={() =>
                            navigate(`/customers/user/${user.user_id}`, {
                              state: { filter: selectedStatus },
                            })
                          }
                          className="text-blue-700 hover:text-blue-900 flex items-center gap-1 text-xs sm:text-sm"
                        >
                          <Eye className="w-4 h-4" />
                          <span className="hidden sm:inline">View</span>
                        </button>
                      </td>
                    </motion.tr>
                  ))}

                  {!currentUsers.length && (
                    <tr>
                      <td
                        colSpan="8"
                        className="px-6 py-8 text-center text-gray-500 text-sm"
                      >
                        No users found...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && !error && (
          <div className="flex justify-center items-center mt-6 gap-2">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 rounded-full bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="hidden sm:flex gap-2">
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i + 1}
                  onClick={() => goToPage(i + 1)}
                  className={`px-3 py-1 rounded-lg text-sm font-semibold ${
                    currentPage === i + 1
                      ? "bg-blue-800 text-white"
                      : "bg-gray-200 hover:bg-gray-300"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <div className="flex sm:hidden items-center gap-2">
              <span
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  currentPage === 1 ? "bg-blue-800 text-white" : "bg-gray-200"
                }`}
              >
                1
              </span>
              {currentPage > 3 && <span className="text-gray-500">...</span>}
              {currentPage > 1 && currentPage < totalPages && (
                <span className="px-3 py-1 rounded-lg bg-blue-800 text-white text-xs">
                  {currentPage}
                </span>
              )}
              {currentPage < totalPages - 2 && (
                <span className="text-gray-500">...</span>
              )}
              <span
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  currentPage === totalPages
                    ? "bg-blue-800 text-white"
                    : "bg-gray-200"
                }`}
              >
                {totalPages}
              </span>
            </div>

            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 rounded-full bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
