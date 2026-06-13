// Using built-in fetch (Node 18+)

async function testPortfolio() {
    const sampleText = `
    Investment Portfolio Statement
    Date: 2026-02-13
    
    Assets:
    1. AAPL (Apple Inc) - Technology - Weight: 40% - Market Cap: Large
    2. MSFT (Microsoft) - Technology - Weight: 30% - Market Cap: Large
    3. JPM (JPMorgan) - Finance - Weight: 20% - Market Cap: Large
    4. ROKU (Roku Inc) - Communication - Weight: 10% - Market Cap: Mid
    
    Total: 100%
    `;











    

    console.log("Testing with sample portfolio text...");

    try {
        const formData = new FormData();
        const blob = new Blob([sampleText], { type: 'text/plain' });
        formData.append('file', blob, 'portfolio_test.txt');

        const response = await fetch('http://localhost:5002/api/documents', {
            method: 'POST',
            body: formData
        });

        const doc = await response.json();
        console.log("Uploaded Doc ID:", doc._id);

        if (!doc._id) {
            console.error("Upload failed:", doc.message || "No ID returned");
            return;
        }

        console.log("Triggering analysis...");
        const analyzeRes = await fetch(`http://localhost:5002/api/documents/${doc._id}/analyze`, {
            method: 'POST'
        });

        const result = await analyzeRes.json();
        console.log("Analysis Portfolio Result:", JSON.stringify(result.portfolio, null, 2));

    } catch (e) {
        console.error("Test failed:", e.message);
    }
}

testPortfolio();
