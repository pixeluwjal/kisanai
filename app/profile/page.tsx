"use client";
import React, { useState } from 'react';
import { FiLogOut, FiUser, FiList, FiInfo } from 'react-icons/fi'; 
import { FaSeedling } from 'react-icons/fa'; // Used for the app title icon
import Link from 'next/link'; // For better navigation in Next.js

const ProfilePage = () => {
    const [activeTab, setActiveTab] = useState('profile');

    const openTab = (tabName) => {
        setActiveTab(tabName);
    };

    const logoutUser = () => {
        alert('You have been logged out.');
        // In real app: redirect to login or clear session
        // For a Next.js app, this would be a client-side route change
        window.location.href = '/';
    };

    return (
        <div className="font-sans min-h-screen bg-green-50 text-gray-800">
            {/* Navbar */}
            <nav className="bg-green-700 text-white p-4 flex justify-between items-center shadow-md sticky top-0 z-50">
                <Link href="/dashboard" className="text-xl font-bold text-white no-underline flex items-center gap-2">
                    <FaSeedling className="w-8 h-8 text-white" /> {/* Replaced image with icon */}
                    Kisan-Fasal AI
                </Link>
                <div className="flex items-center space-x-4">
                    <Link href="/dashboard" className="text-white no-underline text-lg hover:text-green-200 transition-colors">← Back to Dashboard</Link>
                </div>
            </nav>

            {/* Tabs */}
            <div className="flex bg-white mx-auto mt-8 mb-4 max-w-4xl rounded-t-xl overflow-hidden shadow-md">
                {[
                    { id: 'profile', label: 'Profile', icon: <FiUser className="inline-block mr-2" /> },
                    { id: 'about', label: 'About', icon: <FiInfo className="inline-block mr-2" /> },
                    { id: 'logout', label: 'Logout', icon: <FiLogOut className="inline-block mr-2" /> },
                ].map((tab) => (
                    <div
                        key={tab.id}
                        className={`flex-1 py-4 text-center bg-green-50 cursor-pointer font-medium text-green-700 border-b-4 border-transparent transition-all hover:bg-green-100 ${
                            activeTab === tab.id ? 'bg-white border-green-600 text-green-900 font-semibold' : ''
                        }`}
                        onClick={() => openTab(tab.id)}
                    >
                        {tab.icon} {tab.label}
                    </div>
                ))}
            </div>

            {/* Tab Content Container */}
            <div className="bg-white max-w-4xl mx-auto p-8 rounded-b-xl shadow-lg">
                {/* Tab Content: Profile */}
                {activeTab === 'profile' && (
                    <div id="profile" className="block">
                        <h2 className="text-2xl font-semibold text-green-700 mb-4 flex items-center">
                            <FiUser className="mr-3" /> Your Profile
                        </h2>
                        <div className="bg-gray-50 p-6 rounded-lg mb-6 border-l-4 border-green-600">
                            <label htmlFor="full-name" className="block mt-4 mb-2 font-medium text-green-700">Full Name</label>
                            <input
                                type="text"
                                id="full-name"
                                defaultValue="Ramesh Patel"
                                readOnly
                                className="w-full max-w-md p-2 border border-gray-300 rounded-md mb-4"
                            />

                            <label htmlFor="email" className="block mt-4 mb-2 font-medium text-green-700">Email Address</label>
                            <input
                                type="email"
                                id="email"
                                defaultValue="ramesh.patel@example.com"
                                readOnly
                                className="w-full max-w-md p-2 border border-gray-300 rounded-md mb-4"
                            />

                            <label htmlFor="phone" className="block mt-4 mb-2 font-medium text-green-700">Phone Number</label>
                            <input
                                type="tel"
                                id="phone"
                                defaultValue="+91 98765 43210"
                                className="w-full max-w-md p-2 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-green-500"
                            />

                            <label htmlFor="village" className="block mt-4 mb-2 font-medium text-green-700">Village / Town</label>
                            <input
                                type="text"
                                id="village"
                                defaultValue="Anand, Gujarat"
                                className="w-full max-w-md p-2 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-green-500"
                            />

                            <label htmlFor="farm-size" className="block mt-4 mb-2 font-medium text-green-700">Farm Size (acres)</label>
                            <input
                                type="number"
                                id="farm-size"
                                defaultValue="5.5"
                                className="w-full max-w-md p-2 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-green-500"
                            />

                            <button className="py-2 px-4 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors">
                                💾 Save Changes
                            </button>
                        </div>
                    </div>
                )}

                {/* Tab Content: History */}
                {activeTab === 'history' && (
                    <div id="history" className="block">
                        <h2 className="text-2xl font-semibold text-green-700 mb-4 flex items-center">
                            <FiHistory className="mr-3" /> Your Activity History
                        </h2>
                        <p className="mb-4">Below are your recent forecasts and actions on the platform.</p>
                        <div className="bg-gray-50 p-6 rounded-lg mb-6 border-l-4 border-green-600">
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse mt-4">
                                    <thead>
                                        <tr>
                                            <th className="p-4 text-left bg-green-50 text-green-700">Date</th>
                                            <th className="p-4 text-left bg-green-50 text-green-700">Action</th>
                                            <th className="p-4 text-left bg-green-50 text-green-700">Crop</th>
                                            <th className="p-4 text-left bg-green-50 text-green-700">Location</th>
                                            <th className="p-4 text-left bg-green-50 text-green-700">Result</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr className="border-b border-gray-200">
                                            <td className="p-4">2025-04-01</td>
                                            <td className="p-4">Demand Forecast</td>
                                            <td className="p-4">Tomatoes</td>
                                            <td className="p-4">Anand, Gujarat</td>
                                            <td className="p-4">High Demand Predicted ✅</td>
                                        </tr>
                                        <tr className="border-b border-gray-200">
                                            <td className="p-4">2025-03-28</td>
                                            <td className="p-4">Crop Suggestion</td>
                                            <td className="p-4">Strawberries</td>
                                            <td className="p-4">Anand, Gujarat</td>
                                            <td className="p-4">Recommended 🍓</td>
                                        </tr>
                                        <tr className="border-b border-gray-200">
                                            <td className="p-4">2025-03-20</td>
                                            <td className="p-4">Market Alert</td>
                                            <td className="p-4">Lettuce</td>
                                            <td className="p-4">Anand, Gujarat</td>
                                            <td className="p-4">Price Drop Alert 📉</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* Tab Content: About */}
                {activeTab === 'about' && (
                    <div id="about" className="block">
                        <h2 className="text-2xl font-semibold text-green-700 mb-4 flex items-center">
                            <FiInfo className="mr-3" /> About Kisan-Fasal AI
                        </h2>
                        <div className="bg-gray-50 p-6 rounded-lg mb-6 border-l-4 border-green-600">
                            <p className="mb-4">
                                Kisan-Fasal AI is an intelligent platform designed to empower farmers with data-driven insights. Our goal is to help you make smarter decisions about what to grow, when to harvest, and where to sell your crops for maximum profit.
                            </p>
                            <p className="mb-4">
                                We use advanced AI models to analyze market trends, weather patterns, and soil data to provide personalized recommendations.
                            </p>
                            <p className="mb-4">
                                This app was created with love to support the agricultural community.
                            </p>
                        </div>
                    </div>
                )}

                {/* Tab Content: Logout */}
                {activeTab === 'logout' && (
                    <div id="logout" className="block text-center">
                        <h2 className="text-2xl font-semibold text-green-700 mb-6 flex items-center justify-center">
                            <FiLogOut className="mr-3" /> Log Out
                        </h2>
                        <p className="text-lg mb-6">Are you sure you want to log out of your account?</p>
                        <button
                            onClick={logoutUser}
                            className="py-3 px-6 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors flex items-center justify-center mx-auto space-x-2"
                        >
                            <FiLogOut className="w-5 h-5" />
                            <span>Log Out</span>
                        </button>
                    </div>
                )}
            </div>

            {/* Footer */}
            <footer className="text-center p-8 bg-green-900 text-white mt-12 text-sm">
                &copy; {new Date().getFullYear()} Kisan-Fasal AI. All Rights Reserved.
            </footer>
        </div>
    );
};

export default ProfilePage;