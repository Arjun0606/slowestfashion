const express = require('express');
const router = express.Router();
const multer = require('multer');
const { db, bucket } = require('../config/firebase');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Configure multer for file uploads
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
});

// Get all products (public)
router.get('/', async (req, res) => {
    try {
        const { category, featured } = req.query;
        let query = db.collection('products');

        if (category) {
            query = query.where('category', '==', category);
        }
        if (featured === 'true') {
            query = query.where('featured', '==', true);
        }

        const snapshot = await query.orderBy('createdAt', 'desc').get();
        const products = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        }));

        res.json(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get single product (public)
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const doc = await db.collection('products').doc(id).get();

        if (!doc.exists) {
            return res.status(404).json({ error: 'Product not found' });
        }

        res.json({ id: doc.id, ...doc.data() });
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({ error: error.message });
    }
});

// Create product (admin only)
router.post('/', verifyToken, isAdmin, upload.array('images', 5), async (req, res) => {
    try {
        const { name, description, price, sizes, colors, stock, category, featured } = req.body;
        const files = req.files;

        // Upload images to Firebase Storage
        const imageUrls = [];
        for (const file of files) {
            const fileName = `products/${Date.now()}_${file.originalname}`;
            const fileUpload = bucket.file(fileName);

            await fileUpload.save(file.buffer, {
                metadata: {
                    contentType: file.mimetype,
                },
            });

            await fileUpload.makePublic();
            const publicUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
            imageUrls.push(publicUrl);
        }

        // Create product document
        const productData = {
            name,
            description,
            price: parseFloat(price),
            images: imageUrls,
            sizes: JSON.parse(sizes || '[]'),
            colors: JSON.parse(colors || '[]'),
            stock: parseInt(stock),
            category: category || 'general',
            featured: featured === 'true',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        const docRef = await db.collection('products').add(productData);

        res.status(201).json({
            message: 'Product created successfully',
            id: docRef.id,
            ...productData,
        });
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ error: error.message });
    }
});

// Update product (admin only)
router.put('/:id', verifyToken, isAdmin, upload.array('images', 5), async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, price, sizes, colors, stock, category, featured } = req.body;
        const files = req.files;

        const updates = {
            updatedAt: new Date().toISOString(),
        };

        if (name) updates.name = name;
        if (description) updates.description = description;
        if (price) updates.price = parseFloat(price);
        if (sizes) updates.sizes = JSON.parse(sizes);
        if (colors) updates.colors = JSON.parse(colors);
        if (stock) updates.stock = parseInt(stock);
        if (category) updates.category = category;
        if (featured !== undefined) updates.featured = featured === 'true';

        // Upload new images if provided
        if (files && files.length > 0) {
            const imageUrls = [];
            for (const file of files) {
                const fileName = `products/${Date.now()}_${file.originalname}`;
                const fileUpload = bucket.file(fileName);

                await fileUpload.save(file.buffer, {
                    metadata: {
                        contentType: file.mimetype,
                    },
                });

                await fileUpload.makePublic();
                const publicUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
                imageUrls.push(publicUrl);
            }
            updates.images = imageUrls;
        }

        await db.collection('products').doc(id).update(updates);

        res.json({ message: 'Product updated successfully', id, ...updates });
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ error: error.message });
    }
});

// Delete product (admin only)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        await db.collection('products').doc(id).delete();

        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
