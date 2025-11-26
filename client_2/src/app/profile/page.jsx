"use client";
import React from "react";
import { useAuthStore } from "../zustand/useAuthStore";
import { useDarkModeStore } from "../zustand/useDarkModeStore";
import axios from "axios";
import { useRouter } from "next/navigation";

const Profile = () => {
  const { authName, setAuthName } = useAuthStore();
  const { isDarkMode } = useDarkModeStore();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      // Call logout endpoint
      await axios.post(
        "http://localhost:8081/auth/logout",
        {},
        {
          withCredentials: true,
        }
      );

      // Clear auth store
      setAuthName(null);

      // Redirect to login
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
      // Still clear local state and redirect
      setAuthName(null);
      router.push("/");
    }
  };

  return (
    <div
      className={`min-h-screen flex items-center justify-center ${
        isDarkMode
          ? "bg-slate-900"
          : "bg-gradient-to-br from-blue-50 to-purple-50"
      }`}
    >
      <div
        className={`w-full max-w-md mx-4 rounded-3xl shadow-2xl p-8 ${
          isDarkMode ? "bg-slate-800 border border-slate-700" : "bg-white"
        }`}
      >
        {/* Profile Header */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center shadow-lg">
            <span className="text-white text-5xl font-bold">
              {authName ? authName.charAt(0).toUpperCase() : "?"}
            </span>
          </div>
          <h1
            className={`text-3xl font-bold ${
              isDarkMode ? "text-white" : "text-gray-900"
            }`}
          >
            {authName || "User"}
          </h1>
          <p
            className={`text-sm ${
              isDarkMode ? "text-slate-400" : "text-gray-500"
            } mt-2`}
          >
            Welcome back!
          </p>
        </div>

        {/* Profile Info */}
        <div
          className={`space-y-4 mb-8 p-4 rounded-2xl ${
            isDarkMode ? "bg-slate-700/50" : "bg-gray-50"
          }`}
        >
          <div>
            <p
              className={`text-xs font-semibold ${
                isDarkMode ? "text-slate-400" : "text-gray-600"
              } uppercase tracking-wider`}
            >
              Username
            </p>
            <p
              className={`text-lg font-semibold mt-1 ${
                isDarkMode ? "text-white" : "text-gray-900"
              }`}
            >
              {authName || "N/A"}
            </p>
          </div>
          <div>
            <p
              className={`text-xs font-semibold ${
                isDarkMode ? "text-slate-400" : "text-gray-600"
              } uppercase tracking-wider`}
            >
              Status
            </p>
            <p className="text-lg font-semibold mt-1 text-green-500 flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></span>
              Online
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => router.push("/chat")}
            className={`w-full py-3 px-4 rounded-xl font-semibold transition-all duration-300 ${
              isDarkMode
                ? "bg-blue-600 hover:bg-blue-700 text-white"
                : "bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white"
            } hover:shadow-lg active:scale-95`}
          >
            Back to Chat
          </button>
          <button
            onClick={handleLogout}
            className={`w-full py-3 px-4 rounded-xl font-semibold transition-all duration-300 border-2 ${
              isDarkMode
                ? "bg-transparent border-red-500 text-red-400 hover:bg-red-500/10"
                : "bg-transparent border-red-500 text-red-600 hover:bg-red-50"
            } hover:shadow-lg active:scale-95`}
          >
            Logout
          </button>
        </div>

        {/* Footer */}
        <div
          className={`mt-8 pt-6 border-t ${
            isDarkMode ? "border-slate-700" : "border-gray-200"
          } text-center text-xs ${
            isDarkMode ? "text-slate-400" : "text-gray-500"
          }`}
        >
          <p>ChatHub v1.0</p>
          <p className="mt-1">Secure messaging platform</p>
        </div>
      </div>
    </div>
  );
};

export default Profile;
