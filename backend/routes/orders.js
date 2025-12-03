const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');
const { verifyToken } = require('../middleware/auth');

// Create order (authenticated users)
router.post('/', verifyToken, async (req, res) => {
    try {
        const { items, total, shippingAddress, paymentMethod } = req.body;
        const userId = req.user.uid;

        const orderData = {
            userId,
            items,
            total: parseFloat(total),
            status: 'pending',
            shippingAddress,
            paymentMethod: paymentMethod || 'cod',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        const docRef = await db.collection('orders').add(orderData);

        res.status(201).json({
            message: 'Order created successfully',
            orderId: docRef.id,
            ...orderData,
        });
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get user's orders
router.get('/user/:userId', verifyToken, async (req, res) => {
    try {
        const { userId } = req.params;

        // Ensure user can only access their own orders
        if (req.user.uid !== userId) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const snapshot = await db.collection('orders')
            .where('userId', '==', userId)
            .orderBy('createdAt', 'desc')
            .get();

        const orders = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        }));

        res.json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get all orders (admin only)
router.get('/admin/all', verifyToken, async (req, res) => {
    try {
        const snapshot = await db.collection('orders')
            .orderBy('createdAt', 'desc')
            .get();

        const orders = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        }));

        res.json(orders);
    } catch (error) {
        console.error('Error fetching all orders:', error);
        res.status(500).json({ error: error.message });
    }
});

// Update order status (admin only)
router.put('/:id/status', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        await db.collection('orders').doc(id).update({
            status,
            updatedAt: new Date().toISOString(),
        });

        res.json({ message: 'Order status updated successfully' });
    } catch (error) {
        console.error('Error updating order status:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
