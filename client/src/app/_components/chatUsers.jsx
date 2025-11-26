import React, { useEffect, useState } from "react";
import { useUsersStore } from "../zustand/useUsersStore";
import { useAuthStore } from "../zustand/useAuthStore";
import { useChatReceiverStore } from "../zustand/useChatReceiverStore";
import { useChatMsgsStore } from "../zustand/useChatMsgsStore";
import axios from "axios";

const ChatUsers = ({ isDarkMode = false }) => {
  const { users } = useUsersStore();
  const { authName } = useAuthStore();
  const { chatReceiver, updateChatReceiver } = useChatReceiverStore();
  const { updateChatMsgs } = useChatMsgsStore();
  const [searchQuery, setSearchQuery] = useState("");

  const setChatReceiver = (user) => {
    updateChatReceiver(user.username);
  };

  useEffect(() => {
    const getMsgs = async () => {
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_CHAT_BACKEND_URL}/msgs`,
          {
            params: {
              sender: authName,
              receiver: chatReceiver,
            },
          },
          {
            withCredentials: true,
          }
        );
        console.log("Msgs fetched for ", chatReceiver, ": ", res.data);
        if (res.data?.length !== 0) {
          updateChatMsgs(res.data);
        } else {
          updateChatMsgs([]);
        }
      } catch (error) {
        console.error("Error fetching messages:", error.message);
      }
    };
    if (chatReceiver) {
      getMsgs();
    }
  }, [chatReceiver]);

  return (
    <div className="space-y-2 p-3">
      {/* Search Bar */}
      <div className="mb-4 px-2">
        <div className="relative">
          <input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full px-4 py-2.5 rounded-2xl text-sm font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              isDarkMode
                ? "bg-slate-700/50 border border-slate-600/50 text-white placeholder-slate-400 focus:bg-slate-700/70 focus:border-blue-500"
                : "bg-white/60 border border-gray-200 text-gray-900 placeholder-gray-500 focus:bg-white focus:border-blue-500"
            }`}
          />
          <svg
            className={`absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 ${
              isDarkMode ? "text-slate-400" : "text-gray-400"
            }`}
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
        </div>
      </div>

      {/* Users List */}
      {users
        .filter((user) => user.username !== authName)
        .filter((user) =>
          user.username.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .map((user, index) => (
          <div
            key={index}
            onClick={() => setChatReceiver(user)}
            className={`rounded-2xl mx-2 px-4 py-3 cursor-pointer transition-all duration-300 backdrop-blur-xl border ${
              chatReceiver === user.username
                ? "bg-gradient-to-r from-blue-500 to-cyan-500 bg-opacity-80 text-white font-semibold shadow-2xl hover:shadow-2xl hover:scale-105 border-white border-opacity-50"
                : isDarkMode
                ? "bg-slate-700 bg-opacity-40 text-slate-100 hover:bg-opacity-60 hover:border-opacity-60 shadow-md hover:shadow-lg border-slate-600 border-opacity-30 hover:scale-102"
                : "bg-white bg-opacity-15 text-gray-800 hover:bg-opacity-25 hover:border-opacity-40 shadow-md hover:shadow-lg border-white border-opacity-25 hover:scale-102"
            } group`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm shadow-lg transition-all duration-300 flex-shrink-0 ${
                  chatReceiver === user.username
                    ? "bg-white bg-opacity-25 text-black scale-110"
                    : "bg-gradient-to-br from-blue-400 to-purple-500 text-white group-hover:scale-110"
                }`}
              >
                {user.username ? user.username.charAt(0).toUpperCase() : "?"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">
                  {user.username}
                </p>
                <p
                  className={`text-xs truncate ${
                    chatReceiver === user.username
                      ? "text-blue-100"
                      : isDarkMode
                      ? "text-slate-400 group-hover:text-slate-300"
                      : "text-gray-600 group-hover:text-gray-700"
                  }`}
                >
                  {user.status || "Online"}
                </p>
              </div>
              <div
                className={`w-2.5 h-2.5 rounded-full flex-shrink-0 shadow-md transition-all duration-300 ${
                  chatReceiver === user.username
                    ? "bg-white scale-125"
                    : "bg-green-500"
                }`}
              ></div>
            </div>
          </div>
        ))}

      {/* No Results Message */}
      {users
        .filter((user) => user.username !== authName)
        .filter((user) =>
          user.username.toLowerCase().includes(searchQuery.toLowerCase())
        ).length === 0 && (
        <div
          className={`text-center py-8 px-4 ${
            isDarkMode ? "text-slate-400" : "text-gray-500"
          }`}
        >
          <svg
            className="w-12 h-12 mx-auto mb-3 opacity-50"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-sm font-medium">No users found</p>
          <p className="text-xs opacity-75 mt-1">Try a different search</p>
        </div>
      )}
    </div>
  );
};

export default ChatUsers;
