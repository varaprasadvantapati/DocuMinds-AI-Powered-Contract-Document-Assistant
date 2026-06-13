const mongoose = require('mongoose');

const RiskSchema = new mongoose.Schema({
    clause: String,
    riskLevel: {
        type: String,
        default: 'Low'
    },
    explanation: String,
    suggestion: String
});

const EntitySchema = new mongoose.Schema({
    entityType: String,
    value: String,
    context: String
});

const DocumentSchema = new mongoose.Schema({
    originalName: { type: String, required: true },
    filename: { type: String, required: true }, // Saved filename on disk
    mimeType: String,
    size: Number,
    text: String, // Full extracted text
    summary: String,
    analysis: {
        advantages: [String],
        disadvantages: [String]
    },
    portfolio: {
        holdings: [{
            asset: String,
            weight: Number,
            sector: String,
            marketCap: String
        }],
        sectorAllocation: { type: Map, of: Number },
        marketCapDistribution: { type: Map, of: Number }
    },
    risks: [RiskSchema],
    entities: [EntitySchema],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Document', DocumentSchema);
