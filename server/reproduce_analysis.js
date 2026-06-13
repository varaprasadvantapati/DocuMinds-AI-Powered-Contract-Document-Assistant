const fs = require('fs');
const path = require('path');

async function testAnalysis() {
    try {
        // First upload a file to get an ID
        const filePath = path.join(__dirname, 'test_file.txt');
        fs.writeFileSync(filePath, 'This is a test file for upload. It contains some legal jargon about liability and termination. The party shall be liable for damages up to the amount paid. Termination requires 30 days notice. This agreement is binding upon the parties and their successors. Governing law shall be the State of California.');

        const fileContent = fs.readFileSync(filePath);
        const blob = new Blob([fileContent], { type: 'text/plain' });

        const formData = new FormData();
        formData.append('file', blob, 'test_file.txt');

        console.log('Uploading file...');
        const uploadRes = await fetch(`http://localhost:5002/api/documents`, {
            method: 'POST',
            body: formData
        });

        const uploadData = await uploadRes.json();
        const docId = uploadData._id;
        console.log('Uploaded ID:', docId);

        // Now trigger analysis
        console.log('Triggering analysis...');
        const analyzeRes = await fetch(`http://localhost:5002/api/documents/${docId}/analyze`, {
            method: 'POST'
        });

        const analyzeData = await analyzeRes.json();
        console.log('Analysis Result:', JSON.stringify(analyzeData, null, 2));

        if (analyzeData.summary) {
            console.log('Summary Length:', analyzeData.summary.length);
        }

    } catch (e) {
        console.error('Error:', e);
    }
}

testAnalysis();
