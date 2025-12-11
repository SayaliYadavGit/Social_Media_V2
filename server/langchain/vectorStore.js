import { MemoryVectorStore } from 'langchain/vectorstores/memory';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import { Document } from 'langchain/document';
import { initializeEmbeddings, RAG_CONFIG } from './config.js';
import fs from 'fs/promises';
import path from 'path';

let vectorStore = null;
let uploadedDataStore = new Map(); // Store uploaded file data

/**
 * Load documents from data folder
 */
async function loadStaticDocuments() {
  const documents = [];
  const dataDir = path.join(process.cwd(), 'data');
  
  try {
    const files = await fs.readdir(dataDir);
    console.log(`📁 Found ${files.length} files in data folder`);
    
    for (const file of files) {
      try {
        const filePath = path.join(dataDir, file);
        const content = await fs.readFile(filePath, 'utf-8');
        const ext = path.extname(file).toLowerCase();
        
        let docContent = '';
        let metadata = { source: file, type: 'static' };
        
        if (ext === '.json') {
          const parsed = JSON.parse(content);
          docContent = JSON.stringify(parsed, null, 2);
          metadata.format = 'json';
        } else if (ext === '.csv') {
          docContent = content;
          metadata.format = 'csv';
        } else if (ext === '.txt') {
          docContent = content;
          metadata.format = 'txt';
        }
        
        if (docContent) {
          documents.push(new Document({
            pageContent: docContent,
            metadata
          }));
          console.log(`  ✓ Loaded: ${file}`);
        }
      } catch (err) {
        console.warn(`  ⚠️  Skipped ${file}: ${err.message}`);
      }
    }
  } catch (err) {
    console.log(`⚠️  No data folder found or empty`);
  }
  
  return documents;
}

/**
 * Initialize vector store
 */
export async function initializeVectorStore() {
  console.log('🔧 Initializing vector store...');
  
  try {
    const embeddings = initializeEmbeddings();
    const documents = await loadStaticDocuments();
    
    if (documents.length === 0) {
      console.log('⚠️  No static documents found, vector store will be empty');
      console.log('💡 You can upload files through the API to add data');
      
      // Create empty vector store
      vectorStore = await MemoryVectorStore.fromDocuments(
        [new Document({ pageContent: 'Placeholder document', metadata: { type: 'placeholder' } })],
        embeddings
      );
      return;
    }
    
    // Split documents into chunks
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: RAG_CONFIG.chunkSize,
      chunkOverlap: RAG_CONFIG.chunkOverlap
    });
    
    const splitDocs = await splitter.splitDocuments(documents);
    console.log(`📄 Created ${splitDocs.length} chunks from ${documents.length} documents`);
    
    // Create vector store
    vectorStore = await MemoryVectorStore.fromDocuments(splitDocs, embeddings);
    console.log('✅ Vector store initialized successfully');
    
  } catch (error) {
    console.error('❌ Failed to initialize vector store:', error);
    throw error;
  }
}

/**
 * Add uploaded files to vector store
 */
export async function addUploadedFiles(filesData) {
  console.log(`📤 Adding ${filesData.length} uploaded files to vector store...`);
  
  try {
    const embeddings = initializeEmbeddings();
    const documents = [];
    
    for (const fileData of filesData) {
      const { filename, content, processedData, metadata } = fileData;
      
      // Store processed data for direct querying
      uploadedDataStore.set(filename, {
        processedData: processedData.data,
        metadata: processedData.metadata,
        uploadedAt: new Date().toISOString()
      });
      
      console.log(`📊 Stored ${processedData.data.length} rows for ${filename}`);
      console.log(`📋 Fields:`, processedData.metadata.fields);
      console.log(`🔢 Numeric fields:`, processedData.metadata.numericFields);
      
      // Create document for vector search
      const docContent = JSON.stringify({
        filename,
        rowCount: processedData.data.length,
        fields: processedData.metadata.fields,
        sampleData: processedData.data.slice(0, 5), // Include sample
        summary: `File: ${filename}, Rows: ${processedData.data.length}, Fields: ${processedData.metadata.fields.join(', ')}`
      }, null, 2);
      
      documents.push(new Document({
        pageContent: docContent,
        metadata: {
          source: filename,
          type: 'uploaded',
          rowCount: processedData.data.length,
          fields: processedData.metadata.fields.join(',')
        }
      }));
      
      console.log(`  ✓ Processed: ${filename} (${processedData.data.length} rows)`);
    }
    
    // Split and add to existing vector store
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: RAG_CONFIG.chunkSize,
      chunkOverlap: RAG_CONFIG.chunkOverlap
    });
    
    const splitDocs = await splitter.splitDocuments(documents);
    
    if (!vectorStore) {
      vectorStore = await MemoryVectorStore.fromDocuments(splitDocs, embeddings);
    } else {
      await vectorStore.addDocuments(splitDocs);
    }
    
    console.log(`✅ Added ${splitDocs.length} chunks from uploaded files`);
    
    return {
      success: true,
      filesProcessed: filesData.length,
      chunksCreated: splitDocs.length
    };
    
  } catch (error) {
    console.error('❌ Failed to add uploaded files:', error);
    throw error;
  }
}

/**
 * Execute aggregation on uploaded data - NEW ENHANCED FUNCTION
 */
export function executeAggregation(aggregation, parsedQuery, metadata) {
  console.log(`🧮 Executing aggregation:`, aggregation);
  
  const allData = [];
  
  // Combine all uploaded data
  for (const [filename, store] of uploadedDataStore.entries()) {
    allData.push(...store.processedData.map(row => ({ ...row, _source: filename })));
  }
  
  if (allData.length === 0) {
    return { result: null, count: 0, error: 'No data uploaded' };
  }
  
  console.log(`📊 Processing ${allData.length} total rows`);
  
  // Determine the field to aggregate
  let targetField = aggregation.field;
  
  // Try to match field to actual columns
  if (metadata && metadata.fields) {
    const matchedField = metadata.fields.find(f => 
      f.toLowerCase() === targetField?.toLowerCase() ||
      f.toLowerCase().includes(targetField?.toLowerCase())
    );
    if (matchedField) {
      targetField = matchedField;
    }
  }
  
  const numericField = `${targetField}_num`;
  console.log(`🎯 Target field: ${targetField}, Numeric field: ${numericField}`);
  
  // Apply filters first
  let filtered = [...allData];
  
  // Apply date filter
  if (parsedQuery.dateFilter) {
    const { type, month, year, field } = parsedQuery.dateFilter;
    const dateField = `${field}_month`;
    const yearField = `${field}_year`;
    
    filtered = filtered.filter(row => {
      if (type === 'month') {
        return row[dateField] === month && row[yearField] === year;
      }
      if (type === 'year') {
        return row[yearField] === year;
      }
      if (type === 'quarter') {
        return parsedQuery.dateFilter.months.includes(row[dateField]) && row[yearField] === year;
      }
      return true;
    });
  }
  
  // Apply numeric filters
  if (parsedQuery.numericFilters && parsedQuery.numericFilters.length > 0) {
    parsedQuery.numericFilters.forEach(filter => {
      filtered = filtered.filter(row => {
        const value = row[filter.field];
        if (value === undefined) return false;
        
        switch (filter.operator) {
          case '>':
            return value > filter.value;
          case '<':
            return value < filter.value;
          case 'between':
            return value >= filter.min && value <= filter.max;
          default:
            return true;
        }
      });
    });
  }
  
  console.log(`📊 Filtered to ${filtered.length} rows`);
  
  // Extract values for aggregation
  const values = filtered
    .map(row => row[numericField] || row[targetField])
    .filter(val => typeof val === 'number' && !isNaN(val));
  
  console.log(`🔢 Found ${values.length} numeric values`);
  
  if (values.length === 0) {
    return { result: null, count: 0, error: `No numeric values found for field "${targetField}"` };
  }
  
  // Perform aggregation
  let result;
  switch (aggregation.type) {
    case 'sum':
      result = values.reduce((sum, val) => sum + val, 0);
      break;
    case 'avg':
      result = values.reduce((sum, val) => sum + val, 0) / values.length;
      break;
    case 'count':
      result = values.length;
      break;
    case 'min':
      result = Math.min(...values);
      break;
    case 'max':
      result = Math.max(...values);
      break;
    case 'median':
      const sorted = [...values].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      result = sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
      break;
    default:
      return { result: null, count: 0, error: `Unknown aggregation type: ${aggregation.type}` };
  }
  
  console.log(`✅ Aggregation result: ${result}`);
  
  return {
    result,
    count: values.length,
    field: targetField,
    type: aggregation.type,
    totalRows: allData.length,
    filteredRows: filtered.length
  };
}

/**
 * Query uploaded data directly (for structured queries)
 */
export function queryUploadedData(query, parsedQuery) {
  console.log(`🔍 Querying uploaded data with parsed query:`, parsedQuery);
  
  // If aggregation detected, execute it
  if (parsedQuery.aggregation && parsedQuery.aggregation.detected) {
    console.log(`🧮 Detected aggregation query`);
    
    // Get metadata from first uploaded file
    let metadata = { fields: [] };
    for (const [filename, store] of uploadedDataStore.entries()) {
      metadata = store.metadata;
      break;
    }
    
    return executeAggregation(parsedQuery.aggregation, parsedQuery, metadata);
  }
  
  // Otherwise, do regular filtering/sorting
  const allData = [];
  
  // Combine all uploaded data
  for (const [filename, store] of uploadedDataStore.entries()) {
    allData.push(...store.processedData.map(row => ({ ...row, _source: filename })));
  }
  
  if (allData.length === 0) {
    return { results: [], metadata: { totalRows: 0 } };
  }
  
  let filtered = [...allData];
  
  // Apply date filter
  if (parsedQuery.dateFilter) {
    const { type, month, year, field } = parsedQuery.dateFilter;
    const dateField = `${field}_month`;
    const yearField = `${field}_year`;
    
    filtered = filtered.filter(row => {
      if (type === 'month') {
        return row[dateField] === month && row[yearField] === year;
      }
      if (type === 'year') {
        return row[yearField] === year;
      }
      if (type === 'quarter') {
        return parsedQuery.dateFilter.months.includes(row[dateField]) && row[yearField] === year;
      }
      return true;
    });
  }
  
  // Apply numeric filters
  if (parsedQuery.numericFilters && parsedQuery.numericFilters.length > 0) {
    parsedQuery.numericFilters.forEach(filter => {
      filtered = filtered.filter(row => {
        const value = row[filter.field];
        if (value === undefined) return false;
        
        switch (filter.operator) {
          case '>':
            return value > filter.value;
          case '<':
            return value < filter.value;
          case 'between':
            return value >= filter.min && value <= filter.max;
          default:
            return true;
        }
      });
    });
  }
  
  // Apply sorting
  if (parsedQuery.sort.order && parsedQuery.targetField) {
    const sortField = `${parsedQuery.targetField}_num`;
    filtered.sort((a, b) => {
      const aVal = a[sortField] || 0;
      const bVal = b[sortField] || 0;
      return parsedQuery.sort.order === 'DESC' ? bVal - aVal : aVal - bVal;
    });
  }
  
  // Apply limit
  if (parsedQuery.sort.limit) {
    filtered = filtered.slice(0, parsedQuery.sort.limit);
  }
  
  return {
    results: filtered,
    metadata: {
      totalRows: allData.length,
      filteredRows: filtered.length,
      sources: Array.from(uploadedDataStore.keys())
    }
  };
}

/**
 * Retrieve relevant documents
 */
export async function retrieveDocuments(query) {
  if (!vectorStore) {
    console.log('⚠️  Vector store not initialized');
    return [];
  }
  
  try {
    const results = await vectorStore.similaritySearchWithScore(
      query,
      RAG_CONFIG.topK
    );
    
    // Filter by similarity threshold
    const filtered = results.filter(
      ([doc, score]) => score >= RAG_CONFIG.similarityThreshold
    );
    
    console.log(`🔍 Retrieved ${filtered.length}/${results.length} relevant documents`);
    
    return filtered.map(([doc, score]) => ({
      content: doc.pageContent,
      metadata: doc.metadata,
      score
    }));
    
  } catch (error) {
    console.error('❌ Document retrieval failed:', error);
    return [];
  }
}

/**
 * Get all uploaded files metadata
 */
export function getUploadedFilesInfo() {
  const files = [];
  for (const [filename, store] of uploadedDataStore.entries()) {
    files.push({
      filename,
      rowCount: store.processedData.length,
      fields: store.metadata.fields,
      uploadedAt: store.uploadedAt
    });
  }
  return files;
}

/**
 * Clear uploaded data
 */
export function clearUploadedData() {
  uploadedDataStore.clear();
  console.log('🗑️  Cleared all uploaded data');
}

export default {
  initializeVectorStore,
  addUploadedFiles,
  retrieveDocuments,
  queryUploadedData,
  executeAggregation,
  getUploadedFilesInfo,
  clearUploadedData
};
