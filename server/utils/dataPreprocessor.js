import Papa from 'papaparse';
import { parse, format, isValid } from 'date-fns';

/**
 * Data Preprocessing Utility
 * Handles CSV, JSON, TXT file parsing with automatic type detection
 * and conversion for optimal querying
 */

// ✏️ CUSTOMIZE: Add more date formats if needed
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
  "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'"
];

/**
 * Convert numeric strings to actual numbers
 * Handles: "1,234", "5.4K", "1.2M", "8.5%"
 */
export function convertToNumber(value) {
  if (typeof value === 'number') return value;
  if (value === null || value === undefined || value === '') return 0;
  
  const str = String(value).trim();
  
  // Handle percentage
  if (str.endsWith('%')) {
    const num = parseFloat(str.replace('%', ''));
    return isNaN(num) ? 0 : num;
  }
  
  // Handle K/M notation
  if (str.match(/[KkMm]$/)) {
    const num = parseFloat(str.slice(0, -1));
    const multiplier = str.slice(-1).toUpperCase() === 'K' ? 1000 : 1000000;
    return isNaN(num) ? 0 : num * multiplier;
  }
  
  // Handle comma-separated numbers
  const cleaned = str.replace(/,/g, '');
  const num = parseFloat(cleaned);
  
  return isNaN(num) ? 0 : num;
}

/**
 * Convert various date formats to ISO (YYYY-MM-DD)
 */
export function convertToISO(dateValue) {
  if (!dateValue) return null;
  
  const str = String(dateValue).trim();
  
  // Already ISO format
  if (str.match(/^\d{4}-\d{2}-\d{2}/)) {
    return str.split('T')[0];
  }
  
  // Try parsing with known formats
  for (const fmt of DATE_FORMATS) {
    try {
      const parsed = parse(str, fmt, new Date());
      if (isValid(parsed) && parsed.getFullYear() >= 1900 && parsed.getFullYear() <= 2100) {
        return format(parsed, 'yyyy-MM-dd');
      }
    } catch (e) {
      continue;
    }
  }
  
  // Try native Date parsing as fallback
  try {
    const d = new Date(str);
    if (isValid(d)) {
      return format(d, 'yyyy-MM-dd');
    }
  } catch (e) {
    // Ignore
  }
  
  return null;
}

/**
 * Add date components (year, month, day, quarter)
 */
function addDateComponents(isoDate) {
  if (!isoDate) return {};
  
  try {
    const d = new Date(isoDate + 'T00:00:00');
    return {
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      day: d.getDate(),
      quarter: Math.ceil((d.getMonth() + 1) / 3)
    };
  } catch (e) {
    return {};
  }
}

/**
 * Detect and convert field data types
 */
function detectAndConvertTypes(row, headers) {
  const converted = { ...row };
  
  for (const key of headers) {
    const value = row[key];
    
    // Skip null/undefined
    if (value === null || value === undefined) continue;
    
    const str = String(value).trim();
    
    // Boolean detection
    if (['true', 'false', 'yes', 'no', '1', '0'].includes(str.toLowerCase())) {
      converted[key] = ['true', 'yes', '1'].includes(str.toLowerCase());
      continue;
    }
    
    // Numeric detection (contains only digits, commas, periods, K, M, %)
    if (str.match(/^-?[\d,.KkMm%]+$/)) {
      const num = convertToNumber(str);
      converted[`${key}_num`] = num;
    }
    
    // Date detection (various formats)
    const isoDate = convertToISO(str);
    if (isoDate) {
      converted[`${key}_iso`] = isoDate;
      const components = addDateComponents(isoDate);
      converted[`${key}_year`] = components.year;
      converted[`${key}_month`] = components.month;
      converted[`${key}_day`] = components.day;
      converted[`${key}_quarter`] = components.quarter;
    }
    
    // Text cleanup
    if (typeof value === 'string') {
      converted[key] = value.trim();
    }
  }
  
  return converted;
}

/**
 * Parse CSV file
 */
export async function parseCSV(fileContent) {
  return new Promise((resolve, reject) => {
    Papa.parse(fileContent, {
      header: true,
      dynamicTyping: false, // We'll handle typing ourselves
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
      complete: (results) => {
        if (results.errors.length > 0) {
          console.warn('CSV parsing warnings:', results.errors);
        }
        resolve(results.data);
      },
      error: (error) => reject(new Error(`CSV parsing failed: ${error.message}`))
    });
  });
}

/**
 * Parse JSON file
 */
export function parseJSON(fileContent) {
  try {
    const parsed = JSON.parse(fileContent);
    
    // Handle single object - convert to array
    if (typeof parsed === 'object' && !Array.isArray(parsed)) {
      return [parsed];
    }
    
    // Handle array
    if (Array.isArray(parsed)) {
      return parsed;
    }
    
    throw new Error('JSON must be an object or array of objects');
  } catch (e) {
    throw new Error(`JSON parsing failed: ${e.message}`);
  }
}

/**
 * Parse TXT file (attempts to detect structure)
 */
export function parseTXT(fileContent) {
  const lines = fileContent.split('\n').filter(line => line.trim());
  
  // Try to detect key-value pairs
  const kvRegex = /^([^:=]+)[:=]\s*(.+)$/;
  const isKV = lines.slice(0, 5).every(line => kvRegex.test(line));
  
  if (isKV) {
    const obj = {};
    lines.forEach(line => {
      const match = line.match(kvRegex);
      if (match) {
        obj[match[1].trim()] = match[2].trim();
      }
    });
    return [obj];
  }
  
  // Default: treat as unstructured text
  return [{
    content: fileContent,
    line_count: lines.length,
    type: 'unstructured_text'
  }];
}

/**
 * Preprocess data rows
 */
export function preprocessData(rawData, fileType) {
  if (!Array.isArray(rawData) || rawData.length === 0) {
    return { data: [], metadata: { rowCount: 0, fields: [] } };
  }
  
  const headers = Object.keys(rawData[0]);
  const processed = rawData.map(row => detectAndConvertTypes(row, headers));
  
  // Extract metadata
  const allFields = [...new Set(processed.flatMap(row => Object.keys(row)))];
  const numericFields = allFields.filter(f => f.endsWith('_num'));
  const dateFields = allFields.filter(f => f.endsWith('_iso'));
  
  return {
    data: processed,
    metadata: {
      rowCount: processed.length,
      fields: headers,
      numericFields,
      dateFields,
      fileType
    }
  };
}

/**
 * Main preprocessing function
 */
export async function preprocessFile(fileContent, filename) {
  const ext = filename.split('.').pop().toLowerCase();
  
  console.log(`📄 Processing file: ${filename} (${ext})`);
  
  let rawData;
  
  try {
    switch (ext) {
      case 'csv':
      case 'tsv':
        rawData = await parseCSV(fileContent);
        break;
      case 'json':
        rawData = parseJSON(fileContent);
        break;
      case 'txt':
        rawData = parseTXT(fileContent);
        break;
      default:
        throw new Error(`Unsupported file format: ${ext}`);
    }
    
    const result = preprocessData(rawData, ext);
    
    console.log(`✅ Preprocessed ${result.data.length} rows`);
    console.log(`📊 Fields: ${result.metadata.fields.join(', ')}`);
    console.log(`🔢 Numeric fields: ${result.metadata.numericFields.length}`);
    console.log(`📅 Date fields: ${result.metadata.dateFields.length}`);
    
    return result;
    
  } catch (error) {
    console.error(`❌ Preprocessing failed for ${filename}:`, error.message);
    throw error;
  }
}
