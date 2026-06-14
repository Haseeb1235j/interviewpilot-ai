import express from 'express';
import multer from 'multer';
import { parsePDF } from '../parsers/pdfParser.js';
import { parseDocx } from '../parsers/docxParser.js';
import { structureResume } from '../parsers/resumeStructurer.js';
import logger from '../utils/logger.js';

const router = express.Router();

// Server-side validation of file type and size
const upload = multer({
  limits: { fileSize: 5 * 1024 * 1024 }, // Max 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOCX, and TXT are allowed.'));
    }
  }
});

router.post('/parse', upload.single('resume'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No resume file uploaded' });
    }

    let text = '';
    const mimetype = req.file.mimetype;

    logger.info(`Parsing uploaded file: ${req.file.originalname} (${mimetype})`);

    if (mimetype === 'application/pdf') {
      text = await parsePDF(req.file.buffer);
    } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      text = await parseDocx(req.file.buffer);
    } else {
      // Treat as plain text
      text = req.file.buffer.toString('utf8');
    }

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Could not extract text from file. Please ensure it is not scanned or empty.' });
    }

    // Structure raw text using AI or mock fallback
    const structured = await structureResume(text);
    return res.json(structured);
  } catch (err) {
    next(err);
  }
});

export default router;
