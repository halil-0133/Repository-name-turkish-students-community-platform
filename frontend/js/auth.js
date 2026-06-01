// Authentication Module
class Auth {
    constructor() {
        this.currentUser = Utils.getCurrentUser();
        this.token = Utils.getToken();
        this.init();
    }

    init() {
        this.updateNavigation();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Register form
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        // Logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => this.handleLogout(e));
        }

        // Profile link
        const profileLink = document.getElementById('profileLink');
        if (profileLink) {
            profileLink.addEventListener('click', (e) => this.handleProfileClick(e));
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        try {
            Utils.showLoading(submitBtn);
            Utils.clearFormErrors();

            const formData = new FormData(form);
            const email = formData.get('email');
            const password = formData.get('password');

            // Validation
            if (!email || !password) {
                throw new Error('Email and password are required');
            }

            if (!Utils.isValidEmail(email)) {
                throw new Error('Please enter a valid email address');
            }

            const response = await Utils.apiRequest('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });

            // Store user data
            Utils.setToken(response.token);
            Utils.setCurrentUser(response.user);
            this.currentUser = response.user;
            this.token = response.token;

            Utils.showAlert('Successfully logged in!', 'success');
            
            // Redirect to home page
            setTimeout(() => {
                Utils.navigateTo('/');
            }, 1000);

        } catch (error) {
            Utils.showAlert(error.message, 'error');
        } finally {
            Utils.hideLoading(submitBtn, originalText);
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        
        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        try {
            Utils.showLoading(submitBtn);
            Utils.clearFormErrors();

            const formData = new FormData(form);
            const name = formData.get('name');
            const email = formData.get('email');
            const password = formData.get('password');
            const confirmPassword = formData.get('confirmPassword');
            const university = formData.get('university');
            const city = formData.get('city');

            // Validation
            const errors = {};
            
            if (!name || name.trim().length < 2) {
                errors.name = 'Name must be at least 2 characters';
            }
            
            if (!email || !Utils.isValidEmail(email)) {
                errors.email = 'Please enter a valid email address';
            }
            
            const passwordValidation = Utils.validatePassword(password);
            if (!passwordValidation.valid) {
                errors.password = passwordValidation.message;
            }
            
            if (password !== confirmPassword) {
                errors.confirmPassword = 'Passwords do not match';
            }
            
            if (!university || university.trim().length < 2) {
                errors.university = 'University name is required';
            }
            
            if (!city || city.trim().length < 2) {
                errors.city = 'City name is required';
            }

            if (Object.keys(errors).length > 0) {
                Utils.showFormErrors(errors);
                throw new Error('Please fix the form errors');
            }

            const response = await Utils.apiRequest('/auth/register', {
                method: 'POST',
                body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim().toLowerCase(),
                    password,
                    university: university.trim(),
                    city: city.trim()
                })
            });

            // Store user data
            Utils.setToken(response.token);
            Utils.setCurrentUser(response.user);
            this.currentUser = response.user;
            this.token = response.token;

            Utils.showAlert('Your account has been successfully created!', 'success');
            
            // Redirect to home page
            setTimeout(() => {
                Utils.navigateTo('/');
            }, 1000);

        } catch (error) {
            Utils.showAlert(error.message, 'error');
        } finally {
            Utils.hideLoading(submitBtn, originalText);
        }
    }

    handleLogout(e) {
        e.preventDefault();
        
        // Clear user data
        Utils.clearUserData();
        this.currentUser = null;
        this.token = null;
        
        Utils.showAlert('Successfully logged out', 'success');
        
        // Redirect to home page
        setTimeout(() => {
            Utils.navigateTo('/');
        }, 1000);
    }

    handleProfileClick(e) {
        if (!this.isAuthenticated()) {
            e.preventDefault();
            Utils.showAlert('You must login to access the profile page', 'warning');
            Utils.navigateTo('/login');
        }
    }

    updateNavigation() {
        const navLinks = document.querySelector('.nav-links');
        if (!navLinks) return;

        const isAuthenticated = this.isAuthenticated();
        const currentUser = this.getCurrentUser();

        // Clear existing navigation
        navLinks.innerHTML = '';

        if (isAuthenticated && currentUser) {
            // Authenticated user navigation
            navLinks.innerHTML = `
                <li><a href="/" class="nav-link">Home</a></li>
                <li><a href="/about" class="nav-link">About</a></li>
                <li><a href="/create-event" class="nav-link">Create Event</a></li>
                <li><a href="/profile" class="nav-link" id="profileLink">Profile</a></li>
                <li><a href="/admin" class="nav-link">Admin</a></li>
                <li><a href="#" class="nav-link" id="logoutBtn">Logout</a></li>
            `;
        } else {
            // Guest user navigation
            navLinks.innerHTML = `
                <li><a href="/" class="nav-link">Home</a></li>
                <li><a href="/about" class="nav-link">About</a></li>
                <li><a href="/login" class="nav-link">Login</a></li>
                <li><a href="/register" class="nav-link">Register</a></li>
            `;
        }

        // Set up event listeners for new elements
        this.setupEventListeners();
    }

    isAuthenticated() {
        return Utils.isAuthenticated();
    }

    getCurrentUser() {
        return this.currentUser;
    }

    getToken() {
        return this.token;
    }

    // Check if user can access protected pages
    requireAuth() {
        if (!this.isAuthenticated()) {
            Utils.showAlert('You must login to access this page', 'warning');
            Utils.navigateTo('/login');
            return false;
        }
        return true;
    }

    // Get user profile data
    async getUserProfile() {
        try {
            const response = await Utils.apiRequest('/auth/me');
            return response.user;
        } catch (error) {
            console.error('Error fetching user profile:', error);
            // If token is invalid, logout user
            if (error.message.includes('token')) {
                this.handleLogout({ preventDefault: () => {} });
            }
            throw error;
        }
    }

    // Update user profile
    async updateProfile(profileData) {
        try {
            const response = await Utils.apiRequest('/auth/profile', {
                method: 'PUT',
                body: JSON.stringify(profileData)
            });
            
            // Update stored user data
            Utils.setCurrentUser(response.user);
            this.currentUser = response.user;
            
            return response.user;
        } catch (error) {
            throw error;
        }
    }

    // Change password
    async changePassword(currentPassword, newPassword) {
        try {
            const response = await Utils.apiRequest('/auth/change-password', {
                method: 'POST',
                body: JSON.stringify({
                    currentPassword,
                    newPassword
                })
            });
            
            return response;
        } catch (error) {
            throw error;
        }
    }

    // Delete account
    async deleteAccount(password) {
        try {
            const response = await Utils.apiRequest('/auth/delete-account', {
                method: 'DELETE',
                body: JSON.stringify({ password })
            });
            
            // Clear user data
            Utils.clearUserData();
            this.currentUser = null;
            this.token = null;
            
            return response;
        } catch (error) {
            throw error;
        }
    }
}

// Initialize authentication when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.auth = new Auth();
});

// Export for use in other files
window.Auth = Auth;
