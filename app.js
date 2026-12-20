const express = require('express');
const mysql   = require('mysql2');
const path    = require('path');
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
// Database settings come from environment variables (see .env.example).
const db = mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME     || 'fragrance_store'
});
db.connect(err => {
    if (err) {
        console.error('Could not connect to MySQL:', err.message);
        process.exit(1); 
    }
    console.log('Connected to MySQL!');
});
function query(res, sql, params = []) {
    db.query(sql, params, (err, rows) => {
        if (err) {
            console.error('DB error:', err.message);
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
}
function toProductId(id) {
    const num = Number(id);
    return num > 0 ? num : null;
}
app.get('/api/cart', (req, res) => {
    query(res, 'SELECT * FROM cart');
});
app.post('/api/cart', (req, res) => {
    const { id, name, price } = req.body;
    query(res,
        'INSERT INTO cart (product_id, product_name, price) VALUES (?, ?, ?)',
        [toProductId(id), name, price]
    );
});
app.delete('/api/cart/clear', (req, res) => {
    db.query('DELETE FROM cart', err => {
        if (err) return res.status(500).json({ error: err.message });

        db.query('DELETE FROM custom_perfumes', err2 => {
            if (err2) return res.status(500).json({ error: err2.message });
            res.json({ message: 'Cart cleared.' });
        });
    });
});
app.delete('/api/cart/:id', (req, res) => {
    query(res, 'DELETE FROM cart WHERE id = ?', [req.params.id]);
});
app.get('/api/wishlist', (req, res) => {
    query(res, 'SELECT * FROM wishlist');
});
app.post('/api/wishlist', (req, res) => {
    const { id, name, price } = req.body;
    query(res,
        'INSERT INTO wishlist (product_id, product_name, price) VALUES (?, ?, ?)',
        [toProductId(id), name, price]
    );
});
app.delete('/api/wishlist/:id', (req, res) => {
    query(res, 'DELETE FROM wishlist WHERE id = ?', [req.params.id]);
});
app.get('/api/custom', (req, res) => {
    query(res, 'SELECT * FROM custom_perfumes');
});
app.post('/api/custom', (req, res) => {
    const { name, size, top_note, heart_note, base_note, price } = req.body;
    query(res,
        'INSERT INTO custom_perfumes (name, size, top_note, heart_note, base_note, price) VALUES (?, ?, ?, ?, ?, ?)',
        [name, size, top_note, heart_note, base_note, price]
    );
});
app.delete('/api/custom/:id', (req, res) => {
    query(res, 'DELETE FROM custom_perfumes WHERE id = ?', [req.params.id]);
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});