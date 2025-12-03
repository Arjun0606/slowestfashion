const express = require('express');
const router = express.Router();
const { auth, db } = require('../config/firebase');

// Create user account
router.post('/signup', async (req, res) => {
    try {
        const { email, password, name, phone } = req.body;

        // Create user in Firebase Auth
        const userRecord = await auth.createUser({
            email,
            password,
            displayName: name,
        });

        // Create user document in Firestore
        await db.collection('users').doc(userRecord.uid).set({
            uid: userRecord.uid,
            email,
            name,
            phone: phone || '',
            role: 'customer',
            addresses: [],
            createdAt: new Date().toISOString(),
        });

        res.status(201).json({
            message: 'User created successfully',
            uid: userRecord.uid,
        });
    } catch (error) {
        console.error('Error creating user:', error);
        res.status(400).json({ error: error.message });
    }
});

// Set admin role (protected endpoint - should be called manually or via admin panel)
router.post('/set-admin', async (req, res) => {
    try {
        const { uid } = req.body;

        // Set custom claims
        await auth.setCustomUserClaims(uid, { admin: true });

        // Update user document
        await db.collection('users').doc(uid).update({
            role: 'admin',
        });

        res.json({ message: 'Admin role set successfully' });
    } catch (error) {
        console.error('Error setting admin role:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get user profile
router.get('/profile/:uid', async (req, res) => {
    try {
        const { uid } = req.params;
        const userDoc = await db.collection('users').doc(uid).get();

        if (!userDoc.exists) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(userDoc.data());
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ error: error.message });
    }
});

// Update user profile
router.put('/profile/:uid', async (req, res) => {
    try {
        const { uid } = req.params;
        const updates = req.body;

        await db.collection('users').doc(uid).update({
            ...updates,
            updatedAt: new Date().toISOString(),
        });

        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
