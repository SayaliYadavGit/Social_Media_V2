import multer from 'multer';

// File upload configuration
const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: { 
    fileSize: 10 * 1024 * 1024, // 10MB per file
    files: 10 // Max 10 files at once
  },
  fileFilter: (req, file, cb) => {
    const allowed = ['.csv', '.json', '.txt', '.tsv'];
    const ext = '.' + file.originalname.split('.').pop().toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${ext} not supported. Use: ${allowed.join(', ')}`));
    }
  }
});

export default upload;
