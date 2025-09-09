import React from "react";
import userimage from '../assets/WhatsApp Image 2025-09-04 at 19.44.41_cd778ef3.jpg';

function Sidebar({ isCollapsed, setIsCollapsed }) {
    return (
        <div
            className={`fixed left-0 top-0 h-screen bg-[#0d0d0d] text-white flex flex-col justify-between transition-all duration-300 
                ${isCollapsed ? "w-16" : "w-64"}`}
        >
            {/* Top Section */}
            <div>
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
                    {!isCollapsed && (
                        <h2 className="text-lg font-bold text-green-400">
                            ChatBot Pro
                        </h2>
                    )}
                    <button
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        className="text-gray-400 hover:text-green-400"
                    >
                        {isCollapsed ? "➡️" : "⬅️"}
                    </button>
                </div>

                <div className="p-4">
                    <button className="w-full px-3 py-2 bg-teal-600 rounded-md hover:bg-teal-700 text-sm">
                        {isCollapsed ? "+" : "➕ New Chat"}
                    </button>
                </div>
            </div>

            {/* Bottom Profile */}
            <div className="p-4 border-t border-gray-800 flex items-center space-x-2">
                <img
                    src={userimage}
                    alt="profile"
                    className="w-8 h-8 rounded-full"
                />
                {!isCollapsed && (
                    <span className="text-sm text-gray-300">Soumyajeet Saha</span>
                )}
            </div>
        </div>
    );
}

export default Sidebar;
