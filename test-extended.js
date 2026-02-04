const https = require('https');
const http = require('http');

const API_BASE = process.env.API_URL || 'http://localhost:7999';
const isHttps = API_BASE.startsWith('https');
const url = new URL(API_BASE);
const API_HOST = url.hostname;
const API_PORT = url.port || (isHttps ? 443 : 80);
const API_PATH = '/api/sessions/';

const candidates = [
    "concept_generation", "concept-generation", "concept", "Concept", "CONCEPT",
    "concept_agent", "concept-agent", "ConceptAgent",
    "data_agent", "data-agent",
    "engineering_agent", "engineering-agent",
    "engineering_project", "engineering-project",
    "project_generation",
    "workflow", "default", "standard", "base", "test", "demo",
    "v1", "main"
];

function testType(type) {
    return new Promise((resolve) => {
        const data = JSON.stringify({
            workflow_type: type,
            initial_state: null
        });

        const options = {
            hostname: API_HOST,
            path: API_PATH,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length
            }
        };

        const req = https.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                if (res.statusCode === 200) {
                    console.log(`✅ SUCCESS: '${type}'`);
                    resolve(true);
                } else {
                    console.log(`❌ FAILED: '${type}' (${res.statusCode}) - ${body.substring(0, 50)}`);
                    resolve(false);
                }
            });
        });

        req.on('error', (e) => {
            console.log(`❌ ERROR: '${type}' - ${e.message}`);
            resolve(false);
        });

        req.write(data);
        req.end();
    });
}

async function run() {
    console.log("Testing workflow types...");
    for (const type of candidates) {
        if (await testType(type)) break;
        await new Promise(r => setTimeout(r, 200));
    }
}

run();
