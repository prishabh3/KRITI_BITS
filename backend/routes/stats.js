const express = require('express');
const db = require('../config/database');

const router = express.Router();

// Get aggregated statistics (public)
router.get('/', (req, res) => {
    db.all('SELECT * FROM entries', [], (err, rows) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: 'Server error' });
        }

        const entries = rows || [];
        const totalPeople = entries.reduce((sum, entry) => sum + entry.peopleCount, 0);
        const totalFunding = entries.reduce((sum, entry) => sum + entry.fundingAmount, 0);
        const avgPerPerson = totalPeople > 0 ? totalFunding / totalPeople : 0;

        res.json({
            totalPeople,
            totalFunding,
            avgPerPerson,
            totalEntries: entries.length
        });
    });
});

module.exports = router;
