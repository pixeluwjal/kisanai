// services/api.js
// API key configuration (in a real app, store this securely via environment variables)
const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "your_gemini_api_key_here";
const TAVILY_API_KEY = process.env.NEXT_PUBLIC_TAVILY_API_KEY || "your_tavily_api_key_here";

/**
 * Fetches agricultural market data from the Tavily search API.
 * @param {string} query - The search query for market trends.
 * @returns {Promise<Array>} - A promise that resolves to an array of market data results.
 */
export const fetchMarketDataFromTavily = async (query = "agricultural commodity prices market trends") => {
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
        return [];
    }
};

/**
 * Analyzes market data and user query with the Gemini API to provide a response.
 * @param {Array} marketData - The market data to provide as context.
 * @param {string} query - The user's question.
 * @param {string} location - The user's farm location.
 * @param {string} season - The current growing season.
 * @returns {Promise<string>} - A promise that resolves to the AI's text response.
 */
export const analyzeWithGemini = async (marketData, query, location = "Central Valley", season = "Spring") => {
    try {
        const context = marketData.length > 0
            ? `Current market trends: ${JSON.stringify(marketData.slice(0, 3))}. `
            : "";
            
        const prompt = query
            ? `${context}As an agricultural expert, answer this question: ${query}. Consider that the farm is in ${location} and the current season is ${season}.`
            : `${context}As an agricultural expert, analyze the current market conditions and provide insights for farmers in ${location} during ${season} season.`;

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

/**
 * Fetches crop suggestions from the Gemini API based on location and season.
 * @param {string} location - The farm's location.
 * @param {string} season - The growing season.
 * @returns {Promise<string>} - A promise that resolves to a bulleted list of crop suggestions.
 */
export const fetchCropSuggestions = async (location, season) => {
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
        return "Tomatoes, Lettuce, Strawberries";
    }
};

/**
 * Fetches and processes market alerts from the Gemini API.
 * @returns {Promise<Array>} - A promise that resolves to an array of notification objects.
 */
export const fetchNotifications = async () => {
    try {
        const marketData = await fetchMarketDataFromTavily("agricultural market alerts opportunities");
        
        if (!marketData || marketData.length === 0) {
            return [{
                title: "Market Data Unavailable",
                time: new Date().toLocaleTimeString(),
                text: "Unable to fetch current market notifications. Please try again later."
            }];
        }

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
        
        try {
            const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/) || responseText.match(/(\[[\s\S]*\])/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[1]);
            }
            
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