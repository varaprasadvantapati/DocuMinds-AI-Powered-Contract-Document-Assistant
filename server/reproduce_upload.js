const fs = require('fs');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');

async function testUpload() {
    try {
        const filePath = path.join(__dirname, 'test_file.txt');
        fs.writeFileSync(filePath, 'This is a test file for upload.');

        const form = new FormData();
        form.append('file', fs.createReadStream(filePath));

        console.log('Attempting upload to http://localhost:5002/api/documents...');
        const response = await axios.post('http://localhost:5002/api/documents', form, {
            headers: {
                ...form.getHeaders()
            }
        });

        console.log('Upload successful:', response.status, response.data);
    } catch (error) {
        console.error('Upload failed:', error.message);
        if (error.response) {
            console.error('Response data:', error.response.data);
        }
    }
}

testUpload();
