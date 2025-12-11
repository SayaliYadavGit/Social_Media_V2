# 🚀 Social Media Command Center

> AI-powered social media intelligence platform that provides instant insights, campaign analysis, and content recommendations using natural language queries.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Node](https://img.shields.io/badge/node-18%2B-brightgreen)

## ✨ Features

- 📤 **Multi-Format File Upload** - CSV, JSON, TXT support with automatic type detection
- 🤖 **Natural Language Queries** - Ask questions in plain English
- 📊 **Smart Data Processing** - Automatic number/date conversion and field detection
- 🧠 **RAG-Powered AI** - Uses GPT-4o-mini with LangChain for accurate insights
- 📈 **Performance Indicators** - Visual trend markers (📈/📉/➡️)
- 🎯 **Structured Responses** - Key insights, data evidence, recommendations, content ideas
- ⚡ **Real-Time Analysis** - Responses in under 8 seconds
- 🎨 **Modern UI** - Beautiful, responsive design with Tailwind CSS

## 🏗️ Architecture

```
┌─────────────┐
│   Browser   │
│  (React 18) │
└──────┬──────┘
       │ HTTP/REST
       ▼
┌─────────────┐
│   Express   │
│   Backend   │
└──────┬──────┘
       │
       ├──> LangChain ──> OpenAI GPT-4o-mini
       │
       ├──> Vector Store (HNSWLib)
       │      │
       │      └──> OpenAI Embeddings
       │
       └──> Data Preprocessor
              │
              └──> Query Parser
```

## 📋 Prerequisites

- **Node.js** 18.0.0 or higher
- **npm** 9.0.0 or higher
- **OpenAI API Key** ([Get one here](https://platform.openai.com/api-keys))

## 🚀 Quick Start

### 1. Clone and Install

```bash
# Clone the repository (or download the zip)
git clone <repository-url>
cd social-command-center

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure Environment

```bash
# In the server folder
cd server
cp .env.example .env

# Edit .env and add your OpenAI API key
# Required:
OPENAI_API_KEY=sk-your-actual-api-key-here

# Optional (defaults shown):
PORT=5000
CLIENT_URL=http://localhost:3000
RAG_TOP_K=5
RAG_SIMILARITY_THRESHOLD=0.7
RAG_CHUNK_SIZE=1000
RAG_CHUNK_OVERLAP=200
```

### 3. Start the Application

**Option A: Two Terminals**

```bash
# Terminal 1 - Backend
cd server
npm start

# Terminal 2 - Frontend  
cd client
npm run dev
```

**Option B: One Command (if you add this script)**

```bash
# From project root, if you create a package.json with:
# "scripts": { "dev": "concurrently \"cd server && npm start\" \"cd client && npm run dev\"" }
npm run dev
```

### 4. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

You should see the Social Command Center interface!

## 📖 Usage Guide

### Step 1: Upload Your Data

1. Click the **"Upload Files"** button in the top right
2. Select your data files (CSV, JSON, or TXT)
3. Wait for processing confirmation
4. Files are automatically preprocessed:
   - Numbers converted: `"7,161"` → `7161`
   - Dates standardized: `"November 15 2025"` → `"2025-11-15"`
   - Computed fields added: `likes_num`, `posted_date_iso`, etc.

### Step 2: Ask Questions

Try these sample queries:

**Performance Analysis:**
```
What is my post from November that has the highest likes?
Show me all posts with more than 5000 likes
Compare Instagram vs LinkedIn performance
```

**Trend Diagnosis:**
```
Why did engagement drop last week?
Which content type performs best?
What are my top 5 posts in November?
```

**Content Strategy:**
```
Draft 5 post ideas based on my best content
What posting times work best?
Suggest content themes for next month
```

**Executive Reporting:**
```
Generate weekly performance summary
What are our top 3 wins this month?
Create a monthly report with key metrics
```

### Step 3: Analyze Responses

Every response includes:

1. **🎯 Key Insight** - The main takeaway
2. **📊 Data Evidence** - Specific metrics and numbers
3. **💡 Recommendation** - Actionable next steps
4. **✍️ Content Ideas** - Post concepts (when relevant)
5. **📈 Benchmark Comparison** - Performance context

## 📁 Project Structure

```
social-command-center/
├── client/                     # React Frontend (Port 3000)
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js      # API communication
│   │   ├── config.js          # ✏️ Customizable settings
│   │   ├── App.jsx            # Main component
│   │   ├── main.jsx           # React entry point
│   │   └── index.css          # Styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── .env.example
│
├── server/                     # Node.js Backend (Port 5000)
│   ├── routes/
│   │   └── chat.js            # API endpoints
│   ├── langchain/
│   │   ├── chains.js          # ✏️ LLM processing
│   │   ├── vectorStore.js     # RAG implementation
│   │   └── config.js          # ✏️ AI configuration
│   ├── utils/
│   │   ├── dataPreprocessor.js # File parsing & type conversion
│   │   └── queryParser.js      # NLP query parsing
│   ├── data/                   # Sample data (optional)
│   │   ├── sample_posts.csv
│   │   ├── campaign_info.json
│   │   └── content_guidelines.txt
│   ├── index.js               # Server entry point
│   ├── package.json
│   └── .env.example
│
├── README.md                   # This file
├── CUSTOMIZATION_GUIDE.md      # How to customize
├── TESTING_CHECKLIST.md        # Testing instructions
└── .gitignore
```

## 🎨 Customization

### Change AI Behavior

Edit `server/langchain/config.js`:

```javascript
// Line 8-30: Modify the SYSTEM_PROMPT
export const SYSTEM_PROMPT = `You are an expert marketing strategist...`;

// Line 70-75: Adjust AI creativity
export const MODEL_CONFIG = {
  modelName: 'gpt-4o-mini',
  temperature: 0.7,  // 0 = focused, 1 = creative
  maxTokens: 1500,
  topP: 0.9
};
```

### Change UI Colors

Edit `client/src/config.js`:

```javascript
// Line 11-21: Modify color scheme
colors: {
  primary: '#7c3aed',      // Purple
  secondary: '#ec4899',    // Pink
  accent: '#14b8a6',       // Teal
  // ... more colors
}
```

### Change Sample Queries

Edit `client/src/config.js`:

```javascript
// Line 35-75: Update SAMPLE_QUERIES array
export const SAMPLE_QUERIES = [
  {
    category: 'Your Category',
    icon: '🔥',
    queries: ['Your query here', ...]
  }
];
```

### Adjust RAG Settings

Edit `server/.env`:

```bash
RAG_TOP_K=5                    # Number of documents to retrieve
RAG_SIMILARITY_THRESHOLD=0.7   # Minimum relevance (0-1)
RAG_CHUNK_SIZE=1000           # Document chunk size
RAG_CHUNK_OVERLAP=200         # Overlap between chunks
```

See `CUSTOMIZATION_GUIDE.md` for detailed instructions.

## 🧪 Testing

### Automated Testing

```bash
# Run backend tests
cd server
npm test

# Run frontend tests
cd client
npm test
```

### Manual Testing

Use the provided `TESTING_CHECKLIST.md`:

- [ ] CSV upload works
- [ ] JSON upload works
- [ ] TXT upload works
- [ ] Month queries work ("November posts")
- [ ] Numeric filters work ("likes > 5000")
- [ ] Sorting works ("highest likes")
- [ ] Top N queries work ("top 5")
- [ ] Error messages are clear

### Sample Data

Test files are included in `server/data/`:
- `sample_posts.csv` - Social media posts with metrics
- `campaign_info.json` - Campaign metadata
- `content_guidelines.txt` - Brand guidelines

## 🐛 Troubleshooting

### Issue: "Port already in use"

```bash
# Find and kill the process
lsof -ti:5000 | xargs kill -9

# Or change the port
# In server/.env: PORT=5001
```

### Issue: "OPENAI_API_KEY not set"

✅ **Solution:**
1. Verify `.env` file exists in `server/` folder
2. Check format: `OPENAI_API_KEY=sk-...` (no spaces around `=`)
3. Restart the server after adding the key

### Issue: "Cannot connect to backend"

✅ **Solution:**
1. Verify backend is running (`npm start` in server folder)
2. Check backend console for errors
3. Ensure port 5000 is accessible
4. Check CORS settings in `server/index.js`

### Issue: "File upload fails"

✅ **Solution:**
1. Check file size < 10MB per file
2. Verify file extension is `.csv`, `.json`, or `.txt`
3. Check browser console for error details
4. Ensure backend is running

### Issue: "Query returns no results"

✅ **Solution:**
1. Verify files uploaded successfully (check "X file(s)" badge)
2. Try a simpler query first: "show all data"
3. Check that query matches actual field names
4. Review query interpretation message

### Issue: "Dates not parsing correctly"

✅ **Solution:**
1. Check your date format
2. Add your format to `DATE_FORMATS` array in `server/utils/dataPreprocessor.js` (line 17-28)
3. Restart server

## 📊 Performance

- **Frontend Load**: < 2 seconds
- **File Upload**: < 5 seconds (10MB file)
- **Query Processing**: < 3 seconds (parsing + RAG)
- **AI Response**: < 8 seconds (total end-to-end)
- **Concurrent Users**: Supports multiple simultaneous queries

## 🔐 Security

- ✅ API keys stored in `.env` (never committed)
- ✅ File size limits (10MB per file, 50MB total)
- ✅ File type validation (.csv, .json, .txt only)
- ✅ CORS configured for localhost only
- ✅ Input sanitization
- ✅ No file persistence (memory only)

**For Production:**
- Add authentication (JWT tokens)
- Implement rate limiting
- Add request logging
- Use HTTPS
- Add database for persistence
- Implement user management

## 📚 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 | UI framework |
| Build Tool | Vite | Fast development & building |
| Styling | Tailwind CSS | Utility-first CSS |
| Icons | Lucide React | Beautiful icons |
| Backend | Node.js + Express | API server |
| AI Framework | LangChain | LLM orchestration |
| LLM | OpenAI GPT-4o-mini | Natural language processing |
| Embeddings | text-embedding-3-small | Vector representations |
| Vector Store | HNSWLib | In-memory RAG database |
| Data Parsing | PapaParse | CSV parsing |
| Date Handling | date-fns | Date manipulation |

## 📖 Learning Resources

### Understanding RAG (Retrieval Augmented Generation)
1. Documents are split into chunks
2. Chunks are converted to embeddings (vectors)
3. User query is converted to embedding
4. Similar chunks are retrieved based on vector similarity
5. Retrieved chunks provide context to LLM
6. LLM generates answer using context + query

### Understanding the Data Pipeline
1. **Upload**: Files received as multipart/form-data
2. **Parse**: CSV/JSON/TXT parsed into objects
3. **Preprocess**: Types detected and converted
   - `"7,161"` → `7161` (stored as `likes_num`)
   - `"November 15 2025"` → `"2025-11-15"` (stored as `posted_date_iso`)
4. **Index**: Data added to vector store
5. **Query**: Natural language parsed to structured query
6. **Execute**: Structured query filters data
7. **Retrieve**: RAG finds relevant context
8. **Generate**: LLM creates response with context + data

## 🎓 Educational Value

This project demonstrates:
- ✅ Full-stack development (React + Node.js)
- ✅ RESTful API design
- ✅ AI/ML integration (OpenAI API)
- ✅ RAG implementation
- ✅ Natural language processing
- ✅ Data preprocessing and type conversion
- ✅ File upload handling
- ✅ Error handling and validation
- ✅ Responsive UI design
- ✅ State management in React
- ✅ Asynchronous JavaScript

## 🚀 Deployment

### Frontend (Vercel)

```bash
cd client
npm run build
# Deploy dist/ folder to Vercel
```

### Backend (Railway/Render)

1. Connect your Git repository
2. Set environment variables (OPENAI_API_KEY)
3. Deploy from `server/` folder

## 📝 License

MIT License - Free for educational and commercial use

## 🙋 Support

For issues, questions, or contributions:

1. Check this README's troubleshooting section
2. Review `CUSTOMIZATION_GUIDE.md`
3. Check console logs (browser + server)
4. Verify environment setup
5. Test with sample data first

## 🎉 Acknowledgments

Built with:
- [OpenAI](https://openai.com) - GPT-4o-mini API
- [LangChain](https://langchain.com) - LLM framework
- [React](https://react.dev) - Frontend framework
- [Vite](https://vitejs.dev) - Build tool
- [Tailwind CSS](https://tailwindcss.com) - Styling
- [Express](https://expressjs.com) - Backend framework

---

Built with ❤️ for educational purposes | Version 1.0.0 | December 2025
