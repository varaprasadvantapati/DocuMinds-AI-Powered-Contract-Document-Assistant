// Native fetch in Node 18+

async function testChat() {
    try {
        console.log('Testing Chat Endpoint...');
        const res = await fetch('http://localhost:5002/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: 'Hello, what can you do?',
                history: []
            })
        });

        const data = await res.json();
        console.log('Status:', res.status);
        console.log('Response:', data);
    } catch (e) {
        console.error('Error:', e);
    }
}

testChat();
