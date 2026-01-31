// Centralized PDF.js configuration
import { GlobalWorkerOptions } from 'pdfjs-dist';

// Configure PDF.js worker globally
if (typeof window !== 'undefined') {
  // Use self-hosted worker to avoid CORS issues
  GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
}

export const configurePDFWorker = () => {
  if (typeof window !== 'undefined' && !GlobalWorkerOptions.workerSrc) {
    GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
  }
};

export default configurePDFWorker; 