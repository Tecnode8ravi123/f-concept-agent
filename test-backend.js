const https = require('https');

const API_HOST = 'concept-agent-api.tecnod8.me';
const API_PATH = '/api/sessions/';

function testCreateSession(payload, name) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify(payload);

        const options = {
            hostname: API_HOST,
            port: 443,
            path: API_PATH,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length
            }
        };

        console.log(`\n--- Testing: ${name} ---`);
        console.log(`Payload: ${data}`);

        const req = https.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                console.log(`Status: ${res.statusCode}`);
                console.log(`Response: ${body}`);
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    resolve(true);
                } else {
                    resolve(false);
                }
            });
        });

        req.on('error', (error) => {
            console.error(`Error: ${error.message}`);
            resolve(false);
        });

        req.write(data);
        req.end();
    });
}

async function runTests() {
    // Test 1: Original Attempt
    await testCreateSession({
        workflow_type: "concept_agent",
        initial_state: { user_input: "test concept" }
    }, "Full Payload");

    // Test 2: Null Initial State
    await testCreateSession({
        workflow_type: "concept_agent",
        initial_state: null
    }, "Null initial_state");

    // Test 3: Empty Object Initial State
    await testCreateSession({
        workflow_type: "concept_agent",
        initial_state: {}
    }, "Empty Object initial_state");

    // Test 4: No Initial State
    const noInitialState = {
        workflow_type: "concept_agent"
    };
    await testCreateSession(noInitialState, "No initial_state");
}

runTests();
