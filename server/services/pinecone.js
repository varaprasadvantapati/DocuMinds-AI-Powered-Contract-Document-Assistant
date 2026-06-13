// pinecone.js
const { Pinecone } = require('@pinecone-database/pinecone');

let pinecone;
let index;

const initPinecone = async () => {
    if (!process.env.PINECONE_API_KEY) {
        console.warn("PINECONE_API_KEY is missing. Vector search disabled.");
        return;
    }

    try {
        pinecone = new Pinecone({
            apiKey: process.env.PINECONE_API_KEY,
        });

        const indexName = process.env.PINECONE_INDEX || 'documinds';

        // 🔍 Verify index exists with a timeout
        console.log("Connecting to Pinecone...");

        // Use Promise.race to implement timeout for Pinecone check
        const timeoutValue = 20000; // Increased to 20s
        const timeout = new Promise((_, reject) =>
            setTimeout(() => reject(new Error(`Pinecone connection timeout after ${timeoutValue / 1000}s`)), timeoutValue)
        );

        console.log(`🔍 Listing indexes with ${timeoutValue / 1000}s timeout...`);
        const indexes = await Promise.race([
            pinecone.listIndexes(),
            timeout
        ]);

        console.log(
            "Available Pinecone indexes:",
            indexes.indexes.map(i => i.name)
        );

        index = pinecone.index(indexName);
        console.log(`✅ Pinecone index '${indexName}' initialized`);
    } catch (err) {
        console.error("❌ Pinecone Init Error:", err.message);
        console.warn("Vector search will be disabled for this session.");
        pinecone = null;
        index = null;
    }
};

const upsertVectors = async (vectors) => {
    if (!index) {
        console.warn("Pinecone index not initialized");
        return;
    }

    try {
        // Pinecone SDK expects an array of vectors directly
        const response = await index.upsert(vectors);

        console.log("✅ Pinecone upsert success");
    } catch (err) {
        if (err.message?.includes('Vector dimension')) {
            console.error(
                "❌ Dimension mismatch: Gemini (gemini-embedding-001) produces 3072-dim vectors. " +
                "Please ensure your Pinecone index is created with dimension=3072."
            );
        } else {
            console.error("❌ Pinecone Upsert Error:", err);
        }
    }
};

const queryVectors = async (vector, topK = 5, filter = null) => {
    if (!index) return [];

    try {
        const queryOptions = {
            vector,
            topK,
            includeMetadata: true
        };

        if (filter) {
            queryOptions.filter = filter;
        }

        const response = await index.query(queryOptions);

        return response.matches;
    } catch (err) {
        console.error("❌ Pinecone Query Error:", err);
        return [];
    }
};

module.exports = {
    initPinecone,
    upsertVectors,
    queryVectors
};
