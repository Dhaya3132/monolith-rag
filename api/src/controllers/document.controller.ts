import { Response } from 'express';

// TYPES IMPORTS
import { AuthenticatedRequest } from '../types';

// SERVICE IMPORTS
import { createVersionedDocument, listUserDocuments, deleteUserDocument } from '../services/document.service';
import { ingestDocument } from '../services/ingestion.service';

// uploadDocument
export async function uploadDocument(req: AuthenticatedRequest, res: Response): Promise<void> {

  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  if (!req.file) {
    res.status(400).json({ error: 'File is required (field name: file)' });
    return;
  }

  try {

    const doc = await createVersionedDocument({
      userId: req.user.userId,
      originalFilename: req.file.originalname,
      mimeType: req.file.mimetype,
      fileSizeBytes: req.file.size,
      buffer: req.file.buffer,
    });

    void ingestDocument(doc.id, req.user.userId);

    res.status(201).json({ document: doc });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload document' });
  }
}

// getDocuments
export async function getDocuments(req: AuthenticatedRequest, res: Response): Promise<void> {

  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const documents = await listUserDocuments(req.user.userId);
    res.status(200).json({ documents });
  } catch (error) {
    console.error('List documents error:', error);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
}

// removeDocument
export async function removeDocument(req: AuthenticatedRequest, res: Response): Promise<void> {

  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const id = req.params.id;

  if (typeof id !== 'string' || !id) {
    res.status(400).json({ error: 'Document id is required' });
    return;
  }

  try {

    const deleted = await deleteUserDocument(req.user.userId, id);
    
    if (!deleted) {
      res.status(404).json({ error: 'Document not found' });
      return;
    }

    res.status(200).json({ deleted: true, id });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({ error: 'Failed to delete document' });
  }
}