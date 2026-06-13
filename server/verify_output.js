// Native fetch in Node 22
const fs = require('fs');
const path = require('path');
const { Blob } = require('buffer');
const FormData = require('form-data');

async function testAnalysis() {
    try {
        const filePath = path.join(__dirname, 'test_file.txt');
        // Ensure file exists
        if (!fs.existsSync(filePath)) {
            fs.writeFileSync(filePath, 'This is a test file for upload. It contains some legal jargon about liability and termination. The party shall be liable for damages up to the amount paid. Termination requires 30 days notice. This agreement is binding upon the parties and their successors. Governing law shall be the State of California.');
        }

        const fileContent = fs.readFileSync(filePath);
        const form = new FormData();
        form.append('file', fileContent, 'test_file.txt');

        console.log('Uploading file...');
        const uploadRes = await fetch('http://localhost:5000/api/documents', {
            method: 'POST',
            body: form
        });

        const uploadData = await uploadRes.json();
        const docId = uploadData._id;
        console.log('Uploaded ID:', docId);

        console.log('Triggering analysis...');
        const analyzeRes = await fetch(`http://localhost:5000/api/documents/${docId}/analyze`, {
            method: 'POST'
        });

        const analyzeData = await analyzeRes.json();
        const summary = analyzeData.summary || '';
        const advantages = analyzeData.analysis?.advantages || [];
        const disadvantages = analyzeData.analysis?.disadvantages || [];

        console.log('Summary Length:', summary.length);
        console.log('Summary Content:', summary);
        console.log('Advantages Count:', advantages.length);
        console.log('Disadvantages Count:', disadvantages.length);
        console.log('Advantages:', advantages);
        console.log('Disadvantages:', disadvantages);

        if (summary.length > 500) {
            console.error('FAIL: Summary exceeds 500 characters.');
        } else {
            console.log('PASS: Summary within limit.');
        }

        if (advantages.length === 0 || disadvantages.length === 0) {
            console.error('FAIL: Advances or Disadvantages missing.');
        } else {
            console.log('PASS: Advantages/Disadvantages present.');
        }


    } catch (e) {
        console.error('Error:', e);
    }
}

testAnalysis();
