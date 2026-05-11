const cloudinary = require('../config/cloudinary');
const streamifier = require('streamifier');

// Helper to upload to cloudinary using a stream
const uploadFromBuffer = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: `rols-codes/${folder}` },
      (error, result) => {
        if (result) {
          resolve(result);
        } else {
          reject(error);
        }
      }
    );
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
};

// @desc    Upload product image(s)
// @route   POST /api/uploads/product
// @access  Private/Admin
const uploadProductImage = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ status: 'error', message: 'Please upload at least one image' });
    }

    const uploadPromises = req.files.map(file => uploadFromBuffer(file.buffer, 'products'));
    const results = await Promise.all(uploadPromises);

    const images = results.map(result => ({
      url: result.secure_url,
      publicId: result.public_id
    }));

    res.status(200).json({
      status: 'success',
      data: images
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload category image
// @route   POST /api/uploads/category
// @access  Private/Admin
const uploadCategoryImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: 'error', message: 'Please upload an image' });
    }

    const result = await uploadFromBuffer(req.file.buffer, 'categories');

    res.status(200).json({
      status: 'success',
      data: {
        url: result.secure_url,
        publicId: result.public_id
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete image from Cloudinary
// @route   DELETE /api/uploads
// @access  Private/Admin
const deleteImage = async (req, res, next) => {
  try {
    const { publicId } = req.body;

    if (!publicId) {
      return res.status(400).json({ status: 'error', message: 'Public ID is required' });
    }

    const result = await cloudinary.uploader.destroy(publicId);

    if (result.result === 'ok') {
      res.json({
        status: 'success',
        message: 'Image deleted successfully'
      });
    } else {
      res.status(400).json({
        status: 'error',
        message: 'Failed to delete image',
        details: result
      });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadProductImage,
  uploadCategoryImage,
  deleteImage
};
