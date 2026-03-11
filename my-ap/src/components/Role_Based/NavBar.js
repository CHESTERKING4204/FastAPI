import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function NavBar({ permission }) {

  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("role");
    localStorage.removeItem("permissions");
    navigate("/roleLogin");
  };

  const navItem =
    "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-gray-200 hover:text-white hover:bg-indigo-500/80 transition duration-200";

  return (
    <div className="sticky top-0 z-50 backdrop-blur-md bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border-b border-gray-700 shadow-lg">

      <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-4">

        {/* Logo / Title */}
        <div className="text-xl font-bold text-white tracking-wide flex items-center gap-2">
          🚀 Task Manager
        </div>

        {/* Navigation Links */}
        <div className="flex gap-4">

          {permission.includes("create_task") && (
            <Link to="/create" className={navItem}>
              ✏️ Create
            </Link>
          )}

          {permission.includes("view_task") && (
            <Link to="/view" className={navItem}>
              👀 View
            </Link>
          )}

          {permission.includes("update_task") && (
            <Link to="/update" className={navItem}>
              🔄 Update
            </Link>
          )}

          {permission.includes("delete_task") && (
            <Link to="/delete" className={navItem}>
              🗑 Delete
            </Link>
          )}

          {permission.includes("invite_users") && (
            <Link to="/invite" className={navItem}>
              📩 Invite
            </Link>
          )}

        </div>

        {/* Logout */}
        <div>
          <button
            onClick={logout}
            className="flex items-center gap-2 px-5 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition duration-200"
          >
            🔓 Logout
          </button>
        </div>

      </div>

    </div>
  );
}