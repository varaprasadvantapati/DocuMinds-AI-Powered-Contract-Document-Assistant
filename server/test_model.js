const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function listModels() {
    const key = process.env.GEMINI_API_KEY;
    console.log('Using Key:', key ? key.substring(0, 5) + '...' : 'Missing');

    if (!key) return;

    const genAI = new GoogleGenerativeAI(key);

    try {
        // Unfortunately the SDK doesn't expose listModels directly easily in all versions, 
        // but let's try a simple generation with a known model like 'gemini-1.5-flash' explicitly
        // to see the full error object.

        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        console.log("Attempting generation with gemini-pro...");
        const result = await model.generateContent("Hello");
        const response = await result.response;
        console.log("Success:", response.text());

    } catch (e) {
        console.error("Error Details:", e);
        if (e.response) {
            console.error("Response Status:", e.response.status);
            console.error("Response Body:", await e.response.text());
        }
    }
}

listModels();
