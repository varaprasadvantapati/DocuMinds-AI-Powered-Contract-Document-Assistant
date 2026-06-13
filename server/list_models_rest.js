const https = require('https');
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error("No API Key found in .env");
    process.exit(1);
}

const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

https.get(url, (res) => {
    let data = '';

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        try {
            const json = JSON.parse(data);
            if (json.models) {
                console.log("Filtered Models:");
                json.models.filter(m =>
                    (m.name.toLowerCase().includes('flash') || m.name.toLowerCase().includes('pro')) &&
                    m.supportedGenerationMethods.includes('generateContent')
                ).forEach(m => {
                    console.log(`- ${m.name}`);
                });
            } else {
                console.log("Unexpected response:", json);
            }
        } catch (e) {
            console.error("Parse Error:", e);
            console.log("Raw Data:", data);
        }
    });

}).on("error", (err) => {
    console.error("Request Error:", err);
});
