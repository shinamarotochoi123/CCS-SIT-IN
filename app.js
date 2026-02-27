const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User'); 
const app = express();

// 1. Database Connection
mongoose.connect('mongodb://127.0.0.1:27017/ccs_sitin_db')
    .then(() => console.log('Connected to Database!'))
    .catch(err => console.error('DB Connection Error:', err));

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// --- ROUTES ---

// FIX: Root Route (Redirects http://localhost:3000 to the login page)
app.get('/', (req, res) => {
    res.redirect('/login');
});

// Registration Page
app.get('/register', (req, res) => res.render('register'));

app.post('/register', async (req, res) => {
    try {
        const { idNumber, fullName, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ idNumber, fullName, password: hashedPassword });
        await newUser.save();
        res.redirect('/login');
    } catch (err) {
        res.send("Registration Error: " + err.message);
    }
});

// Login Page
app.get('/login', (req, res) => res.render('login'));

app.post('/login', async (req, res) => {
    const { idNumber, password } = req.body;
    const user = await User.findOne({ idNumber });
    
    if (user && await bcrypt.compare(password, user.password)) {
        // Redirect to Dashboard/Announcements upon success
        res.redirect('/dashboard');
    } else {
        res.send("Invalid ID Number or Password.");
    }
});

// Dashboard (Announcements Page)
app.get('/dashboard', (req, res) => {
    res.render('dashboard'); 
});

app.listen(3000, () => console.log('Server running at http://localhost:3000'));