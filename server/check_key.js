require('dotenv').config();

async function checkKey() {
    const key = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

    console.log('Fetching models from:', url.replace(key, 'HIDDEN_KEY'));

    try {
        const response = await fetch(url);
        console.log('Status:', response.status);

        if (response.ok) {
            const data = await response.json();
            const geminiModels = data.models.filter(m => m.name.includes('gemini'));
            console.log('Gemini Models:', geminiModels.map(m => m.name));
        } else {
            console.log('Error Body:', await response.text());
        }
    } catch (e) {
        console.error('Fetch Error:', e);
    }
}

checkKey();
