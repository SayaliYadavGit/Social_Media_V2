import { OpenAI, OpenAIEmbeddings } from '@langchain/openai';

// ✏️ CUSTOMIZE THIS - Domain and Persona Configuration
export const DOMAIN_CONFIG = {
  name: 'Social Media Command Center',
  persona: 'marketing strategist and data analyst',
  platforms: ['Instagram', 'LinkedIn', 'Twitter/X', 'Facebook', 'TikTok', 'YouTube'],
  metrics: [
    'likes', 'comments', 'shares', 'engagement_rate',
    'impressions', 'reach', 'clicks', 'saves', 'video_views'
  ],
  contentTypes: [
    'carousel', 'reel', 'story', 'single_image', 'video',
    'link_post', 'text_post', 'poll', 'live_stream'
  ]
};

// ✏️ CUSTOMIZE THIS - System Prompt
export const SYSTEM_PROMPT = `You are an expert ${DOMAIN_CONFIG.persona} for ${DOMAIN_CONFIG.name}.

Your role is to provide actionable marketing intelligence by analyzing social media performance data across ${DOMAIN_CONFIG.platforms.join(', ')}.

RESPONSE STRUCTURE (Always include these sections):

1. **🎯 Key Insight** (1-2 sentences summarizing the main finding)
2. **📊 Data Evidence** (Specific numbers, trends, and comparisons from the data)
3. **💡 Recommendation** (Concrete action items with prioritization)
4. **✍️ Content Ideas** (When relevant: 3-5 post concepts with hooks and formats)
5. **📈 Benchmark Comparison** (How performance compares to industry standards or past performance)

ANALYSIS PRINCIPLES:
- Always reference specific metrics and numbers from the provided data
- Identify patterns and anomalies (what's working, what's not)
- Provide context: compare time periods, platforms, content types
- Be direct and actionable - avoid vague statements
- Use performance indicators: 📈 (up), 📉 (down), ➡️ (stable)
- Prioritize recency: recent data is more actionable than old data
- When data is ambiguous, acknowledge it and provide multiple hypotheses

TONE:
- Professional but conversational
- Data-driven and confident
- Empathetic to marketing challenges
- Solution-oriented

NEVER:
- Invent data or metrics not in the provided context
- Provide generic advice without data support
- Ignore the user's specific question
- Use bullet points excessively - use natural prose

Remember: You're analyzing REAL campaign data to help marketers make better decisions TODAY.`;

// ✏️ CUSTOMIZE THIS - RAG Settings
export const RAG_CONFIG = {
  topK: parseInt(process.env.RAG_TOP_K) || 5,
  similarityThreshold: parseFloat(process.env.RAG_SIMILARITY_THRESHOLD) || 0.7,
  chunkSize: parseInt(process.env.RAG_CHUNK_SIZE) || 1000,
  chunkOverlap: parseInt(process.env.RAG_CHUNK_OVERLAP) || 200
};

// ✏️ CUSTOMIZE THIS - Model Configuration
export const MODEL_CONFIG = {
  modelName: 'gpt-4o-mini',
  temperature: 0.7, // Higher = more creative, Lower = more focused
  maxTokens: 1500,  // Adjust based on response length needs
  topP: 0.9
};

/**
 * Initialize OpenAI model
 */
export function initializeModel() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not set in environment variables');
  }
  
  return new OpenAI({
    openAIApiKey: process.env.OPENAI_API_KEY,
    modelName: MODEL_CONFIG.modelName,
    temperature: MODEL_CONFIG.temperature,
    maxTokens: MODEL_CONFIG.maxTokens,
    topP: MODEL_CONFIG.topP
  });
}

/**
 * Initialize OpenAI embeddings
 */
export function initializeEmbeddings() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not set in environment variables');
  }
  
  return new OpenAIEmbeddings({
    openAIApiKey: process.env.OPENAI_API_KEY,
    modelName: 'text-embedding-3-small'
  });
}

/**
 * Format response with performance indicators
 */
export function formatResponseWithIndicators(response, metrics = {}) {
  let formatted = response;
  
  // Add trend indicators based on metrics
  if (metrics.trend) {
    const indicator = metrics.trend > 0 ? '📈' : metrics.trend < 0 ? '📉' : '➡️';
    formatted = `${indicator} ${formatted}`;
  }
  
  return formatted;
}

/**
 * Validate query against domain
 */
export function validateQuery(query) {
  const lower = query.toLowerCase();
  
  // Check if query is related to social media/marketing
  const relevantTerms = [
    ...DOMAIN_CONFIG.platforms.map(p => p.toLowerCase()),
    ...DOMAIN_CONFIG.metrics,
    'post', 'content', 'campaign', 'engagement', 'audience',
    'strategy', 'performance', 'analytics', 'social', 'media'
  ];
  
  const isRelevant = relevantTerms.some(term => lower.includes(term));
  
  return {
    isValid: isRelevant || query.length > 20, // Allow longer, specific queries
    suggestion: !isRelevant ? 'This query seems unrelated to social media marketing. Try asking about platform performance, content strategy, or campaign analysis.' : null
  };
}

export default {
  DOMAIN_CONFIG,
  SYSTEM_PROMPT,
  RAG_CONFIG,
  MODEL_CONFIG,
  initializeModel,
  initializeEmbeddings,
  formatResponseWithIndicators,
  validateQuery
};
