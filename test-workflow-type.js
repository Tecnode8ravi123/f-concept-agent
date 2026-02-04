/**
 * Test script to find the correct workflow_type for your backend
 * Run: node test-workflow-type.js
 */

const API_URL = process.env.API_URL || 'https://concept-agent-api.tecnod8.me';

// Common workflow type variations to test
const workflowTypes = [
  'concept_generation',
  'concept-generation',
  'concept',
  'ConceptGeneration',
  'conceptGeneration',
  'CONCEPT_GENERATION',
  'engineering_project',
  'engineering-project',
  'project',
  'default',
  'standard',
];

async function testWorkflowType(type) {
  try {
    const response = await fetch(`${API_URL}/api/sessions/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        workflow_type: type,
        initial_state: null,
      }),
    });

    const responseText = await response.text();
    let responseData;
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = responseText;
    }

    if (response.ok) {
      console.log(`✅ SUCCESS: "${type}" works!`);
      console.log('   Response:', JSON.stringify(responseData, null, 2));
      return { success: true, type, data: responseData };
    } else {
      console.log(`❌ FAILED: "${type}" - Status ${response.status}`);
      console.log('   Error:', responseText.substring(0, 200));
      return { success: false, type, error: responseText };
    }
  } catch (error) {
    console.log(`❌ ERROR: "${type}" - ${error.message}`);
    return { success: false, type, error: error.message };
  }
}

async function runTests() {
  console.log('🔍 Testing workflow types...\n');
  console.log(`API URL: ${API_URL}\n`);
  console.log('Testing common workflow type variations:\n');

  const results = [];
  
  for (const type of workflowTypes) {
    const result = await testWorkflowType(type);
    results.push(result);
    await new Promise(resolve => setTimeout(resolve, 100)); // Small delay between requests
    console.log('');
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('SUMMARY');
  console.log('='.repeat(60));
  
  const successful = results.filter(r => r.success);
  const failed = results.filter(r => !r.success);

  if (successful.length > 0) {
    console.log(`\n✅ Working workflow types (${successful.length}):`);
    successful.forEach(r => {
      console.log(`   - "${r.type}"`);
      if (r.data?.session_id) {
        console.log(`     Session ID: ${r.data.session_id}`);
      }
    });
    
    console.log(`\n💡 Use this in your .env.local file:`);
    console.log(`   NEXT_PUBLIC_WORKFLOW_TYPE=${successful[0].type}`);
  } else {
    console.log('\n❌ None of the common workflow types worked.');
    console.log('\n📋 Next steps:');
    console.log('   1. Check your backend code for valid workflow types');
    console.log('   2. Check backend API documentation');
    console.log('   3. Look at backend error messages for hints');
    console.log('   4. Check backend console/logs for valid values');
  }

  console.log(`\n❌ Failed workflow types (${failed.length}):`);
  failed.slice(0, 5).forEach(r => {
    console.log(`   - "${r.type}"`);
  });
  if (failed.length > 5) {
    console.log(`   ... and ${failed.length - 5} more`);
  }
}

// Run tests
runTests().catch(console.error);

