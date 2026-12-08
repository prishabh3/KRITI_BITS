// KRITI Homepage Statistics - Display public stats from API

// Initialize statistics on homepage
document.addEventListener('DOMContentLoaded', () => {
    updateHomeStatistics();
});

// Update statistics on homepage
async function updateHomeStatistics() {
    const totalPeopleEl = document.getElementById('homeTotalPeople');
    const totalFundingEl = document.getElementById('homeTotalFunding');
    const avgPerPersonEl = document.getElementById('homeAvgPerPerson');

    try {
        const stats = await KritiAPI.getStats();

        if (totalPeopleEl) {
            animateCounter(totalPeopleEl, stats.totalPeople, false);
        }
        if (totalFundingEl) {
            animateCounter(totalFundingEl, stats.totalFunding, true);
        }
        if (avgPerPersonEl) {
            animateCounter(avgPerPersonEl, stats.avgPerPerson, true);
        }
    } catch (error) {
        console.error('Error loading statistics:', error);
        // Set to 0 if error
        if (totalPeopleEl) totalPeopleEl.textContent = '0';
        if (totalFundingEl) totalFundingEl.textContent = formatCurrency(0);
        if (avgPerPersonEl) avgPerPersonEl.textContent = formatCurrency(0);
    }
}

// Animate counter
function animateCounter(element, target, isCurrency = false) {
    const start = 0;
    const duration = 2000;
    const increment = target / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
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
