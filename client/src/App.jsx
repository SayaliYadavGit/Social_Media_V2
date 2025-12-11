import { useState, useRef, useEffect } from 'react';
import { Send, Upload, Trash2, File, AlertCircle } from 'lucide-react';
import { sendQuery, uploadFiles, getFilesInfo, clearFiles } from './api/client';
import APP_CONFIG, { SAMPLE_QUERIES, MESSAGE_TYPES, LOADING_MESSAGES } from './config';

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [showSamples, setShowSamples] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState('');
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // Rotate loading messages
  useEffect(() => {
    if (loading) {
      let index = 0;
      const interval = setInterval(() => {
        setLoadingMessage(LOADING_MESSAGES[index % LOADING_MESSAGES.length]);
        index++;
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [loading]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load files info on mount
  useEffect(() => {
    loadFilesInfo();
  }, []);

  const loadFilesInfo = async () => {
    try {
      const data = await getFilesInfo();
      setUploadedFiles(data.files || []);
    } catch (error) {
      console.error('Failed to load files:', error);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = {
      type: MESSAGE_TYPES.USER,
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    setShowSamples(false);

    try {
      const response = await sendQuery(input);
      
      setMessages(prev => [...prev, {
        type: MESSAGE_TYPES.ASSISTANT,
        content: response.response,
        interpretation: response.queryInterpretation,
        metadata: response.metadata,
        timestamp: new Date()
      }]);
    } catch (error) {
      setMessages(prev => [...prev, {
        type: MESSAGE_TYPES.ERROR,
        content: error.message || 'Failed to get response',
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Validate files
    const invalidFiles = Array.from(files).filter(file => {
      const ext = '.' + file.name.split('.').pop().toLowerCase();
      return !APP_CONFIG.upload.allowedTypes.includes(ext) || 
             file.size > APP_CONFIG.upload.maxSize;
    });

    if (invalidFiles.length > 0) {
      alert(`Invalid files: ${invalidFiles.map(f => f.name).join(', ')}\n\nAllowed: ${APP_CONFIG.upload.allowedTypes.join(', ')}\nMax size: 10MB`);
      return;
    }

    setLoading(true);
    
    try {
      const response = await uploadFiles(files);
      
      setMessages(prev => [...prev, {
        type: MESSAGE_TYPES.SYSTEM,
        content: `✅ Uploaded ${response.filesProcessed} file(s): ${response.files.map(f => `${f.filename} (${f.rows} rows)`).join(', ')}`,
        timestamp: new Date()
      }]);
      
      await loadFilesInfo();
    } catch (error) {
      setMessages(prev => [...prev, {
        type: MESSAGE_TYPES.ERROR,
        content: `Failed to upload files: ${error.message}`,
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  const handleClearFiles = async () => {
    if (!confirm('Clear all uploaded files? This cannot be undone.')) return;

    try {
      await clearFiles();
      setUploadedFiles([]);
      setMessages(prev => [...prev, {
        type: MESSAGE_TYPES.SYSTEM,
        content: '🗑️ All files cleared',
        timestamp: new Date()
      }]);
    } catch (error) {
      alert(`Failed to clear files: ${error.message}`);
    }
  };

  const handleSampleClick = (query) => {
    setInput(query);
    setShowSamples(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-purple-500/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
              {APP_CONFIG.name}
            </h1>
            <p className="text-sm text-slate-400">{APP_CONFIG.tagline}</p>
          </div>
          
          <div className="flex items-center gap-3">
            {uploadedFiles.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-slate-300 bg-slate-700/50 px-3 py-2 rounded-lg">
                <File className="w-4 h-4 text-teal-400" />
                <span>{uploadedFiles.length} file(s)</span>
                <button
                  onClick={handleClearFiles}
                  className="ml-2 text-red-400 hover:text-red-300"
                  title="Clear all files"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
            
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={APP_CONFIG.upload.allowedTypes.join(',')}
              onChange={handleFileUpload}
              className="hidden"
            />
            
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Upload className="w-4 h-4" />
              Upload Files
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 flex gap-6" style={{ height: 'calc(100vh - 180px)' }}>
        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-slate-800/50 rounded-xl border border-purple-500/30 backdrop-blur-sm overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 && showSamples && (
              <div className="text-center py-12">
                <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-4">
                  Welcome! 👋
                </h2>
                <p className="text-slate-300 mb-2">Upload your social media data and start asking questions</p>
                <p className="text-slate-400 text-sm">Supports CSV, JSON, and TXT files</p>
              </div>
            )}

            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.type === MESSAGE_TYPES.USER ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-3xl rounded-lg px-4 py-3 ${
                  msg.type === MESSAGE_TYPES.USER 
                    ? 'bg-purple-600 text-white'
                    : msg.type === MESSAGE_TYPES.ERROR
                    ? 'bg-red-600/20 border border-red-500/50 text-red-200'
                    : msg.type === MESSAGE_TYPES.SYSTEM
                    ? 'bg-teal-600/20 border border-teal-500/50 text-teal-200'
                    : 'bg-slate-700/50 border border-purple-500/30 text-slate-100'
                }`}>
                  {msg.interpretation && (
                    <div className="text-xs text-purple-300 mb-2 pb-2 border-b border-purple-500/30">
                      📝 {msg.interpretation}
                    </div>
                  )}
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                  <div className="text-xs opacity-60 mt-2">
                    {msg.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-slate-700/50 border border-purple-500/30 rounded-lg px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                    </div>
                    <span className="text-slate-300">{loadingMessage}</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-purple-500/30">
            <div className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                placeholder="Ask anything about your social media data..."
                disabled={loading}
                className="flex-1 bg-slate-700/50 border border-purple-500/30 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-purple-500 disabled:opacity-50"
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="bg-purple-600 hover:bg-purple-700 disabled:bg-slate-700 text-white px-6 py-3 rounded-lg transition-colors flex items-center gap-2"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        {showSamples && (
          <div className="w-80 bg-slate-800/50 rounded-xl border border-purple-500/30 backdrop-blur-sm p-6 overflow-y-auto">
            <h3 className="text-lg font-bold text-white mb-4">💡 Sample Queries</h3>
            
            {SAMPLE_QUERIES.map(category => (
              <div key={category.id} className="mb-6">
                <h4 className="text-sm font-semibold text-purple-300 mb-2 flex items-center gap-2">
                  <span>{category.icon}</span>
                  {category.category}
                </h4>
                <div className="space-y-2">
                  {category.queries.map((query, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSampleClick(query)}
                      className="w-full text-left text-sm text-slate-300 hover:text-white hover:bg-purple-600/20 p-2 rounded transition-colors"
                    >
                      {query}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="mt-6 p-4 bg-teal-600/10 border border-teal-500/30 rounded-lg">
              <div className="flex items-start gap-2 text-sm text-teal-200">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold mb-1">Tip</p>
                  <p className="text-xs text-teal-300/80">
                    Upload your data first, then ask specific questions about dates, metrics, and performance.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
