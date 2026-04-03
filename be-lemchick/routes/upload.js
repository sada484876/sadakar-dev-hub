const express = require('express');
const multer = require('multer');
const { PutObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3');
const s3 = require('../config/s3.config');

const router = express.Router();

// Multer memory storage (file kept in memory)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// 1️⃣ Upload image to S3
router.post('/:type', upload.single('file'), async (req, res) => {
  try {
    const { type } = req.params;

    // allowed folders (security)
    const allowedTypes = ['categories', 'products', 'banners', 'offers', 'users', 'others'];
    if (!allowedTypes.includes(type)) {
      return res.status(400).json({ error: 'Invalid upload type' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileName = `${type}/${Date.now()}-${req.file.originalname}`;

    const command = new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET,
      Key: fileName,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
    });

    await s3.send(command);

    res.json({
      success: true,
      url: `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`
    });

  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: err.message });
  }
});

// 2️⃣ List all images from S3
router.get('/categories', async (req, res) => {
  try {
    const command = new ListObjectsV2Command({
      Bucket: process.env.AWS_S3_BUCKET,
      Prefix: 'categories/'  // folder path
    });

    const response = await s3.send(command);

    const files = (response.Contents || []).map(file => ({
      key: file.Key,
      url: `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${file.Key}`
    }));

    res.json({ success: true, files });
  } catch (err) {
    console.error('S3 list error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
