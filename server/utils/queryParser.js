import { parse as parseDate, subMonths, startOfYear, endOfYear } from 'date-fns';

/**
 * Natural Language Query Parser - ENHANCED VERSION
 * Converts user queries into structured filter/sort/aggregation objects
 */

// ✏️ CUSTOMIZE: Add more synonyms and patterns
const FIELD_SYNONYMS = {
  'likes': ['likes', 'like', 'liked', 'hearts'],
  'comments': ['comments', 'comment', 'replies', 'reply', 'responses'],
  'shares': ['shares', 'share', 'shared', 'retweets', 'retweet'],
  'engagement': ['engagement', 'engaged', 'engagement_rate'],
  'impressions': ['impressions', 'views', 'reach'],
  'saves': ['saves', 'saved', 'bookmarks', 'bookmarked'],
  'date': ['date', 'posted', 'published', 'created', 'when'],
  'platform': ['platform', 'channel', 'network'],
  'content': ['content', 'post', 'caption', 'text', 'message']
};

const MONTH_NAMES = {
  'january': 1, 'jan': 1,
  'february': 2, 'feb': 2,
  'march': 3, 'mar': 3,
  'april': 4, 'apr': 4,
  'may': 5,
  'june': 6, 'jun': 6,
  'july': 7, 'jul': 7,
  'august': 8, 'aug': 8,
  'september': 9, 'sep': 9, 'sept': 9,
  'october': 10, 'oct': 10,
  'november': 11, 'nov': 11,
  'december': 12, 'dec': 12
};

const QUARTER_MAP = {
  'q1': [1, 2, 3],
  'q2': [4, 5, 6],
  'q3': [7, 8, 9],
  'q4': [10, 11, 12]
};

/**
 * Detect aggregation intent (sum, average, count, etc.) - ENHANCED
 */
export function detectAggregation(query) {
  const lower = query.toLowerCase();
  
  // TOTAL/SUM detection - ENHANCED
  if (lower.match(/\b(total|sum|add up|combined|all)\s+(number\s+of\s+)?(\w+)/)) {
    const match = lower.match(/\b(total|sum|add up|combined|all)\s+(number\s+of\s+)?(\w+)/);
    const field = match[3];
    return { type: 'sum', field, detected: true };
  }
  
  // AVERAGE detection
  if (lower.match(/\b(average|avg|mean)\s+(\w+)/)) {
    const match = lower.match(/\b(average|avg|mean)\s+(\w+)/);
    const field = match[2];
    return { type: 'avg', field, detected: true };
  }
  
  // COUNT detection
  if (lower.match(/\b(count|number of|how many)\s+(\w+)/)) {
    const match = lower.match(/\b(count|number of|how many)\s+(\w+)/);
    const field = match[2];
    return { type: 'count', field: field || 'posts', detected: true };
  }
  
  // MEDIAN detection
  if (lower.match(/\b(median|middle)\s+(\w+)/)) {
    const match = lower.match(/\b(median|middle)\s+(\w+)/);
    const field = match[2];
    return { type: 'median', field, detected: true };
  }
  
  // MIN detection
  if (lower.match(/\b(min|minimum|lowest|smallest|least)\s+(\w+)/)) {
    const match = lower.match(/\b(min|minimum|lowest|smallest|least)\s+(\w+)/);
    const field = match[2];
    return { type: 'min', field, detected: true };
  }
  
  // MAX detection
  if (lower.match(/\b(max|maximum|highest|largest|most|biggest)\s+(\w+)/)) {
    const match = lower.match(/\b(max|maximum|highest|largest|most|biggest)\s+(\w+)/);
    const field = match[2];
    return { type: 'max', field, detected: true };
  }
  
  return { type: null, field: null, detected: false };
}

/**
 * Detect sort intent (highest, lowest, top N, etc.)
 */
export function detectSort(query) {
  const lower = query.toLowerCase();
  
  // Detect "top N" or "bottom N"
  const topMatch = lower.match(/\b(top|first|best)\s+(\d+)\b/);
  if (topMatch) {
    return { order: 'DESC', limit: parseInt(topMatch[2]) };
  }
  
  const bottomMatch = lower.match(/\b(bottom|last|worst)\s+(\d+)\b/);
  if (bottomMatch) {
    return { order: 'ASC', limit: parseInt(bottomMatch[2]) };
  }
  
  // Detect comparative terms
  if (lower.match(/\b(highest|most|maximum|max|largest|biggest|top)\b/)) {
    return { order: 'DESC', limit: 1 };
  }
  if (lower.match(/\b(lowest|least|minimum|min|smallest|bottom)\b/)) {
    return { order: 'ASC', limit: 1 };
  }
  
  return { order: null, limit: null };
}

/**
 * Detect date/time filters
 */
export function detectDateFilter(query, metadata) {
  const lower = query.toLowerCase();
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  
  // Month detection (with or without year)
  for (const [name, month] of Object.entries(MONTH_NAMES)) {
    const regex = new RegExp(`\\b${name}\\s*(\\d{4})?\\b`, 'i');
    const match = lower.match(regex);
    if (match) {
      const year = match[1] ? parseInt(match[1]) : currentYear;
      return {
        type: 'month',
        month,
        year,
        field: metadata.dateFields[0] || 'posted_date' // Use first date field
      };
    }
  }
  
  // Quarter detection
  for (const [qName, months] of Object.entries(QUARTER_MAP)) {
    if (lower.includes(qName)) {
      return {
        type: 'quarter',
        months,
        year: currentYear,
        field: metadata.dateFields[0] || 'posted_date'
      };
    }
  }
  
  // Relative date detection
  if (lower.match(/\b(this|current)\s+(year|month|week)\b/)) {
    const match = lower.match(/\b(this|current)\s+(year|month|week)\b/);
    const unit = match[2];
    
    if (unit === 'year') {
      return {
        type: 'year',
        year: currentYear,
        field: metadata.dateFields[0] || 'posted_date'
      };
    }
    if (unit === 'month') {
      return {
        type: 'month',
        month: currentDate.getMonth() + 1,
        year: currentYear,
        field: metadata.dateFields[0] || 'posted_date'
      };
    }
  }
  
  if (lower.includes('last month')) {
    const lastMonth = subMonths(currentDate, 1);
    return {
      type: 'month',
      month: lastMonth.getMonth() + 1,
      year: lastMonth.getFullYear(),
      field: metadata.dateFields[0] || 'posted_date'
    };
  }
  
  return null;
}

/**
 * Detect numeric filters (greater than, less than, between)
 */
export function detectNumericFilter(query, metadata) {
  const lower = query.toLowerCase();
  const filters = [];
  
  // "with more than X likes"
  const moreMatch = lower.match(/\b(?:with|having)?\s*(?:more than|above|greater than|over|>)\s*(\d+[KkMm]?)\s+(\w+)/);
  if (moreMatch) {
    const value = parseNumericValue(moreMatch[1]);
    const field = findMatchingField(moreMatch[2], metadata);
    if (field) {
      filters.push({
        field: `${field}_num`,
        operator: '>',
        value
      });
    }
  }
  
  // "with less than X likes"
  const lessMatch = lower.match(/\b(?:with|having)?\s*(?:less than|below|under|fewer than|<)\s*(\d+[KkMm]?)\s+(\w+)/);
  if (lessMatch) {
    const value = parseNumericValue(lessMatch[1]);
    const field = findMatchingField(lessMatch[2], metadata);
    if (field) {
      filters.push({
        field: `${field}_num`,
        operator: '<',
        value
      });
    }
  }
  
  // "between X and Y"
  const betweenMatch = lower.match(/\bbetween\s+(\d+[KkMm]?)\s+and\s+(\d+[KkMm]?)/);
  if (betweenMatch) {
    const min = parseNumericValue(betweenMatch[1]);
    const max = parseNumericValue(betweenMatch[2]);
    
    // Try to find field near "between"
    const fieldMatch = lower.match(/(\w+)\s+between/);
    if (fieldMatch) {
      const field = findMatchingField(fieldMatch[1], metadata);
      if (field) {
        filters.push({
          field: `${field}_num`,
          operator: 'between',
          min,
          max
        });
      }
    }
  }
  
  return filters;
}

/**
 * Parse numeric values with K/M notation
 */
function parseNumericValue(str) {
  const num = parseFloat(str.replace(/[KkMm]/g, ''));
  if (str.match(/[Kk]/)) return num * 1000;
  if (str.match(/[Mm]/)) return num * 1000000;
  return num;
}

/**
 * Find matching field from synonyms
 */
function findMatchingField(queryTerm, metadata) {
  const lower = queryTerm.toLowerCase();
  
  // Check exact match first
  if (metadata.fields && metadata.fields.includes(lower)) {
    return lower;
  }
  
  // Check synonyms
  for (const [canonical, synonyms] of Object.entries(FIELD_SYNONYMS)) {
    if (synonyms.some(syn => lower.includes(syn))) {
      // Find actual field in data
      if (metadata.fields) {
        const match = metadata.fields.find(f => f.toLowerCase().includes(canonical));
        if (match) return match;
      }
      // Fallback to canonical name
      return canonical;
    }
  }
  
  return queryTerm; // Return as-is if no match
}

/**
 * Identify which field to sort/filter on based on query
 */
export function identifyTargetField(query, metadata) {
  const lower = query.toLowerCase();
  
  // Check for explicit field mentions
  for (const [canonical, synonyms] of Object.entries(FIELD_SYNONYMS)) {
    if (synonyms.some(syn => lower.includes(syn))) {
      if (metadata.fields) {
        const match = metadata.fields.find(f => f.toLowerCase().includes(canonical));
        if (match) return match;
      }
      return canonical;
    }
  }
  
  // Default to first numeric field if query is about max/min
  if (lower.match(/\b(highest|lowest|most|least|max|min)\b/) && metadata.numericFields && metadata.numericFields.length > 0) {
    return metadata.numericFields[0].replace('_num', '');
  }
  
  return null;
}

/**
 * Main query parsing function - ENHANCED
 */
export function parseQuery(query, metadata) {
  console.log(`🔍 Parsing query: "${query}"`);
  console.log(`📊 Available fields:`, metadata.fields);
  
  const parsed = {
    original: query,
    dateFilter: detectDateFilter(query, metadata),
    numericFilters: detectNumericFilter(query, metadata),
    aggregation: detectAggregation(query),
    sort: detectSort(query),
    targetField: identifyTargetField(query, metadata),
    interpretation: ''
  };
  
  console.log(`🔍 Detected aggregation:`, parsed.aggregation);
  
  // Build human-readable interpretation
  const parts = [];
  
  if (parsed.aggregation.detected) {
    const displayField = parsed.aggregation.field || parsed.targetField;
    parts.push(`Calculate ${parsed.aggregation.type.toUpperCase()} of ${displayField}`);
  }
  
  if (parsed.dateFilter) {
    if (parsed.dateFilter.type === 'month') {
      parts.push(`Posts from ${getMonthName(parsed.dateFilter.month)} ${parsed.dateFilter.year}`);
    } else if (parsed.dateFilter.type === 'quarter') {
      parts.push(`Posts from Q${Object.keys(QUARTER_MAP).find(k => QUARTER_MAP[k] === parsed.dateFilter.months)} ${parsed.dateFilter.year}`);
    } else if (parsed.dateFilter.type === 'year') {
      parts.push(`Posts from ${parsed.dateFilter.year}`);
    }
  }
  
  if (parsed.numericFilters.length > 0) {
    parsed.numericFilters.forEach(filter => {
      if (filter.operator === 'between') {
        parts.push(`${filter.field.replace('_num', '')} between ${filter.min} and ${filter.max}`);
      } else {
        parts.push(`${filter.field.replace('_num', '')} ${filter.operator} ${filter.value}`);
      }
    });
  }
  
  if (parsed.sort.order && !parsed.aggregation.detected) {
    parts.push(`Sort ${parsed.sort.order === 'DESC' ? 'highest first' : 'lowest first'}`);
    if (parsed.sort.limit) {
      parts.push(`Return top ${parsed.sort.limit}`);
    }
  }
  
  parsed.interpretation = parts.length > 0 ? parts.join(' • ') : 'General query';
  
  console.log(`📝 Interpretation: ${parsed.interpretation}`);
  
  return parsed;
}

function getMonthName(month) {
  const names = ['', 'January', 'February', 'March', 'April', 'May', 'June', 
                 'July', 'August', 'September', 'October', 'November', 'December'];
  return names[month];
}
