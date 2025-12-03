// Initialize Firebase when DOM loads
document.addEventListener('DOMContentLoaded', () => {
    initFirebase();
    setupAuthForms();
});

// Setup authentication forms
function setupAuthForms() {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorMsg = document.getElementById('errorMessage');
    const successMsg = document.getElementById('successMessage');

    try {
        showMessage(successMsg, 'Signing in...', 'success');
        hideMessage(errorMsg);

        const user = await signIn(email, password);

        // Check if user is admin
        const isAdmin = await isUserAdmin();

        showMessage(successMsg, 'Login successful! Redirecting...', 'success');

        // Redirect based on role
        setTimeout(() => {
            if (isAdmin) {
                window.location.href = 'admin/dashboard.html';
            } else {
                window.location.href = 'index.html';
            }
        }, 1000);

    } catch (error) {
        console.error('Login error:', error);
        showMessage(errorMsg, getErrorMessage(error.code), 'error');
        hideMessage(successMsg);
    }
}

// Handle signup
async function handleSignup(e) {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const errorMsg = document.getElementById('errorMessage');
    const successMsg = document.getElementById('successMessage');

    // Validate passwords match
    if (password !== confirmPassword) {
        showMessage(errorMsg, 'Passwords do not match', 'error');
        return;
    }

    try {
        showMessage(successMsg, 'Creating your account...', 'success');
        hideMessage(errorMsg);

        await signUp(email, password, name, phone);

        showMessage(successMsg, 'Account created successfully! Redirecting...', 'success');

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);

    } catch (error) {
        console.error('Signup error:', error);
        showMessage(errorMsg, getErrorMessage(error.code), 'error');
        hideMessage(successMsg);
    }
}

// Show message
function showMessage(element, message, type) {
    element.textContent = message;
    element.classList.add('show');
}

// Hide message
function hideMessage(element) {
    element.classList.remove('show');
}

// Get user-friendly error messages
function getErrorMessage(errorCode) {
    const errorMessages = {
        'auth/email-already-in-use': 'This email is already registered',
        'auth/invalid-email': 'Invalid email address',
        'auth/weak-password': 'Password should be at least 6 characters',
        'auth/user-not-found': 'No account found with this email',
        'auth/wrong-password': 'Incorrect password',
        'auth/too-many-requests': 'Too many failed attempts. Please try again later',
    };

    return errorMessages[errorCode] || 'An error occurred. Please try again.';
}

// Check auth state on protected pages
function requireAuth() {
    onAuthStateChanged((user) => {
        if (!user) {
            window.location.href = '/login.html';
        }
    });
}

// Check admin access
async function requireAdmin() {
    onAuthStateChanged(async (user) => {
        if (!user) {
            window.location.href = '/login.html';
            return;
        }

        const isAdmin = await isUserAdmin();
        if (!isAdmin) {
            alert('Access denied. Admin only.');
            window.location.href = '/index.html';
        }
    });
}

// Logout function
async function logout() {
    try {
        await signOut();
        window.location.href = '/index.html';
    } catch (error) {
        console.error('Logout error:', error);
        alert('Error signing out. Please try again.');
    }
}
