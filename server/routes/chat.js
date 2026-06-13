const express = require('express');
const router = express.Router();
const { generateContent } = require('../services/gemini');

// POST /api/chat
router.post('/', async (req, res) => {
    console.log(`[CHAT] Request received. Body keys: ${Object.keys(req.body)}`);
    try {
        const { message, history, documentId } = req.body;
        const apiKey = req.headers['x-gemini-api-key'];
        console.log(`[CHAT] Message: "${message?.substring(0, 30)}...", docId: ${documentId}`);

        if (!message) {
            return res.status(400).json({ message: 'Message is required' });
        }

        const { getEmbeddings } = require('../services/gemini');
        const { queryVectors } = require('../services/pinecone');

        let contextText = '';
        if (documentId) {
            try {
                const questionVector = await getEmbeddings(message, apiKey);
                if (questionVector) {
                    const matches = await queryVectors(questionVector, 3, { documentId: { $eq: documentId } });
                    contextText = matches.map(m => m.metadata.text).join('\n---\n');
                }
            } catch (queryErr) {
                console.error("Context Retrieval Error:", queryErr);
            }
        }

        let prompt = `You are DocuMinds AI, a helpful legal assistant. Answer based on the document context provided below. If the answer isn't in the context, say you don't know based on the document.\n\n`;

        if (contextText) {
            prompt += `DOCUMENT CONTEXT:\n${contextText}\n\n`;
        }

        if (history && history.length > 0) {
            const chatHistory = history.map(h => `${h.role === 'user' ? 'User' : 'AI'}: ${h.content}`).join('\n');
            prompt += `CHAT HISTORY:\n${chatHistory}\n\n`;
        }

        prompt += `USER QUESTION: ${message}`;

        try {
            const responseText = await generateContent(prompt, apiKey);
            res.json({ role: 'assistant', content: responseText });
        } catch (genError) {
            return res.json({
                role: 'assistant',
                content: "DocuMinds AI is currently experiencing high traffic. Please try again in a moment."
            });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Chat Failed' });
    }
});

module.exports = router;
