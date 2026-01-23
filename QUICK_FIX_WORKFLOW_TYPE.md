# Quick Fix: Invalid Workflow Type Error

## 🔴 Current Error
```
[WebSocket] Session creation failed: 400 "{\"detail\":\"Invalid workflow type\"}"
```

## ✅ Solution Steps

### Step 1: Find the Correct Workflow Type

**Option A: Use Test Script (Easiest)**
```bash
node test-workflow-type.js
```

This will test common workflow types and show you which one works.

**Option B: Test in Browser Console**
Open browser console (F12) and run:
```javascript
// Test different workflow types
const types = ['concept_generation', 'concept-generation', 'concept', 'engineering_project'];

for (const type of types) {
  fetch('http://localhost:8000/api/sessions/', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({workflow_type: type, initial_state: null})
  })
  .then(r => r.json())
  .then(data => console.log(`✅ "${type}" works!`, data))
  .catch(e => console.log(`❌ "${type}" failed`));
}
```

**Option C: Check Your Backend**
- Look at your backend Python/FastAPI code
- Search for `workflow_type` or `WorkflowType` enum
- Check API documentation or Swagger UI
- Check backend console/logs for valid values

### Step 2: Update .env.local

Once you know the correct workflow type, add it to `.env.local`:

```env
NEXT_PUBLIC_WORKFLOW_TYPE=YOUR_CORRECT_TYPE_HERE
```

For example, if `concept-generation` works:
```env
NEXT_PUBLIC_WORKFLOW_TYPE=concept-generation
```

### Step 3: Restart Frontend Server

```bash
# Stop server (Ctrl+C)
# Then restart
npm run dev
```

### Step 4: Test Again

Try creating a session. You should see:
```
[WebSocket] Session created successfully: {...}
```

## 🔍 Common Workflow Type Values

Try these in order:

1. `concept_generation` (default)
2. `concept-generation` (with hyphen)
3. `concept` (short version)
4. `engineering_project` 
5. `engineering-project`
6. `project`
7. `ConceptGeneration` (camelCase)

## 📝 Example .env.local

```env
# Backend endpoints
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000

# Workflow type (find correct value from backend)
NEXT_PUBLIC_WORKFLOW_TYPE=concept_generation
```

## ❓ Still Not Working?

1. **Check Backend Error Message** - It might list valid options
2. **Check Backend Code** - Look for enum/validation
3. **Check Backend Logs** - Might show valid values
4. **Ask Backend Developer** - They should know what's valid

## 🛠️ Debugging

Check what your backend expects:

```bash
# Test with curl
curl -X POST http://localhost:8000/api/sessions/ \
  -H "Content-Type: application/json" \
  -d '{"workflow_type": "test", "initial_state": null}'
```

Look at the error response - it might tell you valid values.

