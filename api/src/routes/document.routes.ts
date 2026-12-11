import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { uploadDocument, getDocuments, removeDocument } from '../controllers/document.controller';
import { upload } from '../utils/multer/multer';

const router = Router();

router.use(requireAuth);

router.post('/upload', upload.single('file'), uploadDocument);
router.get('/', getDocuments);
router.delete('/:id', removeDocument);

export default router;
