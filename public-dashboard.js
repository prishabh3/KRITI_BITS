// KRITI Public Dashboard - Read-only view using Backend API

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
    loadEntries();
    updateStatistics();
});

// Load and display entries (read-only)
async function loadEntries() {
    const entriesList = document.getElementById('entriesList');

    if (!entriesList) return;

    try {
        const entries = await KritiAPI.getEntries();

        if (entries.length === 0) {
            entriesList.innerHTML = `
                <div class="text-center py-12 text-gray-500" id="emptyState">
                    <i class="fas fa-inbox text-5xl mb-4"></i>
                    <p class="text-lg">No initiatives recorded yet.</p>
                </div>
            `;
            return;
        }

        // Show only recent 10 entries
        const recentEntries = entries.slice(0, 10);

        entriesList.innerHTML = recentEntries.map(entry => createEntryCard(entry)).join('');
    } catch (error) {
        console.error('Error loading entries:', error);
        entriesList.innerHTML = `
            <div class="text-center py-12 text-red-500">
                <i class="fas fa-exclamation-triangle text-5xl mb-4"></i>
                <p class="text-lg">Failed to load initiatives. Please try again later.</p>
            </div>
        `;
    }
}

// Create entry card HTML (read-only, no edit/delete buttons)
function createEntryCard(entry) {
    const formattedDate = new Date(entry.date).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return `
        <div class="entry-card rounded-xl p-6" data-id="${entry.id}">
            <div class="flex items-start gap-4">
                <div class="w-12 h-12 rounded-lg stat-icon flex items-center justify-center flex-shrink-0">
                    <i class="fas fa-users text-white"></i>
                </div>
                <div class="flex-1">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-xl font-bold text-dark-brown font-['Playfair_Display']">
                            ${entry.peopleCount} ${entry.peopleCount === 1 ? 'Person' : 'People'} Helped
                        </h3>
                        <p class="text-sm text-gray-600">${formattedDate}</p>
                    </div>
                    <div class="mb-2">
                        <p class="text-2xl font-bold text-terracotta">
                            <i class="fas fa-rupee-sign mr-1"></i>${formatCurrency(entry.fundingAmount)}
                        </p>
                    </div>
                    ${entry.description ? `
                        <div>
                            <p class="text-gray-700 text-sm">${escapeHtml(entry.description)}</p>
                        </div>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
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
        console.error('Error loading statistics:', error);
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

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
