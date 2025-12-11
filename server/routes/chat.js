import express from 'express';
import { upload } from '../middleware/upload.js';
import { processQuery } from '../langchain/chains.js';
import { addUploadedFiles, getUploadedFilesInfo, clearUploadedData } from '../langchain/vectorStore.js';
import { preprocessFile } from '../utils/dataPreprocessor.js';
import { parseQuery } from '../utils/queryParser.js';
import { validateQuery } from '../langchain/config.js';

const router = express.Router();

// Store metadata about uploaded files
let uploadedFilesMetadata = [];

/**
 * POST /api/chat/query
 * Send a natural language query
 */
router.post('/query', async (req, res) => {
  try {
    const { query } = req.body;
    
    if (!query || typeof query !== 'string') {
      return res.status(400).json({
        error: 'Query is required and must be a string'
      });
    }
    
    console.log(`\n📨 Received query: "${query}"`);
    
    // Validate query relevance
    const validation = validateQuery(query);
    if (!validation.isValid) {
      return res.status(200).json({
        response: validation.suggestion,
        metadata: {
          type: 'suggestion',
          timestamp: new Date().toISOString()
        }
      });
    }
    
    // Parse query if we have uploaded data
    let parsedQuery = null;
    if (uploadedFilesMetadata.length > 0) {
      // Get combined metadata from all uploaded files
      const combinedMetadata = {
        fields: [...new Set(uploadedFilesMetadata.flatMap(f => f.fields))],
        numericFields: [...new Set(uploadedFilesMetadata.flatMap(f => f.numericFields || []))],
        dateFields: [...new Set(uploadedFilesMetadata.flatMap(f => f.dateFields || []))]
      };
      
      parsedQuery = parseQuery(query, combinedMetadata);
    }
    
    // Process query with AI
    const result = await processQuery(query, parsedQuery);
    
    res.json({
      response: result.response,
      metadata: result.metadata,
      queryInterpretation: parsedQuery?.interpretation
    });
    
  } catch (error) {
    console.error('Query processing error:', error);
    res.status(500).json({
      error: 'Failed to process query',
      message: error.message
    });
  }
});

/**
 * POST /api/chat/upload
 * Upload and process multiple files (CSV, JSON, TXT)
 */
router.post('/upload', upload.array('files', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        error: 'No files uploaded'
      });
    }
    
    console.log(`\n📤 Uploading ${req.files.length} file(s)...`);
    
    const processedFiles = [];
    const errors = [];
    
    // Process each file
    for (const file of req.files) {
      try {
        console.log(`\n📄 Processing: ${file.originalname}`);
        
        const fileContent = file.buffer.toString('utf-8');
        const processedData = await preprocessFile(fileContent, file.originalname);
        
        processedFiles.push({
          filename: file.originalname,
          content: fileContent,
          processedData,
          metadata: {
            size: file.size,
            mimetype: file.mimetype,
            uploadedAt: new Date().toISOString()
          }
        });
        
        // Store metadata for query parsing
        uploadedFilesMetadata.push({
          filename: file.originalname,
          ...processedData.metadata
        });
        
        console.log(`  ✅ Processed: ${processedData.data.length} rows`);
        
      } catch (error) {
        console.error(`  ❌ Failed to process ${file.originalname}:`, error);
        errors.push({
          filename: file.originalname,
          error: error.message
        });
      }
    }
    
    // Add to vector store if any files processed successfully
    if (processedFiles.length > 0) {
      const result = await addUploadedFiles(processedFiles);
      console.log(`\n✅ Added ${processedFiles.length} file(s) to vector store`);
      
      res.json({
        success: true,
        filesProcessed: processedFiles.length,
        files: processedFiles.map(f => ({
          filename: f.filename,
          rows: f.processedData.data.length,
          fields: f.processedData.metadata.fields,
          numericFields: f.processedData.metadata.numericFields.length,
          dateFields: f.processedData.metadata.dateFields.length
        })),
        errors: errors.length > 0 ? errors : undefined,
        vectorStoreInfo: result
      });
    } else {
      res.status(400).json({
        success: false,
        error: 'All files failed to process',
        errors
      });
    }
    
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      error: 'Failed to upload files',
      message: error.message
    });
  }
});

/**
 * GET /api/chat/files
 * Get information about uploaded files
 */
router.get('/files', (req, res) => {
  try {
    const filesInfo = getUploadedFilesInfo();
    res.json({
      success: true,
      fileCount: filesInfo.length,
      files: filesInfo
    });
  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({
      error: 'Failed to retrieve files info',
      message: error.message
    });
  }
});

/**
 * DELETE /api/chat/files
 * Clear all uploaded files
 */
router.delete('/files', (req, res) => {
  try {
    clearUploadedData();
    uploadedFilesMetadata = [];
    
    res.json({
      success: true,
      message: 'All uploaded files cleared'
    });
  } catch (error) {
    console.error('Clear files error:', error);
    res.status(500).json({
      error: 'Failed to clear files',
      message: error.message
    });
  }
});

/**
 * GET /api/chat/health
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    uploadedFiles: uploadedFilesMetadata.length,
    timestamp: new Date().toISOString()
  });
});

export default router;
