# 🎨 CUSTOMIZATION GUIDE

This guide shows you exactly how to customize the Social Media Command Center for your specific needs.

## 📍 Quick Reference

| What to Change | File to Edit | Line Numbers |
|---------------|-------------|--------------|
| AI Personality & Tone | `server/langchain/config.js` | 8-42 |
| UI Colors & Theme | `client/src/config.js` | 11-21 |
| Sample Queries | `client/src/config.js` | 35-75 |
| RAG Settings | `server/.env` | 9-12 |
| App Name & Tagline | `client/src/config.js` | 4-6 |
| Supported Platforms | `server/langchain/config.js` | 6 |
| Tracked Metrics | `server/langchain/config.js` | 7-10 |
| File Upload Limits | `client/src/config.js` | 26-33 |

---

## 1. CHANGE AI PERSONALITY & BEHAVIOR

### File: `server/langchain/config.js`

**Lines 8-42: System Prompt**

This defines how the AI behaves and responds.

```javascript
// ✏️ CUSTOMIZE THIS - System Prompt
export const SYSTEM_PROMPT = `You are an expert marketing strategist...`;
```

**What to modify:**

```javascript
// Change the persona
persona: 'marketing strategist' 
// → Change to: 'data scientist', 'content creator', 'CMO advisor', etc.

// Change response structure
RESPONSE STRUCTURE (Always include these sections):
1. **🎯 Key Insight** 
// → Add more sections or change emoji indicators

// Change tone
TONE:
- Professional but conversational
// → Make it more formal, casual, technical, etc.
```

**Lines 70-75: Model Configuration**

```javascript
export const MODEL_CONFIG = {
  modelName: 'gpt-4o-mini',
  temperature: 0.7,  // ✏️ Change creativity: 0 = focused, 1 = creative
  maxTokens: 1500,   // ✏️ Change response length
  topP: 0.9         // ✏️ Change diversity
};
```

**Temperature Guide:**
- `0.0-0.3`: Very focused, consistent, factual
- `0.4-0.6`: Balanced, professional
- `0.7-0.9`: More creative, varied responses
- `1.0`: Maximum creativity

---

## 2. CHANGE UI COLORS & BRANDING

### File: `client/src/config.js`

**Lines 4-6: App Identity**

```javascript
export const APP_CONFIG = {
  name: 'Social Command Center',        // ✏️ Change app name
  tagline: 'AI-Powered Social Media Intelligence', // ✏️ Change tagline
  version: '1.0.0',
```

**Lines 11-21: Color Theme**

```javascript
colors: {
  primary: '#7c3aed',      // ✏️ Purple - main brand color
  primaryHover: '#6d28d9',
  secondary: '#ec4899',    // ✏️ Pink - accent color
  accent: '#14b8a6',       // ✏️ Teal - positive metrics
  warning: '#f97316',      // ✏️ Orange - alerts
  success: '#10b981',      // ✏️ Green - success states
  background: '#0f172a',   // ✏️ Dark blue - app background
  surface: '#1e293b',      // ✏️ Lighter surface color
  text: '#f1f5f9',         // ✏️ Main text color
  textMuted: '#94a3b8'     // ✏️ Secondary text
},
```

**Popular Color Schemes:**

```javascript
// Professional Blue
primary: '#2563eb'      // Blue
secondary: '#7c3aed'    // Purple
accent: '#06b6d4'       // Cyan

// Energetic Red
primary: '#ef4444'      // Red
secondary: '#f97316'    // Orange
accent: '#eab308'       // Yellow

// Nature Green
primary: '#10b981'      // Green
secondary: '#14b8a6'    // Teal
accent: '#3b82f6'       // Blue

// Corporate Gray
primary: '#64748b'      // Slate
secondary: '#6366f1'    // Indigo
accent: '#8b5cf6'       // Violet
```

**Lines 23-25: Performance Indicators**

```javascript
indicators: {
  up: '📈',     // ✏️ Change emoji for upward trend
  down: '📉',   // ✏️ Change emoji for downward trend
  stable: '➡️'  // ✏️ Change emoji for stable trend
},
```

---

## 3. CHANGE SAMPLE QUERIES

### File: `client/src/config.js`

**Lines 35-75: Sample Queries**

```javascript
export const SAMPLE_QUERIES = [
  {
    id: 1,
    category: 'Performance Analysis',  // ✏️ Change category name
    icon: '📊',                        // ✏️ Change category icon
    queries: [
      "What is my post from November that has the highest likes?", // ✏️ Add your queries
      "Compare Instagram vs LinkedIn performance this quarter",
      // ... add more
    ]
  },
  // ... more categories
];
```

**Example: Custom E-commerce Queries**

```javascript
export const SAMPLE_QUERIES = [
  {
    id: 1,
    category: 'Sales Analysis',
    icon: '💰',
    queries: [
      "Which products had the highest sales in November?",
      "Show me revenue trends for Q4",
      "Compare sales by region",
      "What was our best-selling product category?"
    ]
  },
  {
    id: 2,
    category: 'Customer Insights',
    icon: '👥',
    queries: [
      "Who are our top customers this month?",
      "What's the average order value?",
      "Show customer retention rate",
      "Analyze purchase patterns"
    ]
  }
];
```

---

## 4. CHANGE SUPPORTED PLATFORMS & METRICS

### File: `server/langchain/config.js`

**Lines 4-13: Domain Configuration**

```javascript
export const DOMAIN_CONFIG = {
  name: 'Social Media Command Center',  // ✏️ Change domain name
  persona: 'marketing strategist',       // ✏️ Change AI persona
  
  platforms: [  // ✏️ Add/remove platforms
    'Instagram', 
    'LinkedIn', 
    'Twitter/X', 
    'Facebook', 
    'TikTok', 
    'YouTube'
  ],
  
  metrics: [  // ✏️ Add/remove metrics
    'likes', 'comments', 'shares', 'engagement_rate',
    'impressions', 'reach', 'clicks', 'saves', 'video_views'
  ],
  
  contentTypes: [  // ✏️ Add/remove content types
    'carousel', 'reel', 'story', 'single_image', 'video',
    'link_post', 'text_post', 'poll', 'live_stream'
  ]
};
```

**Example: E-commerce Configuration**

```javascript
export const DOMAIN_CONFIG = {
  name: 'E-commerce Analytics Center',
  persona: 'data analyst and business strategist',
  
  platforms: ['Shopify', 'Amazon', 'Etsy', 'Website'],
  
  metrics: [
    'revenue', 'orders', 'conversion_rate', 'average_order_value',
    'cart_abandonment_rate', 'customer_lifetime_value', 'units_sold'
  ],
  
  contentTypes: [
    'product_listing', 'promotional_email', 'ad_campaign', 'blog_post'
  ]
};
```

---

## 5. ADJUST RAG SETTINGS

### File: `server/.env`

```bash
# ✏️ CUSTOMIZE THESE - RAG Configuration
RAG_TOP_K=5                      # Number of relevant documents to retrieve
RAG_SIMILARITY_THRESHOLD=0.7     # Minimum similarity score (0-1)
RAG_CHUNK_SIZE=1000              # Size of document chunks
RAG_CHUNK_OVERLAP=200            # Overlap between chunks
```

**Settings Guide:**

**RAG_TOP_K** (1-20)
- `3`: Fast, focused on most relevant
- `5`: Balanced (recommended)
- `10`: Comprehensive, slower

**RAG_SIMILARITY_THRESHOLD** (0.0-1.0)
- `0.5`: More results, less relevant
- `0.7`: Balanced (recommended)
- `0.9`: Fewer results, highly relevant

**RAG_CHUNK_SIZE** (500-2000)
- `500`: Smaller chunks, more granular
- `1000`: Balanced (recommended)
- `2000`: Larger context per chunk

**RAG_CHUNK_OVERLAP** (0-500)
- `0`: No overlap, faster indexing
- `200`: Balanced (recommended)
- `500`: More context preservation

---

## 6. ADD MORE DATE FORMATS

### File: `server/utils/dataPreprocessor.js`

**Lines 17-28: Date Formats**

If your data uses a different date format:

```javascript
const DATE_FORMATS = [
  'yyyy-MM-dd',
  'dd-MM-yyyy',
  'MM-dd-yyyy',
  'dd/MM/yyyy',
  'MM/dd/yyyy',
  'MMMM dd, yyyy',
  'MMM dd, yyyy',
  'yyyy/MM/dd',
  "yyyy-MM-dd'T'HH:mm:ss",
  "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'",
  // ✏️ ADD YOUR FORMAT HERE
  'dd.MM.yyyy',           // European: 15.11.2025
  'yyyy年MM月dd日',        // Japanese: 2025年11月15日
  'MM-dd-yy',             // US short: 11-15-25
];
```

---

## 7. CHANGE FILE UPLOAD LIMITS

### File: `client/src/config.js`

**Lines 26-33: Upload Settings**

```javascript
upload: {
  maxSize: 10 * 1024 * 1024,  // ✏️ 10MB - change to 50MB: 50 * 1024 * 1024
  maxFiles: 10,                // ✏️ Max files at once
  allowedTypes: ['.csv', '.json', '.txt', '.tsv'],  // ✏️ Add more types
  allowedMimeTypes: [
    'text/csv',
    'application/json',
    'text/plain',
    'text/tab-separated-values'
    // ✏️ Add more MIME types
  ]
},
```

### File: `server/index.js`

**Lines 18-20: Server-side limits**

```javascript
export const upload = multer({
  storage,
  limits: { 
    fileSize: 10 * 1024 * 1024,  // ✏️ Change to match client
    files: 10                     // ✏️ Change to match client
  },
```

---

## 8. ADD FIELD SYNONYMS

### File: `server/utils/queryParser.js`

**Lines 11-20: Field Synonyms**

Help the system understand different names for the same field:

```javascript
const FIELD_SYNONYMS = {
  'likes': ['likes', 'like', 'liked'],
  'comments': ['comments', 'comment', 'replies', 'reply', 'responses'],
  'shares': ['shares', 'share', 'shared', 'retweets', 'retweet'],
  // ✏️ ADD YOUR SYNONYMS
  'revenue': ['revenue', 'sales', 'income', 'earnings'],
  'customers': ['customers', 'users', 'clients', 'buyers'],
  'products': ['products', 'items', 'goods', 'merchandise'],
};
```

---

## 9. CHANGE LOADING MESSAGES

### File: `client/src/config.js`

**Lines 82-88: Loading Messages**

```javascript
export const LOADING_MESSAGES = [
  'Analyzing your data...',
  'Crunching the numbers...',
  'Finding insights...',
  'Generating recommendations...',
  'Almost there...',
  // ✏️ ADD YOUR MESSAGES
  'Consulting the AI oracle...',
  'Brewing your insights...',
  'Summoning data wizards...',
];
```

---

## 10. ADD CUSTOM RESPONSE SECTIONS

### File: `server/langchain/config.js`

**Lines 16-22: Response Structure**

```javascript
RESPONSE STRUCTURE (Always include these sections):

1. **🎯 Key Insight** (1-2 sentences summarizing the main finding)
2. **📊 Data Evidence** (Specific numbers, trends, and comparisons)
3. **💡 Recommendation** (Concrete action items)
4. **✍️ Content Ideas** (When relevant)
5. **📈 Benchmark Comparison** (Performance context)

// ✏️ ADD YOUR SECTIONS:
6. **⚠️ Risk Assessment** (Potential issues to watch)
7. **💰 Budget Impact** (Cost implications)
8. **📅 Timeline** (Suggested implementation schedule)
```

---

## 🔄 TESTING YOUR CHANGES

After making changes:

1. **Backend changes**: Restart server
   ```bash
   cd server
   npm start
   ```

2. **Frontend changes**: Hot reload usually works, but restart if needed
   ```bash
   cd client
   npm run dev
   ```

3. **Environment changes**: Restart both

4. **Test with sample query**: Verify your changes work

---

## 💡 COMMON CUSTOMIZATION SCENARIOS

### Scenario 1: Change to Different Industry

**Files to edit:**
1. `server/langchain/config.js` - Update DOMAIN_CONFIG
2. `client/src/config.js` - Update SAMPLE_QUERIES
3. `server/utils/queryParser.js` - Add FIELD_SYNONYMS

### Scenario 2: Rebrand the Application

**Files to edit:**
1. `client/src/config.js` - Update name, tagline, colors
2. `client/index.html` - Update title
3. `README.md` - Update documentation

### Scenario 3: Support Different Data Format

**Files to edit:**
1. `server/utils/dataPreprocessor.js` - Add DATE_FORMATS
2. `server/utils/queryParser.js` - Add FIELD_SYNONYMS
3. Test with your data format

### Scenario 4: Change AI Behavior

**Files to edit:**
1. `server/langchain/config.js` - Update SYSTEM_PROMPT
2. `server/langchain/config.js` - Adjust MODEL_CONFIG.temperature
3. Test responses with sample queries

---

## 📝 CUSTOMIZATION CHECKLIST

Before deploying your customized version:

- [ ] Updated app name and tagline
- [ ] Changed color scheme (if desired)
- [ ] Customized sample queries for your use case
- [ ] Updated supported platforms/metrics
- [ ] Adjusted AI persona and tone
- [ ] Added any necessary date formats
- [ ] Updated field synonyms
- [ ] Tested with real data
- [ ] Updated README with your changes
- [ ] Tested all sample queries
- [ ] Verified error handling works

---

## 🚨 IMPORTANT NOTES

1. **Always backup** before making changes
2. **Test changes** with sample data first
3. **Restart services** after configuration changes
4. **Check console logs** for errors
5. **Update documentation** with your changes

---

## 📞 Need Help?

If you're stuck:
1. Check the main README.md troubleshooting section
2. Review console logs for errors
3. Test with default configuration first
4. Make one change at a time

---

Happy customizing! 🎨
