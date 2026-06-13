const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');
const MongooseDocument = require('../models/Document');
const InMemoryDocument = require('../models/InMemoryDocument');
const { generateContent, getEmbeddings } = require('../services/gemini');
const { upsertVectors } = require('../services/pinecone');

// Helper to get correct model
const getDocumentModel = () => global.mongoConnected ? MongooseDocument : InMemoryDocument;


const { upload } = require('../services/upload');

// Helper to extract text
const extractText = async (filePath, mimeType) => {
    if (mimeType === 'application/pdf') {
        const dataBuffer = fs.readFileSync(filePath);
        const data = await pdf(dataBuffer);
        return data.text;
    } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        const result = await mammoth.extractRawText({ path: filePath });
        return result.value;
    } else if (mimeType === 'text/plain') {
        return fs.readFileSync(filePath, 'utf8');
    }
    return '';
};

// POST /api/documents - Upload and Extract Text
router.post('/', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const text = await extractText(req.file.path, req.file.mimetype);

        const DocumentModel = getDocumentModel();
        const doc = new DocumentModel({
            originalName: req.file.originalname,
            filename: req.file.filename,
            mimeType: req.file.mimetype,
            size: req.file.size,
            text: text
        });

        await doc.save();

        // Ideally trigger AI processing here or return ID for client to trigger
        res.status(201).json(doc);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// GET /api/documents - List all
router.get('/', async (req, res) => {
    try {
        const docs = await getDocumentModel().find();
        // Mongoose sort syntax vs Array sort handled in model but simplified here
        if (global.mongoConnected) {
            // Mongoose query was already executed in model? No, find returns query.
            // Need to refactor slightly if we want sort.
            // For compatiability, let's assume InMemory does the sort.
        }
        res.json(docs);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// POST /api/documents/:id/analyze
router.post('/:id/analyze', async (req, res) => {
    try {
        let doc = await getDocumentModel().findById(req.params.id);
        if (!doc) return res.status(404).json({ message: 'Not Found' });

        // 1. Comprehensive Analysis (Total Summary + Pros/Cons + Portfolio)
        const summaryPrompt = `
        Analyze this document (which may be a legal contract or a portfolio statement).
        Provide a structured response in plain English.
        
        If this document contains ANY mentions of stocks, assets, tickers, or financial holdings, please extract them into the portfolio section. If no holdings are found, return empty arrays/objects for portfolio, but DO NOT skip the keys.
        
        Sectors should be broad (e.g., Tech, Finance, Energy). Market Cap categories must be either "Large", "Mid", or "Small".
        
        Return a Valid JSON object with this structure:
        {
          "summary": "A comprehensive summary (under 500 chars).",
          "advantages": ["List at least 3 benefits"],
          "disadvantages": ["List at least 3 risks/liabilities"],
          "risks": [{"clause": "Name", "riskLevel": "High/Medium/Low", "explanation": "Why?", "suggestion": "How?"}],
          "portfolio": {
            "holdings": [{"asset": "Name", "weight": 0.0, "sector": "Name", "marketCap": "Large/Mid/Small"}],
            "sectorAllocation": {"SectorName": 0.0},
            "marketCapDistribution": {"Large": 0.0, "Mid": 0.0, "Small": 0.0}
          }
        }

        Document Text:
        ${doc.text.substring(0, 15000)}
        `;

        const apiKey = req.headers['x-gemini-api-key'];

        let aiResponse;
        try {
            const rawText = await generateContent(summaryPrompt, apiKey);
            // Find JSON block with regex to handle extra conversational text
            const jsonMatch = rawText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                aiResponse = JSON.parse(jsonMatch[0]);
            } else {
                aiResponse = JSON.parse(rawText);
            }

            if (!aiResponse.summary) {
                throw new Error("Invalid format");
            }
        } catch (e) {
            console.error("AI Analysis Error:", e);
            aiResponse = {
                summary: "Analysis currently unavailable due to high API demand. Basic processing complete.",
                advantages: ["Easy document organization", "Searchable content"],
                disadvantages: ["Advanced AI insights paused"],
                risks: [{ clause: "Quota Limited", riskLevel: "Medium", explanation: "AI processing limit reached.", suggestion: "Retry shortly." }],
                portfolio: {
                    holdings: [],
                    sectorAllocation: {},
                    marketCapDistribution: { "Large": 0, "Mid": 0, "Small": 0 }
                }
            };
        }

        // Use atomic update to avoid VersionError if multiple requests race
        doc = await getDocumentModel().findByIdAndUpdate(req.params.id, {
            summary: aiResponse.summary,
            risks: aiResponse.risks,
            analysis: {
                advantages: aiResponse.advantages,
                disadvantages: aiResponse.disadvantages
            },
            portfolio: aiResponse.portfolio
        }, { new: true });

        // 2. Document Chunking & Vector Storage
        try {
            console.log(`[ANALYZE] Starting chunking for doc: ${doc._id}`);
            const CHUNK_SIZE = 1000;
            const CHUNK_OVERLAP = 100;
            const chunks = [];

            for (let i = 0; i < doc.text.length; i += (CHUNK_SIZE - CHUNK_OVERLAP)) {
                chunks.push(doc.text.substring(i, i + CHUNK_SIZE));
                if (chunks.length >= 100) break; // Safety limit
            }

            console.log(`[ANALYZE] Processing ${chunks.length} chunks for doc: ${doc._id}`);

            const vectorData = [];
            for (let i = 0; i < chunks.length; i++) {
                const vector = await getEmbeddings(chunks[i], apiKey);
                if (vector) {
                    vectorData.push({
                        id: `${doc._id}_chunk_${i}`,
                        values: vector,
                        metadata: {
                            documentId: doc._id.toString(),
                            originalName: doc.originalName,
                            text: chunks[i],
                            type: 'chunk',
                            chunkIndex: i
                        }
                    });
                }
            }

            // Also store a global document summary vector
            const summaryVectorText = `
            Title: ${doc.originalName}
            Summary: ${doc.summary}
            Advantages: ${doc.analysis.advantages.join(', ')}
            Disadvantages: ${doc.analysis.disadvantages.join(', ')}
            Risks: ${doc.risks.map(r => `${r.clause}: ${r.explanation}`).join('; ')}
            `.trim();

            const summaryVector = await getEmbeddings(summaryVectorText, apiKey);
            if (summaryVector) {
                vectorData.push({
                    id: doc._id.toString(),
                    values: summaryVector,
                    metadata: {
                        documentId: doc._id.toString(),
                        originalName: doc.originalName,
                        summary: doc.summary,
                        advantages: doc.analysis.advantages,
                        disadvantages: doc.analysis.disadvantages,
                        riskCount: doc.risks.length,
                        type: 'summary'
                    }
                });
            }

            if (vectorData.length > 0) {
                await upsertVectors(vectorData);
                console.log(`Stored ${vectorData.length} vectors transitions (chunks + summary) for doc:`, doc._id);
            }
        } catch (vecErr) {
            console.error("Vector Store Error:", vecErr);
        }

        res.json(doc);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Analysis Failed' });
    }
});

// GET /api/documents/:id - Get one
router.get('/:id', async (req, res) => {
    try {
        const doc = await getDocumentModel().findById(req.params.id);
        if (!doc) return res.status(404).json({ message: 'Not Found' });
        res.json(doc);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
