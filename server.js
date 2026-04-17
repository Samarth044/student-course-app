const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();

// In-memory user storage
let users = [];

// Middleware
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Set up EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Routes

// GET /login - Display login page
app.get('/login', (req, res) => {
  res.render('login');
});

// GET /register - Display register page
app.get('/register', (req, res) => {
  res.render('register');
});

// POST /register - Handle user registration
app.post('/register', (req, res) => {
  const { username, email, password, confirmPassword, fullName } = req.body;

  // Validation
  if (!username || !email || !password || !confirmPassword || !fullName) {
    return res.status(400).render('register', {
      error: 'All fields are required'
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).render('register', {
      error: 'Passwords do not match'
    });
  }

  // Check if user already exists
  if (users.find(u => u.email === email || u.username === username)) {
    return res.status(400).render('register', {
      error: 'User with this email or username already exists'
    });
  }

  // Store user
  users.push({
    id: users.length + 1,
    username,
    email,
    password,
    fullName,
    registeredOn: new Date().toLocaleDateString()
  });

  res.render('register', {
    success: 'Registration successful! Please log in.'
  });
});

// POST /login - Handle user login
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  // Validation
  if (!username || !password) {
    return res.status(400).render('login', {
      error: 'Username and password are required'
    });
  }

  // Find user
  const user = users.find(u => u.username === username && u.password === password);

  if (!user) {
    return res.status(401).render('login', {
      error: 'Invalid username or password'
    });
  }

  // Set session (in a real app, use express-session)
  // For demo purposes, we'll pass user info via redirect
  res.redirect(`/home?userId=${user.id}&username=${user.username}&email=${user.email}&name=${user.fullName}`);
});

// GET /home - Display home/dashboard page (after login)
app.get('/home', (req, res) => {
  const { userId, username, email, name } = req.query;

  // In a real app, verify session here
  if (!userId || !username) {
    return res.redirect('/login');
  }

  res.render('home', {
    userId,
    username,
    email,
    fullName: name
  });
});

// GET / - Redirect to login
app.get('/', (req, res) => {
  res.redirect('/login');
});

// Error handling for 404
app.use((req, res) => {
  res.status(404).render('404', {}, (err, html) => {
    if (err) {
      res.status(404).send('<h1>404 - Page Not Found</h1>');
    } else {
      res.send(html);
    }
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
