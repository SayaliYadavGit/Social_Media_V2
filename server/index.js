import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import chatRouter from './routes/chat.js';
import { initializeVectorStore } from './langchain/vectorStore.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Routes
app.use('/api/chat', chatRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'Social Media Command Center API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/health',
      chat: '/api/chat',
      query: 'POST /api/chat/query',
      upload: 'POST /api/chat/upload',
      files: 'GET /api/chat/files'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('💥 Error:', err);
  
  // Multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      error: 'File too large',
      message: 'Maximum file size is 10MB per file'
    });
  }
  if (err.code === 'LIMIT_FILE_COUNT') {
    return res.status(400).json({
      error: 'Too many files',
      message: 'Maximum 10 files can be uploaded at once'
    });
  }
  
  // Generic error response
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.path
  });
});

// Initialize and start server
async function startServer() {
  try {
    console.log('\n🚀 Social Media Command Center - Backend');
    console.log('═══════════════════════════════════════');
    
    // Check environment variables
    if (!process.env.OPENAI_API_KEY) {
      console.error('❌ OPENAI_API_KEY not found in environment variables');
      console.log('💡 Create a .env file with: OPENAI_API_KEY=sk-...');
      process.exit(1);
    }
    
    console.log('✓ Environment variables loaded');
    
    // Initialize vector store
    console.log('\n📚 Initializing AI system...');
    await initializeVectorStore();
    console.log('✓ Vector store ready');
    
    // Start server
    app.listen(PORT, () => {
      console.log('\n✅ Server running successfully!');
      console.log(`📍 API: http://localhost:${PORT}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Frontend: ${process.env.CLIENT_URL || 'http://localhost:3000'}`);
      console.log('\n💡 Ready to accept queries!');
      console.log('═══════════════════════════════════════\n');
    });
    
  } catch (error) {
    console.error('\n❌ Failed to start server:', error);
    console.error(error.stack);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n👋 Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n👋 Shutting down gracefully...');
  process.exit(0);
});

// Start the server
startServer();
