// KRITI API Service - Frontend API Integration

// API Configuration
const API_BASE_URL = window.location.origin + '/api';
const TOKEN_KEY = 'kriti_auth_token';

// Helper function to get auth token
function getAuthToken() {
    return localStorage.getItem(TOKEN_KEY);
}

// Helper function to set auth token
function setAuthToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
}

// Helper function to remove auth token
function removeAuthToken() {
    localStorage.removeItem(TOKEN_KEY);
}

// Helper function to make API requests
async function apiRequest(endpoint, options = {}) {
    const token = getAuthToken();

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    // Add authorization header if token exists
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || `HTTP error! status: ${response.status}`);
        }

        return data;
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    }
}

// ==================== Authentication APIs ====================

async function login(username, password) {
    const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
    });

    if (data.token) {
        setAuthToken(data.token);
    }

    return data;
}

async function logout() {
    const data = await apiRequest('/auth/logout', {
        method: 'POST'
    });

    removeAuthToken();
    return data;
}

async function verifyAuth() {
    try {
        const data = await apiRequest('/auth/verify');
        return data.valid;
    } catch (error) {
        removeAuthToken();
        return false;
    }
}

// ==================== Entries APIs ====================

async function getEntries() {
    return await apiRequest('/entries');
}

async function createEntry(entryData) {
    return await apiRequest('/entries', {
        method: 'POST',
        body: JSON.stringify(entryData)
    });
}

async function updateEntry(id, entryData) {
    return await apiRequest(`/entries/${id}`, {
        method: 'PUT',
        body: JSON.stringify(entryData)
    });
}

async function deleteEntry(id) {
    return await apiRequest(`/entries/${id}`, {
        method: 'DELETE'
    });
}

// ==================== Statistics APIs ====================

async function getStats() {
    return await apiRequest('/stats');
}

// ==================== Export API Functions ====================

window.KritiAPI = {
    // Auth
    login,
    logout,
    verifyAuth,
    getAuthToken,
    removeAuthToken,

    // Entries
    getEntries,
    createEntry,
    updateEntry,
    deleteEntry,

    // Stats
    getStats
};
