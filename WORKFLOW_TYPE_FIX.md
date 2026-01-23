# Fix: Invalid Workflow Type Error

## Problem
Backend is rejecting the session creation with error:
```
"Invalid workflow type"
```

## Solution

The workflow type is now configurable via environment variable.

### Step 1: Check Your Backend Documentation
Find out what workflow types your backend accepts. Common options:
- `concept_generation` (default)
- `concept-generation` (with hyphen)
- `concept` (shorter version)
- Or something else your backend expects

### Step 2: Set the Correct Workflow Type

Add this to your `.env.local` file:

```env
# Use the workflow type that your backend expects
NEXT_PUBLIC_WORKFLOW_TYPE=concept_generation
```

Replace `concept_generation` with whatever your backend actually accepts.

### Step 3: Test Common Alternatives

If you're not sure, try these common values:

**Option 1: With hyphen**
```env
NEXT_PUBLIC_WORKFLOW_TYPE=concept-generation
```

**Option 2: Shorter version**
```env
NEXT_PUBLIC_WORKFLOW_TYPE=concept
```

**Option 3: CamelCase**
```env
NEXT_PUBLIC_WORKFLOW_TYPE=ConceptGeneration
```

### Step 4: Restart Your Frontend Server

After updating `.env.local`, restart your Next.js server:

```bash
# Stop server (Ctrl+C)
# Then start again
npm run dev
```

### Step 5: Test

Try creating a session again. Check the console for:
```
[WebSocket] Session created successfully: {...}
```

If it still fails, check the error message to see what the backend expects.

---

## How to Find the Correct Workflow Type

### Method 1: Check Backend Code
Look at your backend code (Python/FastAPI/etc.) for:
- Enum definitions
- Validation schemas
- API documentation

### Method 2: Test with curl
```bash
curl -X POST http://localhost:8000/api/sessions/ \
  -H "Content-Type: application/json" \
  -d '{"workflow_type": "YOUR_TYPE_HERE", "initial_state": null}'
```

Try different workflow_type values until one works.

### Method 3: Check Backend Logs
Your backend might log valid workflow types in the error message or documentation.

### Method 4: Check Backend Swagger/OpenAPI Docs
If your backend has API documentation (Swagger UI, ReDoc, etc.), check there for valid values.

---

## Alternative: Check Backend Response

The error message might tell you what's valid. Look for:
- List of valid types in the error response
- Backend validation error details
- Backend console logs

---

## Quick Test Script

Run this in browser console to test different workflow types:

```javascript
// Test different workflow types
const types = [
  "concept_generation",
  "concept-generation", 
  "concept",
  "ConceptGeneration",
  "conceptGeneration"
];

for (const type of types) {
  fetch('http://localhost:8000/api/sessions/', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({workflow_type: type, initial_state: null})
  })
  .then(r => r.json())
  .then(data => console.log(`✅ ${type} works!`, data))
  .catch(e => console.log(`❌ ${type} failed:`, e));
}
```

This will test all common variations and show which one works.

---

## Still Not Working?

If none of the common values work:

1. **Check backend source code** - Look for the workflow type enum/schema
2. **Check backend error message** - It might list valid options
3. **Ask backend developer** - They should know what values are valid
4. **Check backend API documentation** - Swagger/OpenAPI docs should list valid types

