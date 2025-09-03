import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Sidebar from "./Components/Sidebar";
import Navbar from "./Components/Navbar";
import Dashboard from "./Pages/Dashboard";
import UserList from "./Pages/UserList";
import UserDetails from "./Pages/UserDetails";
import Login from "./Pages/Login";
import Setting from "./Pages/Setting";
import ProtectedRoute from "./Components/ProtectedRoutes";
import PublicRoute from "./Components/PublicRoute";
import { useState } from "react";
import Layout from "./Pages/Layout";

/**
 * Layout component that wraps protected routes with sidebar navigation
 * Responsive design: Sidebar collapses on mobile, content adjusts accordingly
 */
function LayoutWithSidebar({
  children,
  isSidebarOpen,
  toggleSidebar,
  closeSidebar,
}) {
  return (
    <div className="flex flex-col lg:flex-row min-h-screen">
      {/* Sidebar - hidden on mobile, visible on lg screens and above (1024px+) */}
      <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

      {/* Main content area - full width on mobile, adjusted on lg screens */}
      <div className="flex-1 lg:w-[80%]">
        {/* Navbar - always visible on protected pages */}
        <Navbar toggleSidebar={toggleSidebar} isSidebarOpen={isSidebarOpen} />

        {/* Page content */}
        {children}
      </div>
    </div>
  );
}

/**
 * Main App component with routing configuration
 * Handles authentication flow and protected routes
 */
function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <Router>
      <Routes>
        {/* Root route - redirects based on authentication status */}
        <Route
          path="/"
          element={
            localStorage.getItem("authToken") ? (
              <ProtectedRoute>
                <LayoutWithSidebar
                  isSidebarOpen={isSidebarOpen}
                  toggleSidebar={toggleSidebar}
                  closeSidebar={closeSidebar}
                >
                  <Dashboard
                    toggleSidebar={toggleSidebar}
                    isSidebarOpen={isSidebarOpen}
                  />
                </LayoutWithSidebar>
              </ProtectedRoute>
            ) : (
              <PublicRoute>
                <Login />
              </PublicRoute>
            )
          }
        />

        {/* Login route - public access, no authentication required */}
        <Route
          path="/"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        {/* Protected dashboard route - requires authentication */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <LayoutWithSidebar
                isSidebarOpen={isSidebarOpen}
                toggleSidebar={toggleSidebar}
                closeSidebar={closeSidebar}
              >
                <Dashboard
                  toggleSidebar={toggleSidebar}
                  isSidebarOpen={isSidebarOpen}
                />
              </LayoutWithSidebar>
            </ProtectedRoute>
          }
        />

        {/* Protected customers list route - requires authentication */}
        <Route
          path="/customers"
          element={
            <ProtectedRoute>
              <LayoutWithSidebar
                isSidebarOpen={isSidebarOpen}
                toggleSidebar={toggleSidebar}
                closeSidebar={closeSidebar}
              >
                <UserList
                  toggleSidebar={toggleSidebar}
                  isSidebarOpen={isSidebarOpen}
                />
              </LayoutWithSidebar>
            </ProtectedRoute>
          }
        />

        {/* Protected user details route - requires authentication */}
        <Route
          path="/customers/user/:id"
          element={
            <ProtectedRoute>
              <LayoutWithSidebar
                isSidebarOpen={isSidebarOpen}
                toggleSidebar={toggleSidebar}
                closeSidebar={closeSidebar}
              >
                <UserDetails
                  toggleSidebar={toggleSidebar}
                  isSidebarOpen={isSidebarOpen}
                />
              </LayoutWithSidebar>
            </ProtectedRoute>
          }
        />

        {/* Protected settings route - requires authentication */}
        <Route
          path="/setting"
          element={
            <ProtectedRoute>
              <LayoutWithSidebar
                isSidebarOpen={isSidebarOpen}
                toggleSidebar={toggleSidebar}
                closeSidebar={closeSidebar}
              >
                <Setting
                  toggleSidebar={toggleSidebar}
                  isSidebarOpen={isSidebarOpen}
                />
              </LayoutWithSidebar>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
