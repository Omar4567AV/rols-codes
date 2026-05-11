const prisma = require('../config/prisma');
const slugifyText = require('../utils/slugifyText');

// @desc    Get all products with filters
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      featured,
      sort,
      page = 1,
      limit = 10
    } = req.query;

    const query = {
      where: { isActive: true },
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: 'asc' } },
        tags: true,
        _count: {
          select: { reviews: true }
        }
      },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit)
    };

    // Filters
    if (search) {
      query.where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (category) {
      query.where.category = { slug: category };
    }

    if (minPrice || maxPrice) {
      query.where.priceCents = {};
      if (minPrice) query.where.priceCents.gte = Number(minPrice);
      if (maxPrice) query.where.priceCents.lte = Number(maxPrice);
    }

    if (featured) {
      query.where.isFeatured = featured === 'true';
    }

    // Sorting
    if (sort) {
      const [field, order] = sort.split(':');
      query.orderBy = { [field]: order || 'asc' };
    } else {
      query.orderBy = { createdAt: 'desc' };
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany(query),
      prisma.product.count({ where: query.where })
    ]);

    res.json({
      status: 'success',
      data: products,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [product, stats] = await Promise.all([
      prisma.product.findUnique({
        where: { id },
        include: {
          category: true,
          images: { orderBy: { sortOrder: 'asc' } },
          tags: true,
          reviews: {
            include: { user: { select: { name: true } } },
            orderBy: { createdAt: 'desc' },
            take: 10 // Limit reviews in detail view
          }
        }
      }),
      prisma.review.aggregate({
        where: { productId: id },
        _avg: { rating: true },
        _count: { rating: true }
      })
    ]);

    if (!product || !product.isActive) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }

    res.json({
      status: 'success',
      data: {
        ...product,
        averageRating: stats._avg.rating || 0,
        reviewCount: stats._count.rating || 0
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get product by slug
// @route   GET /api/products/slug/:slug
// @access  Public
const getProductBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
        tags: true,
        reviews: {
          include: { user: { select: { name: true } } },
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    if (!product || !product.isActive) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }

    const stats = await prisma.review.aggregate({
      where: { productId: product.id },
      _avg: { rating: true },
      _count: { rating: true }
    });

    res.json({
      status: 'success',
      data: {
        ...product,
        averageRating: stats._avg.rating || 0,
        reviewCount: stats._count.rating || 0
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      categoryId,
      description,
      priceCents,
      stock,
      sku,
      isFeatured,
      images,
      tags
    } = req.body;

    const slug = slugifyText(name);

    const existingProduct = await prisma.product.findUnique({
      where: { slug }
    });

    if (existingProduct) {
      return res.status(400).json({ status: 'error', message: 'Product with this name already exists' });
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        categoryId,
        description,
        priceCents,
        stock,
        sku,
        isFeatured: isFeatured || false,
        images: images ? {
          create: images.map(img => ({
            url: img.url,
            publicId: img.publicId,
            altText: img.altText,
            sortOrder: img.sortOrder
          }))
        } : undefined,
        tags: tags ? {
          create: tags.map(tag => ({ tag }))
        } : undefined
      },
      include: {
        images: true,
        tags: true
      }
    });

    res.status(201).json({
      status: 'success',
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      name,
      categoryId,
      description,
      priceCents,
      stock,
      sku,
      isFeatured,
      isActive,
      images,
      tags
    } = req.body;

    const product = await prisma.product.findUnique({
      where: { id }
    });

    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }

    // Prepare data for update
    const data = {
      categoryId,
      description,
      priceCents,
      stock,
      sku,
      isFeatured,
      isActive
    };

    if (name) {
      data.name = name;
      data.slug = slugifyText(name);
    }

    // Handle nested updates (simplified: delete and recreate for this milestone)
    if (images) {
      await prisma.productImage.deleteMany({ where: { productId: id } });
      data.images = {
        create: images.map(img => ({
          url: img.url,
          publicId: img.publicId,
          altText: img.altText,
          sortOrder: img.sortOrder
        }))
      };
    }

    if (tags) {
      await prisma.productTag.deleteMany({ where: { productId: id } });
      data.tags = {
        create: tags.map(tag => ({ tag }))
      };
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data,
      include: {
        images: true,
        tags: true
      }
    });

    res.json({
      status: 'success',
      data: updatedProduct
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Soft delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id }
    });

    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }

    await prisma.product.update({
      where: { id },
      data: { isActive: false }
    });

    res.json({
      status: 'success',
      message: 'Product soft deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct
};
