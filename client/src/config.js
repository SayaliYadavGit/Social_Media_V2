// ✏️ CUSTOMIZE THIS FILE - Frontend Configuration

export const APP_CONFIG = {
  name: 'Social Command Center',
  tagline: 'AI-Powered Social Media Intelligence',
  version: '1.0.0',
  
  // API Configuration
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  
  // UI Theme Colors
  colors: {
    primary: '#7c3aed',      // Purple
    primaryHover: '#6d28d9',
    secondary: '#ec4899',    // Pink
    accent: '#14b8a6',       // Teal
    warning: '#f97316',      // Orange
    success: '#10b981',      // Green
    background: '#0f172a',   // Dark blue
    surface: '#1e293b',      // Lighter dark
    text: '#f1f5f9',         // Light text
    textMuted: '#94a3b8'     // Muted text
  },
  
  // Performance Indicators
  indicators: {
    up: '📈',
    down: '📉',
    stable: '➡️'
  },
  
  // File Upload Settings
  upload: {
    maxSize: 10 * 1024 * 1024, // 10MB
    maxFiles: 10,
    allowedTypes: ['.csv', '.json', '.txt', '.tsv'],
    allowedMimeTypes: [
      'text/csv',
      'application/json',
      'text/plain',
      'text/tab-separated-values'
    ]
  }
};

// ✏️ CUSTOMIZE THESE - Sample Queries
export const SAMPLE_QUERIES = [
  {
    id: 1,
    category: 'Performance Analysis',
    icon: '📊',
    queries: [
      "What is my post from November that has the highest likes?",
      "Compare Instagram vs LinkedIn performance this quarter",
      "Show me all posts with more than 5000 likes",
      "What were my top 5 performing posts in November?"
    ]
  },
  {
    id: 2,
    category: 'Trend Diagnosis',
    icon: '🔍',
    queries: [
      "Why did my engagement drop 30% last week?",
      "Which content type performs best on Instagram?",
      "What time of day gets the most engagement?",
      "How does my engagement rate compare to last month?"
    ]
  },
  {
    id: 3,
    category: 'Content Strategy',
    icon: '✍️',
    queries: [
      "Draft 5 post ideas for our product launch",
      "What content themes are working best?",
      "Suggest post formats based on my best performers",
      "Generate a content calendar for next week"
    ]
  },
  {
    id: 4,
    category: 'Executive Reporting',
    icon: '📈',
    queries: [
      "Generate weekly performance summary for CMO",
      "What are our top 3 wins this month?",
      "Create a monthly report with key metrics",
      "Summarize our Q4 social media performance"
    ]
  }
];

// Message Types
export const MESSAGE_TYPES = {
  USER: 'user',
  ASSISTANT: 'assistant',
  SYSTEM: 'system',
  ERROR: 'error'
};

// Loading Messages
export const LOADING_MESSAGES = [
  'Analyzing your data...',
  'Crunching the numbers...',
  'Finding insights...',
  'Generating recommendations...',
  'Almost there...'
];

export default APP_CONFIG;
