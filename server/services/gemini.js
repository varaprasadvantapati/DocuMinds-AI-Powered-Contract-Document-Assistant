const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const getApiKey = (apiKey) => apiKey || process.env.GEMINI_API_KEY;

const generateContent = async (prompt, apiKey = null) => {
    const key = getApiKey(apiKey);
    if (!key) {
        return "This is a simulated AI response. Please add a Gemini API Key in Settings.";
    }

    try {
        const genAI = new GoogleGenerativeAI(key);
        // Using verified models from ListModels output
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (err) {
        console.error("Gemini SDK error:", err);
        throw new Error("AI services currently busy. Please try again in a moment.");
    }
};

const getEmbeddings = async (text, apiKey = null) => {
    const key = getApiKey(apiKey);
    if (!key) return null;

    try {
        const genAI = new GoogleGenerativeAI(key);
        // gemini-embedding-001 is verified working on this account
        const model = genAI.getGenerativeModel({ model: "gemini-embedding-001" });

        const result = await model.embedContent(text);
        return result.embedding.values;
    } catch (e) {
        console.error("Embedding execution error:", e.message);
        return null;
    }
};

module.exports = { generateContent, getEmbeddings, initGemini: () => { } };
