const prisma = require('../config/prisma');
const slugifyText = require('../utils/slugifyText');
const cloudinary = require('../config/cloudinary');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' }
    });

    res.json({
      status: 'success',
      data: categories
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a category
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = async (req, res, next) => {
  try {
    const { name, description, imageUrl, imagePublicId } = req.body;
    const slug = slugifyText(name);

    const existingCategory = await prisma.category.findUnique({
      where: { slug }
    });

    if (existingCategory) {
      return res.status(400).json({ status: 'error', message: 'Category already exists' });
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description,
        imageUrl,
        imagePublicId
      }
    });

    res.status(201).json({
      status: 'success',
      data: category
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, imageUrl, imagePublicId, isActive } = req.body;

    const category = await prisma.category.findUnique({
      where: { id }
    });

    if (!category) {
      return res.status(404).json({ status: 'error', message: 'Category not found' });
    }

    // Cleanup old image if a new one is provided
    if (imagePublicId && category.imagePublicId && imagePublicId !== category.imagePublicId) {
      await cloudinary.uploader.destroy(category.imagePublicId);
    }

    const data = { description, imageUrl, imagePublicId, isActive };
    if (name) {
      data.name = name;
      data.slug = slugifyText(name);
    }

    const updatedCategory = await prisma.category.update({
      where: { id },
      data
    });

    res.json({
      status: 'success',
      data: updatedCategory
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Soft delete a category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await prisma.category.findUnique({
      where: { id }
    });

    if (!category) {
      return res.status(404).json({ status: 'error', message: 'Category not found' });
    }

    await prisma.category.update({
      where: { id },
      data: { isActive: false }
    });

    res.json({
      status: 'success',
      message: 'Category soft deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
};
