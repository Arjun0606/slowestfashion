// Admin Dashboard JavaScript

const API_URL = 'http://localhost:3000/api';

// Load all products
async function loadProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        const products = await response.json();

        const grid = document.getElementById('productGrid');
        if (!grid) return;

        if (products.length === 0) {
            grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--color-text-light);">No products yet. Add your first product!</p>';
            return;
        }

        grid.innerHTML = products.map(product => `
            <div class="product-card">
                <img src="${product.images[0] || '/assets/placeholder.jpg'}" alt="${product.name}" class="product-card-image">
                <div class="product-card-body">
                    <h3 class="product-card-title">${product.name}</h3>
                    <p class="product-card-price">₹${product.price}</p>
                    <p style="font-size: 0.9rem; color: var(--color-text-light); margin-bottom: 1rem;">Stock: ${product.stock}</p>
                    <div class="product-card-actions">
                        <button class="btn-secondary btn-small" onclick="editProduct('${product.id}')">Edit</button>
                        <button class="btn-danger btn-small" onclick="deleteProduct('${product.id}')">Delete</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

// Setup product form
function setupProductForm() {
    const form = document.getElementById('productForm');
    const imageInput = document.getElementById('images');
    const imagePreview = document.getElementById('imagePreview');

    // Image preview
    imageInput?.addEventListener('change', (e) => {
        imagePreview.innerHTML = '';
        const files = Array.from(e.target.files);

        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = document.createElement('img');
                img.src = e.target.result;
                imagePreview.appendChild(img);
            };
            reader.readAsDataURL(file);
        });
    });

    // Form submission
    form?.addEventListener('submit', handleProductSubmit);
}

// Handle product form submission
async function handleProductSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const formData = new FormData();
    const errorMsg = document.getElementById('errorMessage');
    const successMsg = document.getElementById('successMessage');

    // Get form values
    formData.append('name', form.name.value);
    formData.append('description', form.description.value);
    formData.append('price', form.price.value);
    formData.append('stock', form.stock.value);
    formData.append('category', form.category.value || 'general');
    formData.append('featured', form.featured.checked);

    // Parse sizes and colors
    const sizes = form.sizes.value.split(',').map(s => s.trim()).filter(s => s);
    const colors = form.colors.value.split(',').map(c => c.trim()).filter(c => c);
    formData.append('sizes', JSON.stringify(sizes));
    formData.append('colors', JSON.stringify(colors));

    // Add images
    const images = form.images.files;
    for (let i = 0; i < images.length; i++) {
        formData.append('images', images[i]);
    }

    try {
        showMessage(successMsg, 'Uploading product...', 'success');
        hideMessage(errorMsg);

        const token = await getUserToken();
        const response = await fetch(`${API_URL}/products`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        if (!response.ok) {
            throw new Error('Failed to create product');
        }

        showMessage(successMsg, 'Product created successfully! Redirecting...', 'success');

        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);

    } catch (error) {
        console.error('Error creating product:', error);
        showMessage(errorMsg, 'Error creating product. Please try again.', 'error');
        hideMessage(successMsg);
    }
}

// Delete product
async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }

    try {
        const token = await getUserToken();
        const response = await fetch(`${API_URL}/products/${productId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to delete product');
        }

        alert('Product deleted successfully');
        loadProducts(); // Reload the grid

    } catch (error) {
        console.error('Error deleting product:', error);
        alert('Error deleting product. Please try again.');
    }
}

// Edit product (placeholder - would need edit page)
function editProduct(productId) {
    alert(`Edit functionality coming soon for product: ${productId}`);
    // In full implementation, would redirect to edit-product.html?id=${productId}
}

// Load orders
async function loadOrders() {
    try {
        const token = await getUserToken();
        const response = await fetch(`${API_URL}/orders/admin/all`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const orders = await response.json();
        const container = document.getElementById('ordersContainer');

        if (!container) return;

        if (orders.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--color-text-light);">No orders yet.</p>';
            return;
        }

        container.innerHTML = orders.map(order => `
            <div class="order-card" style="background: white; padding: 1.5rem; margin-bottom: 1rem; border-radius: 8px;">
                <h3>Order #${order.id.substring(0, 8)}</h3>
                <p><strong>Total:</strong> ₹${order.total}</p>
                <p><strong>Status:</strong> ${order.status}</p>
                <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
                <p><strong>Items:</strong> ${order.items.length}</p>
                <select onchange="updateOrderStatus('${order.id}', this.value)" style="margin-top: 0.5rem; padding: 0.5rem;">
                    <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
                    <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
                    <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                </select>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

// Update order status
async function updateOrderStatus(orderId, status) {
    try {
        const token = await getUserToken();
        const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });

        if (!response.ok) {
            throw new Error('Failed to update order status');
        }

        alert('Order status updated successfully');
    } catch (error) {
        console.error('Error updating order status:', error);
        alert('Error updating order status');
    }
}
