# 🧪 TESTING CHECKLIST

Use this checklist to ensure everything works before your demo or deployment.

## ✅ PRE-FLIGHT CHECKS

- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] OpenAI API key obtained
- [ ] Both folders have node_modules (`npm install` completed)
- [ ] `.env` file created in server folder with API key
- [ ] No port conflicts (5000 and 3000 available)

---

## 🔧 SETUP VERIFICATION

### Backend Health Check

```bash
cd server
npm start
```

**Expected output:**
```
🚀 Social Media Command Center - Backend
═══════════════════════════════════════
✓ Environment variables loaded
📚 Initializing AI system...
✓ Vector store ready
✅ Server running successfully!
📍 API: http://localhost:5000
```

**Test endpoint:**
```bash
curl http://localhost:5000/health
```

**Expected response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-12-11T...",
  "uptime": 5.234
}
```

- [ ] Backend starts without errors
- [ ] Health endpoint responds
- [ ] No OPENAI_API_KEY errors

### Frontend Health Check

```bash
cd client
npm run dev
```

**Expected output:**
```
  VITE v5.0.8  ready in 432 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

- [ ] Frontend starts without errors
- [ ] Page loads at http://localhost:3000
- [ ] No console errors in browser

---

## 📤 FILE UPLOAD TESTS

### Test 1: CSV Upload

**File**: `test_data.csv`
```csv
post_id,posted_date,likes,engagement_rate
POST_001,November 15 2025,7161,8.5
POST_002,November 18 2025,6842,7.9
```

**Steps:**
1. Click "Upload Files"
2. Select the CSV file
3. Wait for confirmation

**Expected result:**
- [x] File uploads successfully
- [x] Shows "✅ Uploaded 1 file(s): test_data.csv (2 rows)"
- [x] File badge shows "1 file(s)"
- [x] No errors in console

**Validation:**
- [ ] Numbers converted: "7161" → 7161
- [ ] Dates converted: "November 15 2025" → "2025-11-15"
- [ ] Added computed fields: likes_num, posted_date_iso

### Test 2: JSON Upload

**File**: `test_data.json`
```json
[
  {
    "campaign_id": "CAMP_001",
    "start_date": "2025-11-01",
    "budget": 50000,
    "platforms": ["Instagram", "LinkedIn"]
  }
]
```

**Expected result:**
- [ ] JSON parses correctly
- [ ] Shows confirmation message
- [ ] No parsing errors

### Test 3: Multiple Files

**Steps:**
1. Select multiple files at once (CSV + JSON)
2. Upload

**Expected result:**
- [ ] All files process
- [ ] Shows count: "2 file(s)"
- [ ] Each file listed in confirmation

### Test 4: Invalid File

**Steps:**
1. Try uploading .xlsx or .pdf file

**Expected result:**
- [ ] Shows error message
- [ ] Lists allowed formats
- [ ] Doesn't crash app

### Test 5: Large File

**Steps:**
1. Try uploading 15MB file

**Expected result:**
- [ ] Shows file size error
- [ ] States max size (10MB)
- [ ] Handles gracefully

---

## 🔍 QUERY TESTS

### Test Group A: Date-Based Queries

#### Query 1: Month Filter
**Input:** `"What is my post from November that has the highest likes?"`

**Expected:**
- [ ] Query interpretation shows: "Posts from November 2025 • Sort highest first • Return top 1"
- [ ] Returns POST_0038 (or the actual highest)
- [ ] Shows specific number: "7,161 likes"
- [ ] Includes data evidence section

#### Query 2: Simple Month
**Input:** `"Show me all November posts"`

**Expected:**
- [ ] Filters by month = 11
- [ ] Returns all matching posts
- [ ] Shows count

#### Query 3: Quarter
**Input:** `"Show Q4 performance"`

**Expected:**
- [ ] Filters months 10, 11, 12
- [ ] Returns Q4 data

- [ ] All date queries work
- [ ] Month detection works
- [ ] Year detection works (if specified)

### Test Group B: Numeric Filters

#### Query 4: Greater Than
**Input:** `"Show me posts with more than 5000 likes"`

**Expected:**
- [ ] Interpretation shows: "likes > 5000"
- [ ] Only returns posts with likes_num > 5000
- [ ] Uses numeric field, not string

#### Query 5: Less Than
**Input:** `"Posts with fewer than 3000 likes"`

**Expected:**
- [ ] Filters likes_num < 3000
- [ ] Returns correct results

#### Query 6: Between
**Input:** `"Show posts with likes between 5000 and 7000"`

**Expected:**
- [ ] Filters 5000 <= likes_num <= 7000
- [ ] Returns appropriate posts

- [ ] All numeric filters work
- [ ] Uses _num fields correctly
- [ ] Handles K/M notation (if tested)

### Test Group C: Sorting & Limits

#### Query 7: Top N
**Input:** `"What were my top 5 posts in November?"`

**Expected:**
- [ ] Sorts descending
- [ ] Returns exactly 5 results
- [ ] Uses highest likes or engagement

#### Query 8: Highest
**Input:** `"Which post had the highest engagement?"`

**Expected:**
- [ ] Returns single post
- [ ] Shows engagement metric
- [ ] Includes specific number

#### Query 9: Lowest
**Input:** `"Which post had the lowest likes?"`

**Expected:**
- [ ] Sorts ascending
- [ ] Returns lowest performing post

- [ ] Sorting works correctly
- [ ] Limits apply properly
- [ ] Uses correct sort order

### Test Group D: Combined Queries

#### Query 10: Multi-Filter
**Input:** `"November posts with likes > 5000"`

**Expected:**
- [ ] Applies date filter
- [ ] Applies numeric filter
- [ ] Returns posts matching both conditions

#### Query 11: Complex
**Input:** `"Top 3 Instagram posts from November with engagement > 7%"`

**Expected:**
- [ ] Multiple filters work together
- [ ] Correct number of results
- [ ] Properly sorted

- [ ] Combined filters work
- [ ] No filter conflicts
- [ ] Results make sense

### Test Group E: Content Generation

#### Query 12: Content Ideas
**Input:** `"Draft 5 post ideas based on my best content"`

**Expected:**
- [ ] AI generates post concepts
- [ ] Includes content ideas section (✍️)
- [ ] Based on actual data

#### Query 13: Strategy
**Input:** `"What content strategy should I use?"`

**Expected:**
- [ ] AI provides recommendations
- [ ] References data patterns
- [ ] Actionable advice

- [ ] AI generates creative content
- [ ] Stays grounded in data
- [ ] Provides actionable ideas

---

## 🎯 RESPONSE QUALITY TESTS

For each query, verify the response includes:

### Required Sections
- [ ] 🎯 Key Insight (clear main takeaway)
- [ ] 📊 Data Evidence (specific numbers)
- [ ] 💡 Recommendation (actionable steps)
- [ ] Performance indicators where relevant (📈/📉/➡️)

### Data Accuracy
- [ ] References actual data from uploaded files
- [ ] Numbers match data
- [ ] No hallucinated metrics
- [ ] Dates are correct

### Clarity
- [ ] Easy to understand
- [ ] No jargon without explanation
- [ ] Natural language (not overly formal)
- [ ] Addresses user's question directly

---

## ⚠️ ERROR HANDLING TESTS

### Test 1: No Files Uploaded
**Query:** `"Show my data"`

**Expected:**
- [ ] Helpful message explaining no data
- [ ] Prompts user to upload files
- [ ] Doesn't crash

### Test 2: Query Before Upload
**Query:** (any query before uploading files)

**Expected:**
- [ ] Graceful message
- [ ] Still processes query with static data (if any)

### Test 3: Invalid Date
**Input file with:** `"posted_date": "invalid-date"`

**Expected:**
- [ ] Logs warning
- [ ] Continues processing
- [ ] Date field is null for that row

### Test 4: Missing API Key
**Remove OPENAI_API_KEY from .env**

**Expected:**
- [ ] Server shows clear error on startup
- [ ] Suggests adding API key
- [ ] Doesn't start server

### Test 5: Backend Offline
**Stop backend, try query from frontend**

**Expected:**
- [ ] Shows connection error
- [ ] User-friendly message
- [ ] Doesn't crash frontend

---

## 📊 PERFORMANCE TESTS

### Speed Benchmarks
- [ ] Frontend loads in < 2 seconds
- [ ] File upload (1MB) completes in < 3 seconds
- [ ] Query response in < 8 seconds total
- [ ] UI remains responsive during processing

### Concurrent Queries
- [ ] Can send new query while one is processing
- [ ] Messages display in correct order
- [ ] No race conditions

---

## 🎨 UI/UX TESTS

### Visual Tests
- [ ] Colors match config (purple/pink/teal)
- [ ] Text is readable on all backgrounds
- [ ] Loading animations work smoothly
- [ ] Buttons have hover states
- [ ] Icons display correctly

### Interaction Tests
- [ ] Sample queries are clickable
- [ ] Enter key sends message
- [ ] File upload opens file picker
- [ ] Clear files asks for confirmation
- [ ] Messages auto-scroll to bottom

### Responsive Design
- [ ] Works on desktop (1920x1080)
- [ ] Works on laptop (1366x768)
- [ ] Works on tablet (768x1024)
- [ ] Sidebar hides on mobile if needed

---

## 🔐 SECURITY TESTS

- [ ] .env file not committed to git
- [ ] API key not visible in frontend
- [ ] Files validated before upload
- [ ] File size limits enforced
- [ ] CORS properly configured

---

## 📝 DOCUMENTATION TESTS

- [ ] README.md has correct setup instructions
- [ ] All file paths in docs are correct
- [ ] Sample queries work as documented
- [ ] Troubleshooting section is accurate
- [ ] Customization guide is clear

---

## 🚀 PRE-DEMO CHECKLIST

One hour before your demo:

- [ ] Run full test suite
- [ ] Prepare 3 sample data files
- [ ] Test all sample queries
- [ ] Clear browser cache
- [ ] Restart both servers
- [ ] Open app in fresh browser tab
- [ ] Have backup plan if internet fails
- [ ] Screen recording software ready (optional)
- [ ] Prepare talking points
- [ ] Practice explaining architecture

---

## 📋 DEMO SCRIPT

### 1. Introduction (30 seconds)
- "This is an AI-powered social media intelligence platform"
- "It lets marketing managers query their data using natural language"
- "Built with React, Node.js, and OpenAI GPT-4o-mini"

### 2. Upload Demo (1 minute)
- Show file upload
- Explain preprocessing: "Automatically converts dates and numbers"
- Show confirmation message

### 3. Query Demo (2-3 minutes)
- Try simple query: "Show my November posts"
- Try complex query: "Top 5 posts with highest engagement"
- Show AI response structure
- Highlight specific data points

### 4. Architecture Explanation (1 minute)
- Show diagram
- Explain RAG: "Retrieves relevant data then generates insights"
- Mention key technologies

### 5. Customization (1 minute)
- Show config files
- "Easy to customize for different industries"
- "Change colors, prompts, sample queries"

### 6. Q&A
- Be ready to explain technical choices
- Have backup queries ready

---

## ✅ SIGN-OFF

Before considering testing complete:

- [ ] All critical paths tested
- [ ] At least 10 different queries tested
- [ ] Multiple file formats tested
- [ ] Error handling verified
- [ ] Performance is acceptable
- [ ] UI looks professional
- [ ] Documentation is accurate
- [ ] Ready for demo

**Tested by:** _________________  
**Date:** _________________  
**Result:** ☐ Pass  ☐ Fail  ☐ Pass with notes

**Notes:**
_________________________________________________
_________________________________________________
_________________________________________________

---

Good luck with your testing and demo! 🎉
