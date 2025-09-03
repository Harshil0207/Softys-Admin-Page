import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, LogOut, User } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

export default function Navbar({ toggleSidebar, isSidebarOpen }) {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // ✅ Dynamic page title mapping based on current route
  const pageTitles = {
    "/": "Dashboard",
    "/dashboard": "Dashboard",
    "/customers": "Customers",
    "/customers/user": "User Details",
    "/setting": "Settings",
  };

  const getPageTitle = () => {
    // Handle nested routes like /customers/user/:id
    if (location.pathname.startsWith("/customers/user/")) {
      return "User Details";
    }
    return pageTitles[location.pathname] || "Dashboard";
  };

  const title = getPageTitle();

  const handleNavigation = () => {
    setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    navigate("/");
    setAccountMenuOpen(false);
  };

  // ✅ Close dropdown menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="flex justify-between items-center px-4 sm:px-6 lg:px-8 py-3 sm:py-4 bg-white shadow-lg border-b border-gray-200 relative">
      {/* Left side - Sidebar toggle button and page title */}
      <div className="flex items-center gap-4">
        {/* Sidebar Toggle Button */}
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Toggle sidebar"
        >
          {isSidebarOpen ? (
            <X className="w-6 h-6 text-gray-700" />
          ) : (
            <Menu className="w-6 h-6 text-gray-700" />
          )}
        </button>

        {/* Page Title */}
        <h1 className="text-lg sm:text-xl lg:text-2xl font-extrabold tracking-wide text-gray-900">
          {title}
        </h1>
      </div>
    </nav>
  );
}
