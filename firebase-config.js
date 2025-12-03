// Firebase Client SDK Configuration
// Replace these with your actual Firebase project credentials
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase (will be imported via CDN in HTML)
let auth, db;

function initFirebase() {
    firebase.initializeApp(firebaseConfig);
    auth = firebase.auth();
    db = firebase.firestore();
}

// Auth state observer
function onAuthStateChanged(callback) {
    auth.onAuthStateChanged(callback);
}

// Sign up
async function signUp(email, password, name, phone) {
    try {
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;

        // Update profile
        await user.updateProfile({ displayName: name });

        // Create user document via API
        const token = await user.getIdToken();
        const response = await fetch('http://localhost:3000/api/auth/signup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ email, password, name, phone })
        });

        if (!response.ok) {
            throw new Error('Failed to create user profile');
        }

        return user;
    } catch (error) {
        console.error('Signup error:', error);
        throw error;
    }
}

// Sign in
async function signIn(email, password) {
    try {
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        return userCredential.user;
    } catch (error) {
        console.error('Sign in error:', error);
        throw error;
    }
}

// Sign out
async function signOut() {
    try {
        await auth.signOut();
    } catch (error) {
        console.error('Sign out error:', error);
        throw error;
    }
}

// Get current user
function getCurrentUser() {
    return auth.currentUser;
}

// Get user token
async function getUserToken() {
    const user = getCurrentUser();
    if (user) {
        return await user.getIdToken();
    }
    return null;
}

// Check if user is admin
async function isUserAdmin() {
    const user = getCurrentUser();
    if (user) {
        const tokenResult = await user.getIdTokenResult();
        return tokenResult.claims.admin === true;
    }
    return false;
}
