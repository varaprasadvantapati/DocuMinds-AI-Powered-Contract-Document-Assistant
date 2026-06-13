const { GoogleGenAI } = require("@google/genai");
require('dotenv').config();

async function checkDim() {
    const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    try {
        const result = await client.models.embedContent({
            model: "gemini-embedding-001",
            contents: "Test"
        });
        const values = result.embedding ? result.embedding.values : result.embeddings[0].values;
        console.log("Vector Dimension:", values.length);
    } catch (e) {
        console.error(e);
    }
}
checkDim();
