// KRITI Admin Panel - Data Management with Backend API

// Check if user is logged in
async function checkAuth() {
    const isAuthenticated = await KritiAPI.verifyAuth();
    if (isAuthenticated) {
        showAdminPanel();
    } else {
        showLoginScreen();
    }
}

// Show login screen
function showLoginScreen() {
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('adminPanel').classList.remove('active');
}

// Show admin panel
function showAdminPanel() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminPanel').classList.add('active');
    initializeDashboard();
    setupAdminEventListeners();
    loadEntries();
    updateStatistics();
}

// Initialize dashboard
function initializeDashboard() {
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('date');
    if (dateInput) {
        dateInput.value = today;
    }
}

// Setup admin panel event listeners (for authenticated users)
function setupAdminEventListeners() {
    const logoutBtn = document.getElementById('logoutBtn');
    const form = document.getElementById('entryForm');
    const cancelBtn = document.getElementById('cancelBtn');
    const exportBtn = document.getElementById('exportBtn');
    const deleteModal = document.getElementById('deleteModal');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

    // Logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // Form submission
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }

    // Cancel edit
    if (cancelBtn) {
        cancelBtn.addEventListener('click', resetForm);
    }

    // Export data
    if (exportBtn) {
        exportBtn.addEventListener('click', exportData);
    }

    // Delete modal
    if (cancelDeleteBtn) {
        cancelDeleteBtn.addEventListener('click', () => {
            deleteModal.classList.remove('show');
        });
    }

    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', confirmDelete);
    }

    // Close modal on outside click
    if (deleteModal) {
        deleteModal.addEventListener('click', (e) => {
            if (e.target === deleteModal) {
                deleteModal.classList.remove('show');
            }
        });
    }
}

// Setup login form event listener (called on page load)
function setupLoginEventListener() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    e.stopPropagation();

    const usernameInput = document.getElementById('adminUsername');
    const passwordInput = document.getElementById('password');
    const username = usernameInput ? usernameInput.value.trim() : 'admin';
    const password = passwordInput.value.trim();
    const errorDiv = document.getElementById('loginError');

    // Check if password is empty
    if (!password) {
        if (errorDiv) {
            errorDiv.textContent = 'Please enter a password.';
            errorDiv.classList.remove('hidden');
        }
        return;
    }

    try {
        const result = await KritiAPI.login(username, password);
        showAdminPanel();
        passwordInput.value = '';
        if (errorDiv) {
            errorDiv.classList.add('hidden');
        }
        showNotification('Login successful!', 'success');
    } catch (error) {
        if (errorDiv) {
            errorDiv.textContent = error.message || 'Invalid credentials. Please try again.';
            errorDiv.classList.remove('hidden');
        }
        passwordInput.value = '';
    }
}

// Handle logout
async function handleLogout() {
    try {
        await KritiAPI.logout();
        showLoginScreen();
        showNotification('Logged out successfully', 'success');
    } catch (error) {
        console.error('Logout error:', error);
        // Still logout on frontend even if API call fails
        KritiAPI.removeAuthToken();
        showLoginScreen();
    }
}

// Handle form submission
async function handleFormSubmit(e) {
    e.preventDefault();

    const entryId = document.getElementById('entryId').value;
    const peopleCount = parseInt(document.getElementById('peopleCount').value);
    const fundingAmount = parseFloat(document.getElementById('fundingAmount').value);
    const description = document.getElementById('description').value.trim();
    const date = document.getElementById('date').value;

    if (peopleCount <= 0 || fundingAmount < 0) {
        showNotification('Please enter valid numbers', 'error');
        return;
    }

    const entryData = {
        peopleCount,
        fundingAmount,
        description,
        date
    };

    try {
        if (entryId) {
            // Update existing entry
            await KritiAPI.updateEntry(entryId, entryData);
            showNotification('Entry updated successfully!', 'success');
        } else {
            // Add new entry
            await KritiAPI.createEntry(entryData);
            showNotification('Entry added successfully!', 'success');
        }

        resetForm();
        await loadEntries();
        await updateStatistics();
    } catch (error) {
        console.error('Form submission error:', error);
        showNotification(error.message || 'Failed to save entry', 'error');
    }
}

// Load and display entries
async function loadEntries() {
    const entriesList = document.getElementById('entriesList');

    if (!entriesList) return;

    try {
        const entries = await KritiAPI.getEntries();

        if (entries.length === 0) {
            entriesList.innerHTML = `
                <div class="text-center py-12 text-gray-500" id="emptyState">
                    <i class="fas fa-inbox text-5xl mb-4"></i>
                    <p class="text-lg">No entries yet. Add your first entry above!</p>
                </div>
            `;
            return;
        }

        entriesList.innerHTML = entries.map(entry => createEntryCard(entry)).join('');
    } catch (error) {
        console.error('Error loading entries:', error);
        entriesList.innerHTML = `
            <div class="text-center py-12 text-red-500">
                <i class="fas fa-exclamation-triangle text-5xl mb-4"></i>
                <p class="text-lg">Failed to load entries. Please try again.</p>
            </div>
        `;
    }
}

// Create entry card HTML
function createEntryCard(entry) {
    const formattedDate = new Date(entry.date).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return `
        <div class="entry-card rounded-xl p-6" data-id="${entry.id}">
            <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div class="flex-1">
                    <div class="flex items-center gap-4 mb-3">
                        <div class="w-12 h-12 rounded-lg stat-icon flex items-center justify-center">
                            <i class="fas fa-users text-white"></i>
                        </div>
                        <div>
                            <h3 class="text-xl font-bold text-dark-brown font-['Playfair_Display']">
                                ${entry.peopleCount} ${entry.peopleCount === 1 ? 'Person' : 'People'} Helped
                            </h3>
                            <p class="text-sm text-gray-600">${formattedDate}</p>
                        </div>
                    </div>
                    <div class="ml-16 mb-3">
                        <p class="text-2xl font-bold text-terracotta">
                            <i class="fas fa-rupee-sign mr-1"></i>${formatCurrency(entry.fundingAmount)}
                        </p>
                    </div>
                    ${entry.description ? `
                        <div class="ml-16">
                            <p class="text-gray-700 text-sm">${escapeHtml(entry.description)}</p>
                        </div>
                    ` : ''}
                </div>
                <div class="flex gap-2 md:flex-col">
                    <button onclick="editEntry('${entry.id}')" 
                        class="btn-edit px-4 py-2 rounded-lg font-semibold text-white text-sm">
                        <i class="fas fa-edit mr-1"></i>Edit
                    </button>
                    <button onclick="deleteEntry('${entry.id}')" 
                        class="btn-danger px-4 py-2 rounded-lg font-semibold text-white text-sm">
                        <i class="fas fa-trash mr-1"></i>Delete
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Edit entry
async function editEntry(id) {
    try {
        const entries = await KritiAPI.getEntries();
        const entry = entries.find(e => e.id === id);

        if (!entry) return;

        document.getElementById('entryId').value = entry.id;
        document.getElementById('peopleCount').value = entry.peopleCount;
        document.getElementById('fundingAmount').value = entry.fundingAmount;
        document.getElementById('description').value = entry.description || '';
        document.getElementById('date').value = entry.date;
        document.getElementById('formTitle').textContent = 'Edit Entry';
        document.getElementById('submitBtnText').textContent = 'Update Entry';
        document.getElementById('cancelBtn').classList.remove('hidden');

        // Scroll to form
        document.getElementById('entryForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) {
        console.error('Error loading entry for edit:', error);
        showNotification('Failed to load entry', 'error');
    }
}

// Delete entry
function deleteEntry(id) {
    const deleteModal = document.getElementById('deleteModal');
    deleteModal.classList.add('show');
    deleteModal.dataset.entryId = id;
}

// Confirm delete
async function confirmDelete() {
    const deleteModal = document.getElementById('deleteModal');
    const entryId = deleteModal.dataset.entryId;

    if (!entryId) return;

    try {
        await KritiAPI.deleteEntry(entryId);
        deleteModal.classList.remove('show');
        deleteModal.dataset.entryId = '';
        showNotification('Entry deleted successfully!', 'success');
        await loadEntries();
        await updateStatistics();
    } catch (error) {
        console.error('Delete error:', error);
        showNotification(error.message || 'Failed to delete entry', 'error');
    }
}

// Reset form
function resetForm() {
    document.getElementById('entryForm').reset();
    document.getElementById('entryId').value = '';
    document.getElementById('formTitle').textContent = 'Add New Entry';
    document.getElementById('submitBtnText').textContent = 'Add Entry';
    document.getElementById('cancelBtn').classList.add('hidden');

    // Reset date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
}

// Update statistics
async function updateStatistics() {
    try {
        const stats = await KritiAPI.getStats();

        const totalPeopleEl = document.getElementById('totalPeople');
        const totalFundingEl = document.getElementById('totalFunding');
        const avgPerPersonEl = document.getElementById('avgPerPerson');

        if (totalPeopleEl) totalPeopleEl.textContent = stats.totalPeople;
        if (totalFundingEl) totalFundingEl.textContent = formatCurrency(stats.totalFunding);
        if (avgPerPersonEl) avgPerPersonEl.textContent = formatCurrency(stats.avgPerPerson);
    } catch (error) {
        console.error('Error updating statistics:', error);
    }
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(amount);
}

// Export data
async function exportData() {
    try {
        const entries = await KritiAPI.getEntries();

        if (entries.length === 0) {
            showNotification('No data to export', 'error');
            return;
        }

        // Create CSV content
        const headers = ['Date', 'People Helped', 'Funding Amount (₹)', 'Description'];
        const rows = entries.map(entry => [
            new Date(entry.date).toLocaleDateString('en-IN'),
            entry.peopleCount,
            entry.fundingAmount,
            entry.description || ''
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        // Create blob and download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.setAttribute('href', url);
        link.setAttribute('download', `kriti_dashboard_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showNotification('Data exported successfully!', 'success');
    } catch (error) {
        console.error('Export error:', error);
        showNotification('Failed to export data', 'error');
    }
}

// Show notification
function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) {
        existing.remove();
    }

    const notification = document.createElement('div');
    notification.className = `notification fixed top-20 right-4 z-50 px-6 py-4 rounded-lg shadow-lg transform transition-all duration-300 ${type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`;
    notification.textContent = message;

    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);

    // Remove after 5 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 5000);
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make functions globally available
window.editEntry = editEntry;
window.deleteEntry = deleteEntry;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Setup login form listener FIRST, before checking auth
    setupLoginEventListener();
    // Then check authentication
    checkAuth();
});

async function checkAuth() {
    const isAuthenticated = await KritiAPI.verifyAuth();
    if (isAuthenticated) {
        showAdminPanel();
    } else {
        showLoginScreen();
    }
}

// Show login screen
function showLoginScreen() {
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('adminPanel').classList.remove('active');
}

// Show admin panel
function showAdminPanel() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminPanel').classList.add('active');
    initializeDashboard();
    setupEventListeners();
    loadEntries();
    updateStatistics();
}

// Initialize dashboard
function initializeDashboard() {
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('date');
    if (dateInput) {
        dateInput.value = today;
    }
}

// Setup event listeners
function setupEventListeners() {
    const loginForm = document.getElementById('loginForm');
    const logoutBtn = document.getElementById('logoutBtn');
    const form = document.getElementById('entryForm');
    const cancelBtn = document.getElementById('cancelBtn');
    const exportBtn = document.getElementById('exportBtn');
    const deleteModal = document.getElementById('deleteModal');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

    // Login form
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // Form submission
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }

    // Cancel edit
    if (cancelBtn) {
        cancelBtn.addEventListener('click', resetForm);
    }

    // Export data
    if (exportBtn) {
        exportBtn.addEventListener('click', exportData);
    }

    // Delete modal
    if (cancelDeleteBtn) {
        cancelDeleteBtn.addEventListener('click', () => {
            deleteModal.classList.remove('show');
        });
    }

    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', confirmDelete);
    }

    // Close modal on outside click
    if (deleteModal) {
        deleteModal.addEventListener('click', (e) => {
            if (e.target === deleteModal) {
                deleteModal.classList.remove('show');
            }
        });
    }
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    e.stopPropagation();

    const usernameInput = document.getElementById('adminUsername');
    const passwordInput = document.getElementById('password');
    const username = usernameInput ? usernameInput.value.trim() : 'admin';
    const password = passwordInput.value.trim();
    const errorDiv = document.getElementById('loginError');

    // Check if password is empty
    if (!password) {
        if (errorDiv) {
            errorDiv.textContent = 'Please enter a password.';
            errorDiv.classList.remove('hidden');
        }
        return;
    }

    try {
        const result = await KritiAPI.login(username, password);
        showAdminPanel();
        passwordInput.value = '';
        if (errorDiv) {
            errorDiv.classList.add('hidden');
        }
        showNotification('Login successful!', 'success');
    } catch (error) {
        if (errorDiv) {
            errorDiv.textContent = error.message || 'Invalid credentials. Please try again.';
            errorDiv.classList.remove('hidden');
        }
        passwordInput.value = '';
    }
}

// Handle logout
async function handleLogout() {
    try {
        await KritiAPI.logout();
        showLoginScreen();
        showNotification('Logged out successfully', 'success');
    } catch (error) {
        console.error('Logout error:', error);
        // Still logout on frontend even if API call fails
        KritiAPI.removeAuthToken();
        showLoginScreen();
    }
}

// Handle form submission
async function handleFormSubmit(e) {
    e.preventDefault();

    const entryId = document.getElementById('entryId').value;
    const peopleCount = parseInt(document.getElementById('peopleCount').value);
    const fundingAmount = parseFloat(document.getElementById('fundingAmount').value);
    const description = document.getElementById('description').value.trim();
    const date = document.getElementById('date').value;

    if (peopleCount <= 0 || fundingAmount < 0) {
        showNotification('Please enter valid numbers', 'error');
        return;
    }

    const entryData = {
        peopleCount,
        fundingAmount,
        description,
        date
    };

    try {
        if (entryId) {
            // Update existing entry
            await KritiAPI.updateEntry(entryId, entryData);
            showNotification('Entry updated successfully!', 'success');
        } else {
            // Add new entry
            await KritiAPI.createEntry(entryData);
            showNotification('Entry added successfully!', 'success');
        }

        resetForm();
        await loadEntries();
        await updateStatistics();
    } catch (error) {
        console.error('Form submission error:', error);
        showNotification(error.message || 'Failed to save entry', 'error');
    }
}

// Load and display entries
async function loadEntries() {
    const entriesList = document.getElementById('entriesList');

    if (!entriesList) return;

    try {
        const entries = await KritiAPI.getEntries();

        if (entries.length === 0) {
            entriesList.innerHTML = `
                <div class="text-center py-12 text-gray-500" id="emptyState">
                    <i class="fas fa-inbox text-5xl mb-4"></i>
                    <p class="text-lg">No entries yet. Add your first entry above!</p>
                </div>
            `;
            return;
        }

        entriesList.innerHTML = entries.map(entry => createEntryCard(entry)).join('');
    } catch (error) {
        console.error('Error loading entries:', error);
        entriesList.innerHTML = `
            <div class="text-center py-12 text-red-500">
                <i class="fas fa-exclamation-triangle text-5xl mb-4"></i>
                <p class="text-lg">Failed to load entries. Please try again.</p>
            </div>
        `;
    }
}

// Create entry card HTML
function createEntryCard(entry) {
    const formattedDate = new Date(entry.date).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return `
        <div class="entry-card rounded-xl p-6" data-id="${entry.id}">
            <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div class="flex-1">
                    <div class="flex items-center gap-4 mb-3">
                        <div class="w-12 h-12 rounded-lg stat-icon flex items-center justify-center">
                            <i class="fas fa-users text-white"></i>
                        </div>
                        <div>
                            <h3 class="text-xl font-bold text-dark-brown font-['Playfair_Display']">
                                ${entry.peopleCount} ${entry.peopleCount === 1 ? 'Person' : 'People'} Helped
                            </h3>
                            <p class="text-sm text-gray-600">${formattedDate}</p>
                        </div>
                    </div>
                    <div class="ml-16 mb-3">
                        <p class="text-2xl font-bold text-terracotta">
                            <i class="fas fa-rupee-sign mr-1"></i>${formatCurrency(entry.fundingAmount)}
                        </p>
                    </div>
                    ${entry.description ? `
                        <div class="ml-16">
                            <p class="text-gray-700 text-sm">${escapeHtml(entry.description)}</p>
                        </div>
                    ` : ''}
                </div>
                <div class="flex gap-2 md:flex-col">
                    <button onclick="editEntry('${entry.id}')" 
                        class="btn-edit px-4 py-2 rounded-lg font-semibold text-white text-sm">
                        <i class="fas fa-edit mr-1"></i>Edit
                    </button>
                    <button onclick="deleteEntry('${entry.id}')" 
                        class="btn-danger px-4 py-2 rounded-lg font-semibold text-white text-sm">
                        <i class="fas fa-trash mr-1"></i>Delete
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Edit entry
async function editEntry(id) {
    try {
        const entries = await KritiAPI.getEntries();
        const entry = entries.find(e => e.id === id);

        if (!entry) return;

        document.getElementById('entryId').value = entry.id;
        document.getElementById('peopleCount').value = entry.peopleCount;
        document.getElementById('fundingAmount').value = entry.fundingAmount;
        document.getElementById('description').value = entry.description || '';
        document.getElementById('date').value = entry.date;
        document.getElementById('formTitle').textContent = 'Edit Entry';
        document.getElementById('submitBtnText').textContent = 'Update Entry';
        document.getElementById('cancelBtn').classList.remove('hidden');

        // Scroll to form
        document.getElementById('entryForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) {
        console.error('Error loading entry for edit:', error);
        showNotification('Failed to load entry', 'error');
    }
}

// Delete entry
function deleteEntry(id) {
    const deleteModal = document.getElementById('deleteModal');
    deleteModal.classList.add('show');
    deleteModal.dataset.entryId = id;
}

// Confirm delete
async function confirmDelete() {
    const deleteModal = document.getElementById('deleteModal');
    const entryId = deleteModal.dataset.entryId;

    if (!entryId) return;

    try {
        await KritiAPI.deleteEntry(entryId);
        deleteModal.classList.remove('show');
        deleteModal.dataset.entryId = '';
        showNotification('Entry deleted successfully!', 'success');
        await loadEntries();
        await updateStatistics();
    } catch (error) {
        console.error('Delete error:', error);
        showNotification(error.message || 'Failed to delete entry', 'error');
    }
}

// Reset form
function resetForm() {
    document.getElementById('entryForm').reset();
    document.getElementById('entryId').value = '';
    document.getElementById('formTitle').textContent = 'Add New Entry';
    document.getElementById('submitBtnText').textContent = 'Add Entry';
    document.getElementById('cancelBtn').classList.add('hidden');

    // Reset date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
}

// Update statistics
async function updateStatistics() {
    try {
        const stats = await KritiAPI.getStats();

        const totalPeopleEl = document.getElementById('totalPeople');
        const totalFundingEl = document.getElementById('totalFunding');
        const avgPerPersonEl = document.getElementById('avgPerPerson');

        if (totalPeopleEl) totalPeopleEl.textContent = stats.totalPeople;
        if (totalFundingEl) totalFundingEl.textContent = formatCurrency(stats.totalFunding);
        if (avgPerPersonEl) avgPerPersonEl.textContent = formatCurrency(stats.avgPerPerson);
    } catch (error) {
        console.error('Error updating statistics:', error);
    }
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(amount);
}

// Export data
async function exportData() {
    try {
        const entries = await KritiAPI.getEntries();

        if (entries.length === 0) {
            showNotification('No data to export', 'error');
            return;
        }

        // Create CSV content
        const headers = ['Date', 'People Helped', 'Funding Amount (₹)', 'Description'];
        const rows = entries.map(entry => [
            new Date(entry.date).toLocaleDateString('en-IN'),
            entry.peopleCount,
            entry.fundingAmount,
            entry.description || ''
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        // Create blob and download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.setAttribute('href', url);
        link.setAttribute('download', `kriti_dashboard_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showNotification('Data exported successfully!', 'success');
    } catch (error) {
        console.error('Export error:', error);
        showNotification('Failed to export data', 'error');
    }
}

// Show notification
function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) {
        existing.remove();
    }

    const notification = document.createElement('div');
    notification.className = `notification fixed top-20 right-4 z-50 px-6 py-4 rounded-lg shadow-lg transform transition-all duration-300 ${type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`;
    notification.textContent = message;

    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);

    // Remove after 5 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 5000);
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make functions globally available
window.editEntry = editEntry;
window.deleteEntry = deleteEntry;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
});
