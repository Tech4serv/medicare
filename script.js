// Pharmacy Website - JavaScript with Firebase
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Modal Elements
    const orderModal = document.getElementById('order-modal');
    const successModal = document.getElementById('success-modal');
    const closeOrderBtn = document.getElementById('close-order');
    const closeSuccessBtn = document.getElementById('close-success');
    const cancelOrderBtn = document.getElementById('cancel-order');
    const orderButtons = document.querySelectorAll('.order-btn');
    const orderForm = document.getElementById('orderForm');
    const contactForm = document.getElementById('contactForm');
    
    // Order Form Elements
    const orderMedicineName = document.getElementById('order-medicine-name');
    const orderMedicinePrice = document.getElementById('order-medicine-price');
    const orderSubtotal = document.getElementById('order-subtotal');
    const orderTax = document.getElementById('order-tax');
    const orderGrandTotal = document.getElementById('order-grand-total');
    const orderQuantity = document.getElementById('order-quantity');
    
    // Current order data
    let currentOrder = {
        medicine: '',
        price: 0,
        quantity: 1
    };
    
    // Initialize the application
    init();
    
    function init() {
        // Load theme from localStorage
        loadTheme();
        
        // Setup event listeners
        setupEventListeners();
        
        // Generate a random order ID
        generateOrderId();
    }
    
    // Load theme from localStorage
    function loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        if (savedTheme === 'dark') {
            enableDarkMode();
        } else {
            enableLightMode();
        }
    }
    
    // Enable dark mode
    function enableDarkMode() {
        body.classList.add('dark-mode');
        body.classList.remove('light-mode');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i><span>Light Mode</span>';
        localStorage.setItem('theme', 'dark');
    }
    
    // Enable light mode
    function enableLightMode() {
        body.classList.add('light-mode');
        body.classList.remove('dark-mode');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i><span>Dark Mode</span>';
        localStorage.setItem('theme', 'light');
    }
    
    // Toggle theme
    function toggleTheme() {
        if (body.classList.contains('dark-mode')) {
            enableLightMode();
        } else {
            enableDarkMode();
        }
    }
    
    // Setup event listeners
    function setupEventListeners() {
        // Theme toggle
        themeToggle.addEventListener('click', toggleTheme);
        
        // Mobile menu toggle
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Close mobile menu when clicking a link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
                
                // Update active nav link
                navLinks.forEach(navLink => navLink.classList.remove('active'));
                link.classList.add('active');
            });
        });
        
        // Order buttons
        orderButtons.forEach(button => {
            button.addEventListener('click', function() {
                const medicine = this.getAttribute('data-medicine');
                const price = parseFloat(this.getAttribute('data-price'));
                
                // Set current order
                currentOrder.medicine = medicine;
                currentOrder.price = price;
                currentOrder.quantity = 1;
                
                // Update order modal
                updateOrderModal();
                
                // Show order modal
                orderModal.classList.remove('hidden');
            });
        });
        
        // Close order modal
        closeOrderBtn.addEventListener('click', () => {
            orderModal.classList.add('hidden');
        });
        
        // Cancel order
        cancelOrderBtn.addEventListener('click', () => {
            orderModal.classList.add('hidden');
        });
        
        // Close success modal
        closeSuccessBtn.addEventListener('click', () => {
            successModal.classList.add('hidden');
        });
        
        // Order quantity change
        orderQuantity.addEventListener('change', function() {
            currentOrder.quantity = parseInt(this.value);
            updateOrderModal();
        });
        
        // Order form submission
        orderForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitOrder();
        });
        
        // Contact form submission
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitContactForm();
        });
        
        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === orderModal) {
                orderModal.classList.add('hidden');
            }
            
            if (e.target === successModal) {
                successModal.classList.add('hidden');
            }
        });
    }
    
    // Update order modal with current order details
    function updateOrderModal() {
        const subtotal = currentOrder.price * currentOrder.quantity;
        const tax = subtotal * 0.07; // 7% tax rate for USA
        const shipping = 5.99;
        const total = subtotal + tax + shipping;
        
        orderMedicineName.textContent = currentOrder.medicine;
        orderMedicinePrice.textContent = currentOrder.price.toFixed(2);
        orderSubtotal.textContent = subtotal.toFixed(2);
        orderTax.textContent = tax.toFixed(2);
        orderGrandTotal.textContent = total.toFixed(2);
    }
    
    // Submit order to Firebase
    async function submitOrder() {
        // Get form data
        const orderData = {
            firstName: document.getElementById('order-firstName').value,
            lastName: document.getElementById('order-lastName').value,
            email: document.getElementById('order-email').value,
            phone: document.getElementById('order-phone').value,
            address: document.getElementById('order-address').value,
            city: document.getElementById('order-city').value,
            state: document.getElementById('order-state').value,
            zip: document.getElementById('order-zip').value,
            medicine: currentOrder.medicine,
            quantity: currentOrder.quantity,
            price: currentOrder.price,
            subtotal: (currentOrder.price * currentOrder.quantity).toFixed(2),
            shipping: '5.99',
            tax: (currentOrder.price * currentOrder.quantity * 0.07).toFixed(2),
            total: ((currentOrder.price * currentOrder.quantity) + 5.99 + (currentOrder.price * currentOrder.quantity * 0.07)).toFixed(2),
            notes: document.getElementById('order-notes').value || '',
            prescriptionUploaded: document.getElementById('order-prescription').files.length > 0,
            status: 'pending',
            orderId: 'MC-' + document.getElementById('order-id').textContent,
            timestamp: new Date().toISOString(),
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        
        // Validate required fields
        if (!validateOrderForm(orderData)) {
            return;
        }
        
        // Show loading state
        const submitBtn = document.getElementById('submit-order');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        submitBtn.disabled = true;
        
        try {
            // Save to Firebase Firestore
            await db.collection('orders').add(orderData);
            
            // Show success message
            showNotification('Order request submitted successfully! Our team will contact you soon.', 'success');
            
            // Close order modal
            orderModal.classList.add('hidden');
            
            // Show success modal
            successModal.classList.remove('hidden');
            
            // Generate new order ID
            generateOrderId();
            
            // Reset form
            orderForm.reset();
            
        } catch (error) {
            console.error('Error saving order:', error);
            showNotification('Error submitting order. Please try again or call 1-800-633-2273', 'error');
        } finally {
            // Restore button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }
    
    // Submit contact form to Firebase
    async function submitContactForm() {
        // Get form data
        const contactData = {
            firstName: document.getElementById('firstName').value,
            lastName: document.getElementById('lastName').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            state: document.getElementById('state').value,
            messageType: document.getElementById('messageType').value,
            message: document.getElementById('message').value,
            status: 'new',
            timestamp: new Date().toISOString(),
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        
        // Validate required fields
        if (!validateContactForm(contactData)) {
            return;
        }
        
        // Show loading state
        const submitBtn = document.getElementById('contactSubmit');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;
        
        const messageDiv = document.getElementById('contactFormMessage');
        
        try {
            // Save to Firebase Firestore
            await db.collection('contacts').add(contactData);
            
            // Show success message
            messageDiv.className = 'form-message success';
            messageDiv.textContent = 'Message sent successfully! We will contact you within 24 hours.';
            messageDiv.style.display = 'block';
            
            // Show notification
            showNotification('Message sent successfully!', 'success');
            
            // Reset form
            contactForm.reset();
            
        } catch (error) {
            console.error('Error saving contact:', error);
            
            // Show error message
            messageDiv.className = 'form-message error';
            messageDiv.textContent = 'Error sending message. Please try again or call 1-800-633-2273';
            messageDiv.style.display = 'block';
            
            showNotification('Error sending message', 'error');
        } finally {
            // Restore button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }
    
    // Validate order form
    function validateOrderForm(data) {
        if (!data.firstName || !data.lastName || !data.email || !data.phone || 
            !data.address || !data.city || !data.state || !data.zip) {
            showNotification('Please fill in all required fields', 'error');
            return false;
        }
        
        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            showNotification('Please enter a valid email address', 'error');
            return false;
        }
        
        // Validate phone (US format)
        const phoneRegex = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;
        if (!phoneRegex.test(data.phone.replace(/\D/g, ''))) {
            showNotification('Please enter a valid US phone number', 'error');
            return false;
        }
        
        // Validate ZIP code
        const zipRegex = /^\d{5}(-\d{4})?$/;
        if (!zipRegex.test(data.zip)) {
            showNotification('Please enter a valid ZIP code', 'error');
            return false;
        }
        
        return true;
    }
    
    // Validate contact form
    function validateContactForm(data) {
        if (!data.firstName || !data.lastName || !data.email || !data.phone || 
            !data.state || !data.messageType || !data.message) {
            showNotification('Please fill in all required fields', 'error');
            return false;
        }
        
        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            showNotification('Please enter a valid email address', 'error');
            return false;
        }
        
        // Validate phone (US format)
        const phoneRegex = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;
        if (!phoneRegex.test(data.phone.replace(/\D/g, ''))) {
            showNotification('Please enter a valid US phone number', 'error');
            return false;
        }
        
        return true;
    }
    
    // Generate a random order ID
    function generateOrderId() {
        const randomId = Math.floor(Math.random() * 90000) + 10000;
        document.getElementById('order-id').textContent = randomId;
    }
    
    // Show notification
    function showNotification(message, type = 'success') {
        // Remove existing notification if any
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        let icon = 'fa-check-circle';
        
        if (type === 'error') {
            icon = 'fa-exclamation-circle';
        } else if (type === 'warning') {
            icon = 'fa-exclamation-triangle';
        }
        
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas ${icon}"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);
    }
});