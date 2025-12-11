import { PromptTemplate } from '@langchain/core/prompts';
import { LLMChain } from 'langchain/chains';
import { initializeModel, SYSTEM_PROMPT } from './config.js';
import { retrieveDocuments, queryUploadedData } from './vectorStore.js';

// ✏️ CUSTOMIZE THIS - Aggregation Query Template
const AGGREGATION_TEMPLATE = `{system_prompt}

USER QUERY: {question}

AGGREGATION RESULT:
Type: {agg_type}
Field: {agg_field}
Result: {agg_result}
Total Rows Analyzed: {total_rows}
Filtered Rows: {filtered_rows}

Provide a clear, data-driven response that:
1. States the exact result clearly
2. Mentions the field and aggregation type
3. Provides context about the data analyzed
4. Gives actionable recommendations if relevant

Be specific and reference the actual numbers. This is REAL DATA from the user's uploaded files.`;

// ✏️ CUSTOMIZE THIS - Main Query Template  
const QUERY_TEMPLATE = `{system_prompt}

CONTEXT FROM DATA:
{context}

STRUCTURED QUERY RESULTS:
{structured_results}

USER QUESTION:
{question}

QUERY INTERPRETATION:
{interpretation}

Provide a comprehensive answer following the response structure defined in your role. Use ONLY the data provided in the context and structured results. Be specific with numbers and metrics.`;

/**
 * Create aggregation response chain
 */
async function createAggregationChain() {
  const model = initializeModel();
  
  const prompt = new PromptTemplate({
    template: AGGREGATION_TEMPLATE,
    inputVariables: ['system_prompt', 'question', 'agg_type', 'agg_field', 'agg_result', 'total_rows', 'filtered_rows']
  });
  
  return new LLMChain({
    llm: model,
    prompt
  });
}

/**
 * Create main chat chain
 */
export async function createChatChain() {
  const model = initializeModel();
  
  const prompt = new PromptTemplate({
    template: QUERY_TEMPLATE,
    inputVariables: ['system_prompt', 'context', 'structured_results', 'question', 'interpretation']
  });
  
  return new LLMChain({
    llm: model,
    prompt
  });
}

/**
 * Process query with RAG and structured data - ENHANCED
 */
export async function processQuery(query, parsedQuery = null) {
  console.log(`🤖 Processing query: "${query}"`);
  
  try {
    // Check if this is an aggregation query
    if (parsedQuery && parsedQuery.aggregation && parsedQuery.aggregation.detected) {
      console.log(`🧮 This is an AGGREGATION query`);
      
      const aggResult = queryUploadedData(query, parsedQuery);
      
      if (aggResult.error) {
        return {
          response: `I encountered an issue: ${aggResult.error}. Please make sure you've uploaded data files with the field "${parsedQuery.aggregation.field}".`,
          metadata: {
            type: 'error',
            timestamp: new Date().toISOString()
          }
        };
      }
      
      // Use aggregation-specific chain
      const chain = await createAggregationChain();
      const result = await chain.call({
        system_prompt: SYSTEM_PROMPT,
        question: query,
        agg_type: aggResult.type.toUpperCase(),
        agg_field: aggResult.field,
        agg_result: aggResult.result.toLocaleString(),
        total_rows: aggResult.totalRows,
        filtered_rows: aggResult.filteredRows
      });
      
      console.log(`✅ Generated aggregation response`);
      
      return {
        response: result.text,
        metadata: {
          aggregationType: aggResult.type,
          field: aggResult.field,
          result: aggResult.result,
          totalRows: aggResult.totalRows,
          filteredRows: aggResult.filteredRows,
          timestamp: new Date().toISOString()
        }
      };
    }
    
    // Otherwise, use regular RAG + structured query
    
    // Step 1: Retrieve relevant documents from vector store
    const relevantDocs = await retrieveDocuments(query);
    const context = relevantDocs
      .map((doc, i) => `[Document ${i + 1}]\n${doc.content}`)
      .join('\n\n');
    
    // Step 2: Query uploaded structured data directly
    let structuredResults = 'No uploaded data available.';
    if (parsedQuery) {
      const queryResult = queryUploadedData(query, parsedQuery);
      
      if (queryResult.results && queryResult.results.length > 0) {
        structuredResults = JSON.stringify({
          totalMatches: queryResult.metadata.filteredRows,
          dataSource: queryResult.metadata.sources,
          results: queryResult.results.slice(0, 10) // Limit to top 10
        }, null, 2);
        
        console.log(`📊 Found ${queryResult.results.length} matching records`);
      }
    }
    
    // Step 3: Create interpretation summary
    const interpretation = parsedQuery?.interpretation || 'General query';
    
    // Step 4: Run LLM chain
    const chain = await createChatChain();
    const result = await chain.call({
      system_prompt: SYSTEM_PROMPT,
      context: context || 'No relevant documents found.',
      structured_results: structuredResults,
      question: query,
      interpretation
    });
    
    console.log(`✅ Generated response (${result.text.length} chars)`);
    
    return {
      response: result.text,
      metadata: {
        documentsRetrieved: relevantDocs.length,
        structuredDataUsed: structuredResults !== 'No uploaded data available.',
        interpretation,
        timestamp: new Date().toISOString()
      }
    };
    
  } catch (error) {
    console.error('❌ Query processing failed:', error);
    throw new Error(`Failed to process query: ${error.message}`);
  }
}

/**
 * Validate response quality
 */
export function validateResponse(response) {
  const requiredSections = [
    '🎯',  // Key Insight
    '📊',  // Data Evidence
    '💡'   // Recommendation
  ];
  
  const hasAllSections = requiredSections.every(section => 
    response.includes(section)
  );
  
  const hasNumbers = /\d+/.test(response);
  const hasData = response.toLowerCase().includes('data') || 
                  response.toLowerCase().includes('metric') ||
                  response.toLowerCase().includes('performance');
  
  return {
    isValid: hasAllSections && (hasNumbers || hasData),
    missingSections: requiredSections.filter(s => !response.includes(s)),
    hasQuantitativeData: hasNumbers
  };
}

export default {
  createChatChain,
  createAggregationChain,
  processQuery,
  validateResponse
};
