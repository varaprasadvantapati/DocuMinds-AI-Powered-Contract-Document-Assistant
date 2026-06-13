const fs = require('fs');
const path = require('path');

async function testUpload() {
    const filePath = path.join(__dirname, 'test_file.txt');
    fs.writeFileSync(filePath, 'This is a test file for upload.');

    // In Node 22, we have fetch and FormData
    // We need to use 'blob' from buffer
    const fileContent = fs.readFileSync(filePath);
    const blob = new Blob([fileContent], { type: 'text/plain' });

    const formData = new FormData();
    formData.append('file', blob, 'test_file.txt');

    try {
        console.log('Attempting upload to http://localhost:5002/api/documents...');
        const res = await fetch('http://localhost:5002/api/documents', {
            method: 'POST',
            body: formData
        });

        console.log('Status:', res.status);
        if (res.ok) {
            const data = await res.json();
            console.log('Success:', data);
        } else {
            console.log('Status Text:', res.statusText);
            const text = await res.text();
            console.log('Response:', text);
        }
    } catch (e) {
        console.error('Error:', e);
    }
}

testUpload();
