"use client";
import axios from "axios";
import { useState } from "react";
import React from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "./zustand/useAuthStore";

const Auth = () => {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { updateAuthName } = useAuthStore();

  const signUpFunc = async (event) => {
    event.preventDefault();

    try {
      const res = await axios.post(
        "http://localhost:8081/auth/signup",
        {
          username: username,
          password: password,
        },
        { withCredentials: true }
      );
      if (res.data.message === "Username already exists") {
        alert("Username already exists");
      } else {
        updateAuthName(username);
        router.push("/chat");
        alert("Signup successful! Please login.");
      }
    } catch (error) {
      console.log("Error in signup function : ", error.message);
    }
  };

  const loginFunc = async (event) => {
    event.preventDefault();
    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/login`,
        {
          username: username,
          password: password,
        },
        { withCredentials: true }
      );
      updateAuthName(username);
      router.push("/chat");
    } catch (error) {
      console.log("Error in login : ", error.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col justify-center items-center px-4 py-12">
      {/* Main Container */}
      <div className="w-full max-w-md">
        {/* Logo/Title Section */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Chat Hub
          </h1>
          <p className="text-gray-600 font-medium">Connect & Chat Instantly</p>
        </div>

        {/* Glassy Card Container */}
        <div className="bg-white bg-opacity-30 backdrop-blur-md rounded-3xl p-8 border border-white border-opacity-40 shadow-2xl hover:shadow-3xl transition-shadow duration-300">
          <form className="space-y-6">
            {/* Username Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-3">
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                required
                className="w-full bg-white bg-opacity-50 border border-white border-opacity-30 rounded-xl py-3 px-4 text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 focus:bg-opacity-100 transition-all duration-200 shadow-sm"
              />
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-3">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full bg-white bg-opacity-50 border border-white border-opacity-30 rounded-xl py-3 px-4 text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 focus:bg-opacity-100 transition-all duration-200 shadow-sm"
              />
            </div>

            {/* Button Group */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                onClick={signUpFunc}
                className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 active:scale-95"
              >
                Sign Up
              </button>
              <button
                type="submit"
                onClick={loginFunc}
                className="flex-1 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 active:scale-95"
              >
                Login
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="mt-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-white bg-opacity-20"></div>

            <div className="flex-1 h-px bg-white bg-opacity-20"></div>
          </div>

          {/* Footer Note */}
        </div>

        {/* Bottom Info */}
        <p className="text-center text-xs text-gray-600 mt-6">
          Secure • Real-time • Private
        </p>
      </div>
    </div>
  );
};

export default Auth;
