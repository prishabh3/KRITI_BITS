// KRITI Dashboard - Data Management

// Storage key for localStorage
const STORAGE_KEY = 'kriti_dashboard_entries';

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
    initializeDashboard();
    setupEventListeners();
    loadEntries();
    updateStatistics();
});

// Initialize dashboard
function initializeDashboard() {
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
}

// Setup event listeners
function setupEventListeners() {
    const form = document.getElementById('entryForm');
    const cancelBtn = document.getElementById('cancelBtn');
    const exportBtn = document.getElementById('exportBtn');
    const deleteModal = document.getElementById('deleteModal');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

    // Form submission
    form.addEventListener('submit', handleFormSubmit);

    // Cancel edit
    cancelBtn.addEventListener('click', resetForm);

    // Export data
    exportBtn.addEventListener('click', exportData);

    // Delete modal
    cancelDeleteBtn.addEventListener('click', () => {
        deleteModal.classList.remove('show');
    });

    confirmDeleteBtn.addEventListener('click', confirmDelete);

    // Close modal on outside click
    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) {
            deleteModal.classList.remove('show');
        }
    });
}

// Handle form submission
function handleFormSubmit(e) {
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

    const entry = {
        id: entryId || Date.now().toString(),
        peopleCount,
        fundingAmount,
        description,
        date,
        createdAt: entryId ? getEntryById(entryId)?.createdAt || new Date().toISOString() : new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    const entries = getEntries();
    
    if (entryId) {
        // Update existing entry
        const index = entries.findIndex(e => e.id === entryId);
        if (index !== -1) {
            entries[index] = entry;
            showNotification('Entry updated successfully!', 'success');
        }
    } else {
        // Add new entry
        entries.push(entry);
        showNotification('Entry added successfully!', 'success');
    }

    saveEntries(entries);
    resetForm();
    loadEntries();
    updateStatistics();
}

// Get all entries from localStorage
function getEntries() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

// Get entry by ID
function getEntryById(id) {
    const entries = getEntries();
    return entries.find(e => e.id === id);
}

// Save entries to localStorage
function saveEntries(entries) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

// Load and display entries
function loadEntries() {
    const entries = getEntries();
    const entriesList = document.getElementById('entriesList');
    const emptyState = document.getElementById('emptyState');

    if (entries.length === 0) {
        entriesList.innerHTML = `
            <div class="text-center py-12 text-gray-500" id="emptyState">
                <i class="fas fa-inbox text-5xl mb-4"></i>
                <p class="text-lg">No entries yet. Add your first entry above!</p>
            </div>
        `;
        return;
    }

    // Sort entries by date (newest first)
    entries.sort((a, b) => new Date(b.date) - new Date(a.date));

    entriesList.innerHTML = entries.map(entry => createEntryCard(entry)).join('');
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
function editEntry(id) {
    const entry = getEntryById(id);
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
}

// Delete entry
function deleteEntry(id) {
    const entry = getEntryById(id);
    if (!entry) return;

    const deleteModal = document.getElementById('deleteModal');
    deleteModal.classList.add('show');
    deleteModal.dataset.entryId = id;
}

// Confirm delete
function confirmDelete() {
    const deleteModal = document.getElementById('deleteModal');
    const entryId = deleteModal.dataset.entryId;

    if (!entryId) return;

    const entries = getEntries();
    const filtered = entries.filter(e => e.id !== entryId);
    saveEntries(filtered);

    deleteModal.classList.remove('show');
    deleteModal.dataset.entryId = '';

    showNotification('Entry deleted successfully!', 'success');
    loadEntries();
    updateStatistics();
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
function updateStatistics() {
    const entries = getEntries();
    
    const totalPeople = entries.reduce((sum, entry) => sum + entry.peopleCount, 0);
    const totalFunding = entries.reduce((sum, entry) => sum + entry.fundingAmount, 0);
    const avgPerPerson = totalPeople > 0 ? totalFunding / totalPeople : 0;

    // Update counters directly (no animation on initial load)
    document.getElementById('totalPeople').textContent = totalPeople;
    document.getElementById('totalFunding').textContent = formatCurrency(totalFunding);
    document.getElementById('avgPerPerson').textContent = formatCurrency(avgPerPerson);
}

// Animate counter (currently not used, but kept for future enhancements)
function animateCounter(element, target, duration = 2000, isCurrency = false) {
    const currentText = element.textContent;
    const start = isCurrency 
        ? parseFloat(currentText.replace(/[₹,]/g, '')) || 0
        : parseFloat(currentText.replace(/[^0-9]/g, '')) || 0;
    const increment = (target - start) / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= target) || (increment < 0 && current <= target)) {
            element.textContent = isCurrency ? formatCurrency(target) : Math.round(target);
            clearInterval(timer);
        } else {
            element.textContent = isCurrency ? formatCurrency(current) : Math.round(current);
        }
    }, 16);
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
function exportData() {
    const entries = getEntries();
    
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
}

// Show notification
function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) {
        existing.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification fixed top-20 right-4 z-50 px-6 py-4 rounded-lg shadow-lg transform transition-all duration-300 ${
        type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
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
