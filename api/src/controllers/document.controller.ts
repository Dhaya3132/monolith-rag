import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
import { createVersionedDocument, listUserDocuments } from '../services/document.service';
import { ingestDocument } from '../services/ingestion.service';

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