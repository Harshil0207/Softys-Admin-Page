import React, { useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { LayoutDashboard, Users, LogOut, Settings } from "lucide-react";
import Logo from "../assets/Logo.png";
import Text from "../assets/Text.png";

export default function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();

  /**
   * Handle user logout by clearing auth token and redirecting to login
   */
  const handleLogout = () => {
    localStorage.removeItem("authToken");
    navigate("/");
  };

  /**
   * Close mobile sidebar when navigation occurs
   */
  const handleNavigation = () => {
    if (onClose) {
      onClose();
    }
  };

  // Base classes for navigation links
  const linkClass =
    "flex items-center gap-3 px-4 sm:px-6 py-3 text-gray-700 hover:bg-gray-100 transition rounded-lg text-sm sm:text-base";

  const activeClass =
    "flex items-center gap-3 px-4 sm:px-6 py-3 text-blue-700 bg-blue-100 font-semibold rounded-lg text-sm sm:text-base";

  return (
    <>
      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          onClick={onClose}
        />
      )}

      {/* Mobile Sidebar - slides in from left on mobile screens */}
      <div
        className={`
                lg:hidden fixed left-0 top-0 h-screen w-64 bg-gray-100 shadow-lg z-50 transform transition-transform duration-300 ease-in-out
                ${isOpen ? "translate-x-0" : "-translate-x-full"}
            `}
      >
        {/* Mobile Logo Section */}
        <div className="flex items-center gap-2 p-4 sm:p-6 border-b">
          <img
            src={Logo}
            alt="Logo"
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-full"
          />
          <img src={Text} alt="Softys" className="h-6 sm:h-8" />
        </div>

        {/* Mobile Navigation */}
        <nav className="flex-1 mt-4 sm:mt-6 space-y-2 px-2">
          <NavLink
            to="/dashboard"
            className={({ isActive }) => (isActive ? activeClass : linkClass)}
            onClick={handleNavigation}
          >
            <LayoutDashboard className="w-4 h-4 sm:w-5 sm:h-5" />
            Dashboard
          </NavLink>
          <NavLink
            to="/customers"
            className={({ isActive }) => (isActive ? activeClass : linkClass)}
            onClick={handleNavigation}
          >
            <Users className="w-4 h-4 sm:w-5 sm:h-5" />
            Customers
          </NavLink>
          <NavLink
            to="/setting"
            className={({ isActive }) => (isActive ? activeClass : linkClass)}
            onClick={handleNavigation}
          >
            <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
            Settings
          </NavLink>
        </nav>

        {/* Mobile Divider */}
        <div className="w-full h-px bg-gray-300 mb-4 sm:mb-6"></div>

        {/* Mobile Logout Button */}
        <button
          onClick={() => {
            handleLogout();
            if (onClose) {
              onClose();
            }
          }}
          className="flex items-center gap-3 px-4 sm:px-6 py-3 text-red-600 hover:bg-red-100 transition rounded-lg mb-4 sm:mb-6 mx-2 text-sm sm:text-base"
        >
          <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
          Logout
        </button>
      </div>

      {/* Desktop Sidebar - hidden on mobile, visible on lg screens and above (1024px+) */}
      <div className="hidden lg:flex w-[15%] bg-gray-100 shadow-lg flex-col z-40">
        {/* Desktop Logo Section */}
        <div className="flex items-center gap-2 p-6 border-b">
          <img src={Logo} alt="Logo" className="w-10 h-10 rounded-full" />
          <img src={Text} alt="Softys" className="h-8" />
        </div>

        {/* Desktop Navigation */}
        <nav className="flex-1 mt-6 space-y-2">
          <NavLink
            to="/dashboard"
            className={({ isActive }) => (isActive ? activeClass : linkClass)}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </NavLink>
          <NavLink
            to="/customers"
            className={({ isActive }) => (isActive ? activeClass : linkClass)}
          >
            <Users className="w-5 h-5" />
            Customers
          </NavLink>
          <NavLink
            to="/setting"
            className={({ isActive }) => (isActive ? activeClass : linkClass)}
          >
            <Settings className="w-5 h-5" />
            Settings
          </NavLink>
        </nav>

        {/* Desktop Divider */}
        <div className="w-full h-px bg-gray-300 mb-6"></div>

        {/* Desktop Logout Button */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-6 py-3 text-red-600 hover:bg-red-100 transition rounded-lg mb-6 mx-2"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </>
  );
}
