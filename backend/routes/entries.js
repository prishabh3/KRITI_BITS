const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all entries (public)
router.get('/', (req, res) => {
    db.all('SELECT * FROM entries ORDER BY date DESC', [], (err, rows) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: 'Server error' });
        }
        res.json(rows || []);
    });
});

// Create new entry (admin only)
router.post('/', authenticateToken, [
    body('peopleCount').isInt({ min: 1 }).withMessage('People count must be a positive integer'),
    body('fundingAmount').isFloat({ min: 0 }).withMessage('Funding amount must be a positive number'),
    body('description').optional().trim(),
    body('date').isISO8601().withMessage('Invalid date format')
], (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { peopleCount, fundingAmount, description, date } = req.body;
    const id = Date.now().toString();
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    db.run(
        'INSERT INTO entries (id, peopleCount, fundingAmount, description, date, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [id, peopleCount, fundingAmount, description || '', date, createdAt, updatedAt],
        function (err) {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ error: 'Server error' });
            }

            res.status(201).json({
                message: 'Entry created successfully',
                entry: {
                    id,
                    peopleCount,
                    fundingAmount,
                    description: description || '',
                    date,
                    createdAt,
                    updatedAt
                }
            });
        }
    );
});

// Update entry (admin only)
router.put('/:id', authenticateToken, [
    body('peopleCount').isInt({ min: 1 }).withMessage('People count must be a positive integer'),
    body('fundingAmount').isFloat({ min: 0 }).withMessage('Funding amount must be a positive number'),
    body('description').optional().trim(),
    body('date').isISO8601().withMessage('Invalid date format')
], (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { peopleCount, fundingAmount, description, date } = req.body;
    const updatedAt = new Date().toISOString();

    // First check if entry exists
    db.get('SELECT * FROM entries WHERE id = ?', [id], (err, row) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: 'Server error' });
        }

        if (!row) {
            return res.status(404).json({ error: 'Entry not found' });
        }

        // Update entry
        db.run(
            'UPDATE entries SET peopleCount = ?, fundingAmount = ?, description = ?, date = ?, updatedAt = ? WHERE id = ?',
            [peopleCount, fundingAmount, description || '', date, updatedAt, id],
            function (err) {
                if (err) {
                    console.error('Database error:', err);
                    return res.status(500).json({ error: 'Server error' });
                }

                res.json({
                    message: 'Entry updated successfully',
                    entry: {
                        id,
                        peopleCount,
                        fundingAmount,
                        description: description || '',
                        date,
                        createdAt: row.createdAt,
                        updatedAt
                    }
                });
            }
        );
    });
});

// Delete entry (admin only)
router.delete('/:id', authenticateToken, (req, res) => {
    const { id } = req.params;

    // First check if entry exists
    db.get('SELECT * FROM entries WHERE id = ?', [id], (err, row) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: 'Server error' });
        }

        if (!row) {
            return res.status(404).json({ error: 'Entry not found' });
        }

        // Delete entry
        db.run('DELETE FROM entries WHERE id = ?', [id], function (err) {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ error: 'Server error' });
            }

            res.json({ message: 'Entry deleted successfully' });
        });
    });
});

module.exports = router;
