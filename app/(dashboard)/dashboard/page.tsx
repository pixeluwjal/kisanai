"use client";
import React, { useState, useEffect, useRef } from 'react';
import {
    FiMenu,
    FiX,
    FiSend,
    FiDollarSign,
    FiBell,
    FiTrendingUp,
    FiPieChart,
    FiBarChart2,
    FiCalendar,
    FiMapPin,
    FiCpu,
    FiRefreshCw,
    FiSun,
    FiCloudRain,
    FiDroplet,
    FiThermometer,
    FiLogOut // Import the logout icon
} from 'react-icons/fi';
import { useClerk } from '@clerk/nextjs'; // Import the Clerk hook
import { useRouter } from 'next/navigation'; // For redirection after logout

// API key configuration (in a real app, store this securely via environment variables)
const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "your_gemini_api_key_here";
const TAVILY_API_KEY = process.env.NEXT_PUBLIC_TAVILY_API_KEY || "your_tavily_api_key_here";
const WEATHER_API_KEY = "464368a5c6459994c4f808ec91702a53"; // Your OpenWeatherMap API Key

// The language translations
const translations = {
    en: {
        logo: "Kisan-Fasal Ai",
        navDashboard: "Dashboard",
        navHistory: "History",
        navProfile: "Profile",
        navLogout: "Logout",
        cropGuidanceTitle: "Crop Selection Guidance",
        cropGuidanceSubtitle: "Get AI-powered suggestions for profitable crops based on your location and season.",
        labelLocation: "Farm Location",
        labelSeason: "Growing Season",
        labelHistorical: "Historical Market Data",
        btnSuggestions: "Get Suggestions",
        marketPricesTitle: "Market Prices",
        marketPricesSubtitle: "Real-time market data and insights.",
        thCrop: "Crop",
        thPrice: "Price",
        thChange: "24h Change",
        notificationsTitle: "Notifications",
        notificationsSubtitle: "Recent market alerts and opportunities.",
        chatHeader: "🤖 AgriBot Assistant — Your AI Farming Partner",
        welcomeMessage: `Hello, Farmer! I'm here to help you make smarter decisions.<br><br>
        You can ask me:<br>
        • "What crop should I plant next?"<br>
        • "Why are tomato prices rising?"<br>
        • "How to avoid oversupply?"<br>
        • "What's the best season for strawberries?"`,
        sendBtn: "Send",
        inputPlaceholder: "Type your question here...",
        refreshData: "Refresh Market Data",
        dataLoading: "Loading market data...",
        noDataAvailable: "No market data available.",
        noNotifications: "No new notifications.",
        weatherTitle: "Weather Forecast",
        soilTitle: "Soil Conditions",
        statsTitle: "Farm Statistics",
        statsSubtitle: "Key metrics for your farming operations"
    }
};

// Reusable Card component for UI consistency
const Card = ({ title, subtitle, children, icon, className = "" }) => (
    <div className={`bg-white rounded-2xl p-6 shadow-sm mb-6 border border-gray-100 transition-all hover:shadow-md ${className}`}>
        <div className="flex items-center gap-3 mb-4 text-emerald-700">
            {icon}
            <h2 className="text-xl font-semibold">{title}</h2>
        </div>
        {subtitle && <p className="text-gray-600 mb-4 text-sm">{subtitle}</p>}
        {children}
    </div>
);

// Chat message bubble component
const ChatMessage = ({ type, message, isTyping }) => (
    <div
        className={`p-4 rounded-2xl shadow-sm max-w-[85%] transition-transform duration-300 ease-in-out ${type === 'user' ? 'bg-emerald-600 text-white self-end rounded-br-none' : 'bg-emerald-50 text-emerald-800 self-start rounded-bl-none'
            }`}
        dangerouslySetInnerHTML={{ __html: isTyping ? '...' : message }}
    />
);

// API Service Functions
const fetchMarketDataFromTavily = async (query = "agricultural commodity prices market trends") => {
    try {
        const response = await fetch('https://api.tavily.com/search', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                api_key: TAVILY_API_KEY,
                query,
                max_results: 10,
                include_raw_content: true,
                search_depth: "advanced"
            })
        });

        if (!response.ok) {
            throw new Error(`Tavily API error: ${response.status}`);
        }

        const data = await response.json();
        return data.results || [];
    } catch (error) {
        console.error("Error fetching from Tavily:", error);
        throw error;
    }
};

const analyzeWithGemini = async (marketData, query, location = "Central Valley", season = "Spring") => {
    try {
        // Prepare the context for Gemini
        const context = marketData.length > 0
            ? `Current market trends: ${JSON.stringify(marketData.slice(0, 3))}. `
            : "";

        const prompt = query
            ? `${context}As an agricultural expert, answer this question: ${query}. Consider that the farm is in ${location} and the current season is ${season}.`
            : `${context}As an agricultural expert, analyze the current market conditions and provide insights for farmers in ${location} during ${season} season.`;

        // Call Gemini API
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 1024,
                }
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Gemini API error: ${errorData.error?.message || response.status}`);
        }

        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    } catch (error) {
        console.error("Error analyzing with Gemini:", error);
        return "I'm having trouble analyzing the market data right now. Please try again later.";
    }
};

const fetchCropSuggestions = async (location, season) => {
    try {
        const prompt = `As an agricultural expert, recommend 3-5 crops for a farm in ${location} during ${season} season. Consider profitability, market demand, and growing conditions. Format your response as a bullet list.`;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 1024,
                }
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Gemini API error: ${errorData.error?.message || response.status}`);
        }

        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    } catch (error) {
        console.error("Error fetching crop suggestions:", error);
        return "Tomatoes, Lettuce, Strawberries"; // Fallback response
    }
};

const fetchNotifications = async () => {
    try {
        // First get market data from Tavily
        const marketData = await fetchMarketDataFromTavily("agricultural market alerts opportunities");

        if (!marketData || marketData.length === 0) {
            return [{
                title: "Market Data Unavailable",
                time: new Date().toLocaleTimeString(),
                text: "Unable to fetch current market notifications. Please try again later."
            }];
        }

        // Then analyze with Gemini to create notifications
        const prompt = `Based on this market data: ${JSON.stringify(marketData.slice(0, 3))}, create 3-5 concise agricultural notifications about market alerts and opportunities. Format each as a JSON object with title, text, and time.`;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 1024,
                }
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Gemini API error: ${errorData.error?.message || response.status}`);
        }

        const data = await response.json();
        const responseText = data.candidates[0].content.parts[0].text;

        // Try to parse the JSON response, or create a fallback notification
        try {
            // Extract JSON from the response if it's wrapped in markdown code blocks
            const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/) || responseText.match(/(\[[\s\S]*\])/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[1]);
            }

            // If no JSON found, return a fallback
            return [{
                title: "Market Update",
                time: new Date().toLocaleTimeString(),
                text: responseText.substring(0, 100) + "..."
            }];
        } catch (parseError) {
            console.error("Error parsing notifications:", parseError);
            return [{
                title: "Market Insights",
                time: new Date().toLocaleTimeString(),
                text: responseText.substring(0, 100) + "..."
            }];
        }
    } catch (error) {
        console.error("Error fetching notifications:", error);
        return [{
            title: "Data Unavailable",
            time: new Date().toLocaleTimeString(),
            text: "Unable to fetch notifications at this time. Please try again later."
        }];
    }
};

// The main chat panel component with state and logic
const ChatPanel = ({ lang, marketData, suggestions, location, season }) => {
    const [messages, setMessages] = useState([
        { type: 'ai', text: translations[lang].welcomeMessage }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const t = translations[lang];
    const chatMessagesRef = useRef(null);

    useEffect(() => {
        if (chatMessagesRef.current) {
            chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
        }
    }, [messages]);

    const sendMessage = async () => {
        if (input.trim() === '') return;
        const userMessage = { type: 'user', text: input };
        setMessages(prevMessages => [...prevMessages, userMessage]);
        setInput('');
        setIsTyping(true);

        try {
            // Call Gemini API with the user's question
            const response = await analyzeWithGemini(marketData, input, location, season);
            setMessages(prevMessages => [...prevMessages, { type: 'ai', text: response }]);
        } catch (error) {
            console.error('Error:', error);
            setMessages(prevMessages => [...prevMessages, { type: 'ai', text: "I'm experiencing some technical difficulties. Please try again later." }]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleKeyPress = (event) => {
        if (event.key === 'Enter') {
            sendMessage();
        }
    };

    return (
        <div className="flex-1 bg-white flex flex-col border-l border-gray-100 shadow-sm">
            <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white p-5 text-xl font-semibold text-center flex items-center justify-center gap-3">
                <FiCpu className="w-6 h-6" /> {t.chatHeader}
            </div>
            <div ref={chatMessagesRef} className="flex-1 p-5 overflow-y-auto bg-gray-50 flex flex-col gap-4">
                {messages.map((msg, index) => (
                    <ChatMessage key={index} type={msg.type} message={msg.text} isTyping={isTyping && index === messages.length - 1 && msg.type === 'user'} />
                ))}
                {isTyping && <ChatMessage type="ai" isTyping={true} />}
            </div>
            <div className="flex p-4 bg-white border-t border-gray-100">
                <input
                    type="text"
                    className="flex-1 p-3 border border-gray-200 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder={t.inputPlaceholder}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={isTyping}
                />
                <button
                    onClick={sendMessage}
                    className="ml-3 px-6 py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isTyping}
                >
                    <FiSend className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
};

// Stat Card Component
const StatCard = ({ title, value, icon, trend, className = "" }) => (
    <div className={`bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between ${className}`}>
        <div>
            <p className="text-sm text-gray-500 mb-1">{title}</p>
            <p className="text-2xl font-bold text-emerald-700">{value}</p>
            {trend && <p className={`text-xs mt-1 ${trend.includes('+') ? 'text-green-500' : 'text-red-500'}`}>{trend}</p>}
        </div>
        <div className="p-3 bg-emerald-100 rounded-xl text-emerald-600">
            {icon}
        </div>
    </div>
);

// Weather Card Component
const WeatherCard = ({ location }) => {
    const [weatherData, setWeatherData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchWeather = async (city) => {
        setIsLoading(true);
        try {
            const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${WEATHER_API_KEY}&units=imperial`);
            const data = await response.json();
            if (data.cod === 200) {
                setWeatherData({
                    temp: data.main.temp,
                    high: data.main.temp_max,
                    low: data.main.temp_min,
                    humidity: data.main.humidity,
                    description: data.weather[0].description,
                    rain: data.rain ? data.rain['1h'] : 0, // Get rain for the last hour, default to 0
                    city: data.name
                });
            } else {
                setWeatherData(null);
            }
        } catch (error) {
            console.error("Failed to fetch weather data:", error);
            setWeatherData(null);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (location) {
            // OpenWeatherMap works best with a city name
            const city = location.split(',')[0].trim();
            fetchWeather(city);
        }
    }, [location]);

    if (isLoading) {
        return (
            <Card title={translations.en.weatherTitle} icon={<FiSun className="w-5 h-5" />}>
                <div className="text-center py-4 text-emerald-600 animate-pulse">
                    Loading weather data...
                </div>
            </Card>
        );
    }

    if (!weatherData) {
        return (
            <Card title={translations.en.weatherTitle} icon={<FiSun className="w-5 h-5" />}>
                <div className="text-center py-4 text-red-500">
                    Weather data unavailable.
                </div>
            </Card>
        );
    }
    
    // Choose icon based on weather description
    const weatherIcon = () => {
        const desc = weatherData.description.toLowerCase();
        if (desc.includes('sun') || desc.includes('clear')) return <FiSun className="w-10 h-10 text-yellow-500" />;
        if (desc.includes('cloud')) return <FiCloudRain className="w-10 h-10 text-gray-400" />;
        if (desc.includes('rain')) return <FiCloudRain className="w-10 h-10 text-blue-500" />;
        if (desc.includes('thunder')) return <FiCloudRain className="w-10 h-10 text-gray-700" />;
        if (desc.includes('snow')) return <FiCloudRain className="w-10 h-10 text-blue-300" />;
        return <FiSun className="w-10 h-10 text-yellow-500" />;
    };

    return (
        <Card title={translations.en.weatherTitle} icon={<FiSun className="w-5 h-5" />}>
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                    <div className="text-4xl font-bold text-emerald-700">{Math.round(weatherData.temp)}°F</div>
                    <div className="ml-4">
                        <div className="font-medium capitalize">{weatherData.description}</div>
                        <div className="text-sm text-gray-500">{weatherData.city}</div>
                    </div>
                </div>
                {weatherIcon()}
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2 bg-emerald-50 rounded-lg">
                    <FiThermometer className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                    <div className="text-xs text-gray-500">High</div>
                    <div className="font-medium">{Math.round(weatherData.high)}°F</div>
                </div>
                <div className="p-2 bg-emerald-50 rounded-lg">
                    <FiThermometer className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                    <div className="text-xs text-gray-500">Low</div>
                    <div className="font-medium">{Math.round(weatherData.low)}°F</div>
                </div>
                <div className="p-2 bg-emerald-50 rounded-lg">
                    <FiDroplet className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                    <div className="text-xs text-gray-500">Rain</div>
                    <div className="font-medium">{weatherData.rain ? `${weatherData.rain}mm` : '0mm'}</div>
                </div>
                <div className="p-2 bg-emerald-50 rounded-lg">
                    <FiCloudRain className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                    <div className="text-xs text-gray-500">Humidity</div>
                    <div className="font-medium">{weatherData.humidity}%</div>
                </div>
            </div>
        </Card>
    );
};

// Soil Condition Card Component
const SoilConditionCard = () => (
    <Card title={translations.en.soilTitle} icon={<FiDroplet className="w-5 h-5" />}>
        <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-emerald-50 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Moisture</span>
                    <span className="text-sm font-bold text-emerald-700">65%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '65%' }}></div>
                </div>
            </div>
            <div className="p-4 bg-emerald-50 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">pH Level</span>
                    <span className="text-sm font-bold text-emerald-700">6.8</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '68%' }}></div>
                </div>
            </div>
            <div className="p-4 bg-emerald-50 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Nitrogen</span>
                    <span className="text-sm font-bold text-emerald-700">Medium</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '60%' }}></div>
                </div>
            </div>
            <div className="p-4 bg-emerald-50 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Organic Matter</span>
                    <span className="text-sm font-bold text-emerald-700">4.2%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '42%' }}></div>
                </div>
            </div>
        </div>
    </Card>
);

// Main App component
const Page = () => {
    const [lang] = useState('en');
    const t = translations[lang];
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Dynamic States for data
    const [marketData, setMarketData] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [suggestions, setSuggestions] = useState("");
    const [isDataLoading, setIsDataLoading] = useState(false);
    const [location, setLocation] = useState("Central Valley, California");
    const [season, setSeason] = useState("Spring");
    
    // Clerk hooks for authentication
    const { signOut } = useClerk();
    const router = useRouter();

    const fetchData = async () => {
        setIsDataLoading(true);
        try {
            const [market, notificationsData] = await Promise.all([
                fetchMarketDataFromTavily(),
                fetchNotifications()
            ]);

            setMarketData(market);
            setNotifications(notificationsData);
        } catch (error) {
            console.error("Failed to fetch data:", error);
            setMarketData([]);
            setNotifications([{
                title: "Data Unavailable",
                time: new Date().toLocaleTimeString(),
                text: "Unable to fetch market data at this time. Please try again later."
            }]);
        } finally {
            setIsDataLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const getSuggestions = async () => {
        setIsDataLoading(true);
        try {
            const cropSuggestions = await fetchCropSuggestions(location, season);
            setSuggestions(cropSuggestions);
        } catch (error) {
            console.error("Failed to get suggestions:", error);
            setSuggestions("Tomatoes, Lettuce, Strawberries");
        } finally {
            setIsDataLoading(false);
        }
    };

    const refreshMarketData = () => {
        fetchData();
    };
    
    const handleLogout = async () => {
        await signOut();
        router.push('/sign-in'); // Redirect to the sign-in page after logging out
    };

    return (
        <div className="min-h-screen bg-emerald-50 text-gray-800 flex flex-col font-sans">
            {/* Navbar with mobile menu toggle */}
            <nav className="bg-gradient-to-r from-emerald-700 to-emerald-600 text-white p-5 flex justify-between items-center shadow-sm sticky top-0 z-50">
                <a href="#" className="text-xl font-bold tracking-wide flex items-center gap-2">
                    <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                        <FiCpu className="w-5 h-5" />
                    </div>
                    {t.logo}
                </a>

                {/* Mobile menu button, visible only on small screens */}
                <div className="lg:hidden">
                    <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-white focus:outline-none">
                        {isMobileMenuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
                    </button>
                </div>

                {/* Desktop menu, hidden on small screens */}
                <div className="hidden lg:flex items-center gap-6">
                    <a href="#" className="hover:text-emerald-200 transition-colors">{t.navDashboard}</a>
                    <a href="#" className="hover:text-emerald-200 transition-colors">{t.navHistory}</a>
                    <a href="/profile" className="hover:text-emerald-200 transition-colors">{t.navProfile}</a>
                    {/* Logout Button */}
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 hover:text-emerald-200 transition-colors"
                    >
                        <FiLogOut className="w-5 h-5" />
                        <span>{t.navLogout}</span>
                    </button>
                </div>
            </nav>

            {/* Mobile menu, slides down on mobile when toggled */}
            {isMobileMenuOpen && (
                <div className="lg:hidden bg-emerald-700 text-white px-5 py-4 space-y-4 shadow-lg transition-all duration-300 ease-in-out">
                    <a href="#" className="block hover:text-emerald-200 transition-colors">{t.navDashboard}</a>
                    <a href="#" className="block hover:text-emerald-200 transition-colors">{t.navHistory}</a>
                    <a href="#" className="block hover:text-emerald-200 transition-colors">{t.navProfile}</a>
                    {/* Mobile Logout Button */}
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 w-full text-left hover:text-emerald-200 transition-colors"
                    >
                        <FiLogOut className="w-5 h-5" />
                        <span>{t.navLogout}</span>
                    </button>
                </div>
            )}

            {/* The main content area: flex layout for responsiveness */}
            <div className="flex flex-1 w-full flex-col lg:flex-row min-h-[calc(100vh-80px)]">
                {/* Main dashboard content section, flexible width */}
                <div className="flex-grow bg-emerald-50 p-5 overflow-y-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
                        <StatCard
                            title="Total Acreage"
                            value="120 acres"
                            icon={<FiMapPin className="w-6 h-6" />}
                            trend="+5% from last year"
                        />
                        <StatCard
                            title="Current Yield"
                            value="92%"
                            icon={<FiTrendingUp className="w-6 h-6" />}
                            trend="+3% from forecast"
                        />
                        <StatCard
                            title="Water Usage"
                            value="425 gal"
                            icon={<FiDroplet className="w-6 h-6" />}
                            trend="-12% from last month"
                        />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
                        {/* WeatherCard now takes location as a prop */}
                        <WeatherCard location={location} /> 
                        <SoilConditionCard />
                    </div>

                    <Card
                        title={t.cropGuidanceTitle}
                        subtitle={t.cropGuidanceSubtitle}
                        icon={<FiMapPin className="w-5 h-5" />}
                    >
                        <div className="grid md:grid-cols-2 gap-4 items-center">
                            <label htmlFor="farm-location" className="font-semibold text-emerald-700">
                                {t.labelLocation}
                            </label>
                            <input
                                type="text"
                                id="farm-location"
                                className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                            />
                            <label htmlFor="season" className="font-semibold text-emerald-700">
                                {t.labelSeason}
                            </label>
                            <select
                                id="season"
                                className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                value={season}
                                onChange={(e) => setSeason(e.target.value)}
                            >
                                <option value="Spring">Spring</option>
                                <option value="Summer">Summer</option>
                                <option value="Fall">Fall</option>
                                <option value="Winter">Winter</option>
                            </select>
                        </div>
                        <label className="block font-semibold text-emerald-700 mt-6 mb-2">
                            {t.labelHistorical}
                        </label>
                        <div className="p-4 bg-emerald-50 rounded-xl text-sm">
                            <p className="mb-2 font-bold text-emerald-800">Recommended Crops:</p>
                            {isDataLoading ? (
                                <div className="flex justify-center py-3">
                                    <div className="animate-pulse text-emerald-600">Loading suggestions...</div>
                                </div>
                            ) : (
                                <div className="whitespace-pre-wrap text-emerald-700">{suggestions || "Click 'Get Suggestions' to get started!"}</div>
                            )}
                        </div>
                        <button
                            onClick={getSuggestions}
                            className="mt-4 w-full md:w-auto px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-xl font-semibold hover:from-emerald-700 hover:to-emerald-800 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={isDataLoading}
                        >
                            {t.btnSuggestions}
                        </button>
                    </Card>

                    <div className="flex justify-between items-center mb-4 mt-8">
                        <h2 className="text-xl font-semibold text-emerald-700 flex items-center gap-2">
                            <FiDollarSign className="w-5 h-5" /> {t.marketPricesTitle}
                        </h2>
                        <button
                            onClick={refreshMarketData}
                            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50"
                            disabled={isDataLoading}
                        >
                            <FiRefreshCw className={`w-4 h-4 ${isDataLoading ? 'animate-spin' : ''}`} />
                            {t.refreshData}
                        </button>
                    </div>
                    <p className="text-gray-600 mb-4 text-sm">{t.marketPricesSubtitle}</p>

                    {isDataLoading ? (
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
                            <div className="animate-pulse text-emerald-600 text-center py-4">{t.dataLoading}</div>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
                            {marketData.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-emerald-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-emerald-700 uppercase tracking-wider">
                                                    Title
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-emerald-700 uppercase tracking-wider">
                                                    Content
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-emerald-700 uppercase tracking-wider">
                                                    Source
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {marketData.slice(0, 5).map((item, index) => (
                                                <tr key={index} className="hover:bg-emerald-50 transition-colors">
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-emerald-900">
                                                        {item.title}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-emerald-700">
                                                        {item.content.substring(0, 100)}...
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-emerald-700">
                                                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">
                                                            Visit Source
                                                        </a>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-emerald-600 italic text-center py-4">{t.noDataAvailable}</p>
                            )}
                        </div>
                    )}

                    <Card
                        title={t.notificationsTitle}
                        subtitle={t.notificationsSubtitle}
                        icon={<FiBell className="w-5 h-5" />}
                    >
                        {isDataLoading ? (
                            <div className="animate-pulse text-emerald-600 text-center py-4">Loading notifications...</div>
                        ) : (
                            <ul className="space-y-3">
                                {notifications.length > 0 ? (
                                    notifications.map((item, index) => (
                                        <li key={index} className="bg-emerald-50 p-4 rounded-xl shadow-sm border border-emerald-100 transition-colors hover:bg-emerald-100">
                                            <div className="flex justify-between items-start mb-1">
                                                <span className="font-semibold text-emerald-700">{item.title}</span>
                                                <span className="text-xs text-emerald-500">{item.time}</span>
                                            </div>
                                            <p className="text-sm text-emerald-600">{item.text}</p>
                                        </li>
                                    ))
                                ) : (
                                    <li className="text-center text-emerald-600 italic py-4">{t.noNotifications}</li>
                                )}
                            </ul>
                        )}
                    </Card>
                </div>

                {/* Chat Panel section */}
                <div className="w-full lg:w-[450px] flex-shrink-0 flex flex-col border-l border-gray-100 shadow-sm">
                    <ChatPanel lang={lang} marketData={marketData} suggestions={suggestions} location={location} season={season} />
                </div>
            </div>
        </div>
    );
};

export default Page;