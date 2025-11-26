"use client";
import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import io from "socket.io-client";
import axios from "axios";
import { useAuthStore } from "../zustand/useAuthStore";
import { useUsersStore } from "../zustand/useUsersStore";
import { useChatReceiverStore } from "../zustand/useChatReceiverStore";
import { useChatMsgsStore } from "../zustand/useChatMsgsStore";
import { useDarkModeStore } from "../zustand/useDarkModeStore";
import ChatUsers from "../_components/chatUsers";

const Chat = () => {
  const [msg, setMsg] = useState("");
  const [socket, setSocket] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const messagesContainerRef = useRef(null);
  const router = useRouter();
  const { authName } = useAuthStore();
  const { updateUsers } = useUsersStore();
  const { chatMsgs, updateChatMsgs } = useChatMsgsStore();
  const { chatReceiver } = useChatReceiverStore();
  const { isDarkMode, toggleDarkMode } = useDarkModeStore();

  const getUserData = async () => {
    const res = await axios.get(
      `${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/users`,
      {
        withCredentials: true,
      }
    );
    updateUsers(res.data);
  };

  useEffect(() => {
    const newSocket = io(process.env.NEXT_PUBLIC_CHAT_BACKEND_URL, {
      query: {
        username: authName,
      },
    });

    setSocket(newSocket);

    newSocket.on("chat msg", (msg) => {
      console.log("received msg on client ", msg);
      updateChatMsgs([...chatMsgs, msg]);
    });
    getUserData();
    return () => newSocket.close();
  }, [chatMsgs]);

  const sendMsg = (e) => {
    e.preventDefault();
    const msgToSend = {
      text: msg,
      sender: authName,
      receiver: chatReceiver,
    };
    if (socket) {
      socket.emit("chat msg", msgToSend);
      updateChatMsgs([...chatMsgs, msgToSend]);
      setMsg("");
    }
  };

  const handleScroll = () => {
    if (messagesContainerRef.current) {
      const { scrollTop } = messagesContainerRef.current;
      setShowScrollTop(scrollTop > 300);
    }
  };

  const scrollToTop = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };
  return (
    <div
      className={`h-screen flex flex-col md:flex-row ${
        isDarkMode ? "bg-slate-900" : "bg-white"
      }`}
    >
      {/* Left Sidebar - Users List */}
      <div
        className={`w-full md:w-1/4 flex flex-col ${
          isDarkMode
            ? "bg-gradient-to-b from-slate-800 via-slate-900 to-black border-b md:border-b-0 md:border-r border-slate-700"
            : "bg-gradient-to-b from-white via-gray-50 to-gray-100 border-b md:border-b-0 md:border-r border-gray-200"
        } shadow-lg`}
      >
        {/* Header */}
        <div
          className={`p-4 border-b ${
            isDarkMode
              ? "border-slate-700 bg-slate-800/50"
              : "border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50"
          }`}
        >
          <h1
            className={`text-3xl font-bold ${
              isDarkMode
                ? "text-white"
                : "bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
            }`}
          >
            ChatHub
          </h1>
          <p
            className={`text-xs ${
              isDarkMode ? "text-slate-400" : "text-gray-500"
            } mt-1`}
          >
            Your conversations
          </p>
        </div>

        {/* Auth User Profile */}
        <div className="p-4 m-3 flex items-center gap-3 bg-gradient-to-r from-purple-400 to-pink-400 bg-opacity-20 backdrop-blur-xl border border-white border-opacity-40 rounded-3xl hover:from-purple-500 hover:to-pink-500 hover:bg-opacity-30 hover:border-opacity-60 transition-all duration-500 shadow-xl hover:shadow-2xl hover:scale-105 group cursor-pointer">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg shadow-lg group-hover:scale-110 transition-transform duration-300">
            {authName ? authName.charAt(0).toUpperCase() : "?"}
          </div>
          <div className="flex-1">
            <div className="text-sm font-semibold text-gray-900">
              {authName || "User"}
            </div>
            <div className="text-xs text-green-500 font-medium flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Online
            </div>
          </div>
        </div>

        {/* Users List */}
        <div
          className={`flex-1 overflow-y-auto p-2 max-h-96 md:max-h-none ${
            isDarkMode
              ? "bg-slate-900/50"
              : "bg-gradient-to-b from-transparent via-white to-gray-50"
          }`}
        >
          <ChatUsers isDarkMode={isDarkMode} />
        </div>
      </div>

      {/* Right Panel - Chat Area */}
      <div
        className={`w-full md:w-3/4 flex flex-col ${
          isDarkMode
            ? "bg-gradient-to-br from-slate-900 via-slate-800 to-black"
            : "bg-gradient-to-br from-gray-50 via-white to-blue-50"
        }`}
      >
        {/* Chat Header */}
        <div
          className={`${
            isDarkMode
              ? "bg-slate-800/50 border-slate-700"
              : "bg-gradient-to-r from-white to-gray-50 border-gray-200"
          } border-b p-3 md:p-4 flex items-center justify-between shadow-md`}
        >
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-10 md:w-12 h-10 md:h-12 rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center text-white font-semibold shadow-lg hover:scale-110 transition-transform duration-300">
              {chatReceiver ? chatReceiver.charAt(0).toUpperCase() : "?"}
            </div>
            <div>
              <div
                className={`text-sm md:text-base font-bold ${
                  isDarkMode ? "text-white" : "text-gray-900"
                }`}
              >
                {chatReceiver || "Select a user"}
              </div>
              <div className="text-xs text-green-500 font-medium flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                Online
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={toggleDarkMode}
              className={`p-2 rounded-full transition-all duration-300 hover:scale-110 ${
                isDarkMode
                  ? "hover:bg-slate-700 text-yellow-300"
                  : "hover:bg-gray-100 text-gray-600"
              }`}
              title={isDarkMode ? "Light mode" : "Dark mode"}
            >
              {isDarkMode ? (
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 3v1m0 16v1m9-9h-1m-16 0H1m15.364 1.636l.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>
            <button
              className={`p-2 rounded-full transition-all duration-300 hover:scale-110 ${
                isDarkMode
                  ? "hover:bg-slate-700 text-slate-400"
                  : "hover:bg-gray-100 text-gray-600"
              }`}
            >
              <svg
                className="w-5 h-5 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
            <button
              onClick={() => router.push("/profile")}
              className={`p-2 rounded-full transition-all duration-300 hover:scale-110 ${
                isDarkMode
                  ? "hover:bg-slate-700 text-slate-400"
                  : "hover:bg-gray-100 text-gray-600"
              }`}
              title="Profile"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
            </button>
            <button
              className={`p-2 rounded-full transition-all duration-300 hover:scale-110 ${
                isDarkMode
                  ? "hover:bg-slate-700 text-slate-400"
                  : "hover:bg-gray-100 text-gray-600"
              }`}
            >
              <svg
                className="w-5 h-5 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Messages Container */}
        {!chatReceiver ? (
          <div
            className={`flex-1 flex items-center justify-center ${
              isDarkMode
                ? "bg-slate-900"
                : "bg-gradient-to-b from-transparent via-blue-50 to-transparent"
            }`}
          >
            <div className="text-center">
              <div
                className={`w-32 h-32 mx-auto mb-6 rounded-full flex items-center justify-center ${
                  isDarkMode ? "bg-slate-800" : "bg-white"
                } shadow-lg`}
              >
                <svg
                  className={`w-16 h-16 ${
                    isDarkMode ? "text-slate-600" : "text-gray-300"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M17 20h5v-2a3 3 0 00-5.856-1.197M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857m0 0a5.002 5.002 0 00-9.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <h2
                className={`text-2xl md:text-3xl font-bold mb-3 ${
                  isDarkMode ? "text-white" : "text-gray-900"
                }`}
              >
                Select a User
              </h2>
              <p
                className={`text-sm md:text-base ${
                  isDarkMode ? "text-slate-400" : "text-gray-600"
                } mb-4`}
              >
                Choose someone from the list to start chatting
              </p>
              <div
                className={`inline-block px-6 py-3 rounded-full ${
                  isDarkMode ? "bg-slate-800" : "bg-white"
                } shadow-md`}
              >
                <p
                  className={`text-xs uppercase tracking-widest font-semibold ${
                    isDarkMode ? "text-slate-400" : "text-gray-500"
                  }`}
                >
                  👈 Select a user from the sidebar
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div
            ref={messagesContainerRef}
            onScroll={handleScroll}
            className={`flex-1 overflow-y-auto p-4 md:p-6 pb-40 space-y-3 md:space-y-4 ${
              isDarkMode
                ? "bg-slate-900"
                : "bg-gradient-to-b from-transparent via-blue-50 to-transparent"
            } relative`}
          >
            <div className="flex flex-col gap-3 md:gap-4">
              {chatMsgs.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${
                    msg.sender === authName ? "justify-end" : "justify-start"
                  } animate-fadeIn`}
                >
                  <div
                    className={`flex flex-col max-w-xs ${
                      msg.sender === authName ? "items-end" : "items-start"
                    }`}
                  >
                    {msg.sender !== authName && (
                      <span
                        className={`text-xs font-semibold ${
                          isDarkMode ? "text-slate-400" : "text-gray-600"
                        } mb-1 px-3 opacity-75`}
                      >
                        {msg.sender}
                      </span>
                    )}
                    <div
                      className={`px-3 md:px-4 py-2 md:py-3 rounded-3xl text-sm break-words shadow-md hover:shadow-lg transition-all duration-300 ${
                        msg.sender === authName
                          ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-br-none hover:scale-105 origin-bottom-right"
                          : isDarkMode
                          ? "bg-slate-700 text-white border-2 border-slate-600 rounded-bl-none hover:border-blue-400 hover:shadow-blue-900/20"
                          : "bg-white text-gray-900 border-2 border-gray-200 rounded-bl-none hover:border-blue-300 hover:shadow-blue-100"
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span
                      className={`text-xs mt-2 px-3 font-medium transition-opacity duration-300 ${
                        msg.sender === authName
                          ? "text-blue-400 text-right"
                          : isDarkMode
                          ? "text-slate-400"
                          : "text-gray-500"
                      }`}
                    >
                      {msg.createdAt
                        ? new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "now"}
                      {msg.sender === authName && (
                        <span className="ml-1">
                          {msg.status === "read"
                            ? "✓✓"
                            : msg.status === "delivered"
                            ? "✓✓"
                            : "✓"}
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Scroll to Top Button */}
            {showScrollTop && (
              <button
                onClick={scrollToTop}
                className="fixed bottom-40 md:bottom-48 right-4 md:right-8 p-2 md:p-3 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 animate-fadeIn border border-blue-400/50 z-40"
                title="Scroll to top"
              >
                <svg
                  className="w-5 md:w-6 h-5 md:h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
                  />
                </svg>
              </button>
            )}
          </div>
        )}

        {/* Floating Message Input Area - Only show if user is selected */}
        {chatReceiver && (
          <>
            <div
              className="fixed bottom-0 left-0 md:left-64 right-0 h-32 pointer-events-none"
              style={{
                background: isDarkMode
                  ? "linear-gradient(to top, rgba(15,23,42,1) 0%, rgba(15,23,42,0.5) 50%, rgba(15,23,42,0) 100%)"
                  : "linear-gradient(to top, rgba(255,255,255,1) 0%, rgba(255,255,255,0.5) 50%, rgba(255,255,255,0) 100%)",
              }}
            />
            <div className="fixed bottom-0 left-0 md:left-64 right-0 p-4 md:p-6 pointer-events-auto z-50">
              <form
                onSubmit={sendMsg}
                className="flex gap-2 md:gap-3 max-w-4xl mx-auto items-end"
              >
                <button
                  type="button"
                  className={`flex-shrink-0 p-2 md:p-3 rounded-full transition-all duration-300 hover:scale-110 shadow-lg hover:shadow-2xl border active:scale-95 ${
                    isDarkMode
                      ? "text-slate-400 bg-slate-800/70 hover:bg-slate-700/90 hover:text-blue-400 border-slate-600/50 hover:border-slate-500/70"
                      : "text-gray-600 bg-white/70 hover:bg-white/90 hover:text-blue-600 border-white/50"
                  }`}
                >
                  <svg
                    className="w-5 md:w-6 h-5 md:h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                </button>
                <div className="flex-1 relative group">
                  <input
                    type="text"
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    placeholder="Type something amazing..."
                    className={`w-full rounded-3xl px-4 md:px-6 py-3 md:py-4 text-sm md:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 font-medium transition-all duration-300 shadow-xl hover:shadow-2xl border ${
                      isDarkMode
                        ? "bg-slate-800/80 backdrop-blur-xl text-white placeholder-slate-500 border-slate-700/50 hover:border-slate-600/70 focus:border-blue-400 focus:bg-slate-800/95"
                        : "bg-white/80 backdrop-blur-xl text-gray-900 placeholder-gray-400 border-white/50 hover:border-white/70 focus:border-blue-400 focus:bg-white/95"
                    }`}
                  />
                  <div
                    className={`absolute right-3 md:right-4 top-1/2 -translate-y-1/2 text-xs font-semibold transition-colors ${
                      isDarkMode
                        ? "text-slate-500 group-focus-within:text-blue-400"
                        : "text-gray-400 group-focus-within:text-blue-500"
                    }`}
                  >
                    {msg.length}/500
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={!msg.trim()}
                  className="flex-shrink-0 p-2 md:p-3 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-full transition-all duration-300 hover:scale-110 active:scale-95 shadow-xl hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 border border-blue-400/50"
                >
                  <svg
                    className="w-5 md:w-6 h-5 md:h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M16.6915026,12.4744748 L3.50612381,13.2599618 C3.19218622,13.2599618 3.03521743,13.4170592 3.03521743,13.5741566 L1.15159189,20.0151496 C0.8376543,20.8006365 0.99,21.89 1.77946707,22.52 C2.41,22.99 3.50612381,23.1 4.13399899,22.9429026 L21.714504,14.0454487 C22.6563168,13.5741566 23.1272231,12.6315722 22.9702544,11.6889879 L4.13399899,1.16346272 C3.34915502,0.9 2.40734225,1.00636533 1.77946707,1.4776575 C0.994623095,2.10604706 0.837654326,3.0486314 1.15159189,3.99721575 L3.03521743,10.4382088 C3.03521743,10.5953061 3.19218622,10.7524035 3.50612381,10.7524035 L16.6915026,11.5378905 C16.6915026,11.5378905 17.1624089,11.5378905 17.1624089,12.0091827 C17.1624089,12.4744748 16.6915026,12.4744748 16.6915026,12.4744748 Z" />
                  </svg>
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Chat;
