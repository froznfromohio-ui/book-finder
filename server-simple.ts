import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { MockDataStore } from './services/mockData.js';

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:3000', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(express.json());

// Initialize mock data store
const mockStore = MockDataStore.getInstance();

console.log('🔍 MockStore data:', mockStore.getData());

// Routes
app.get('/api/initial-data', (req, res) => {
  try {
    const data = mockStore.getData();
    console.log('📦 Returning data:', data);
    res.json(data);
  } catch (error) {
    console.error('Error fetching initial data:', error);
    res.status(500).json({ error: 'Failed to fetch initial data' });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { role, credentials } = req.body;
    const { user, pass } = credentials;
    
    if (role === 'reader') {
      const reader = mockStore.findUserByEmail(user, 'reader');
      if (reader) {
        // Simple password check for demo
        if (pass === 'password123') {
          res.json({ success: true, user: reader });
        } else {
          res.json({ success: false, message: 'Invalid credentials' });
        }
      } else {
        res.json({ success: false, message: 'User not found' });
      }
    } else {
      const librarian = mockStore.findUserByEmail(user, 'librarian');
      if (librarian) {
        // Simple password check for demo
        if (pass === 'admin123') {
          res.json({ success: true, user: librarian });
        } else {
          res.json({ success: false, message: 'Invalid credentials' });
        }
      } else {
        res.json({ success: false, message: 'User not found' });
      }
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/api/auth/signup', (req, res) => {
  try {
    const { credentials } = req.body;
    const { user, pass, email } = credentials;
    
    // Simple username/password validation
    if (pass.length < 6) {
      return res.json({ success: false, message: 'Password must be at least 6 characters' });
    }
    
    // Create mock reader
    const newReader = {
      username: user,
      email: email,
      passwordHash: 'hashed_' + pass,
      provider: 'local' as const,
      role: 'reader' as const
    };
    
    const reader = mockStore.createReader(newReader);
    res.json({ success: true, reader, message: 'Account created successfully' });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Signup failed' });
  }
});

app.post('/api/books', (req, res) => {
  try {
    const { book } = req.body;
    const newBook = mockStore.createBook(book);
    res.json({ success: true, book: newBook });
  } catch (error) {
    console.error('Add book error:', error);
    res.status(500).json({ error: 'Failed to add book' });
  }
});

app.post('/api/checkout', (req, res) => {
  try {
    const { bookSerialNumber, readerId } = req.body;
    const record = mockStore.checkoutBook(bookSerialNumber, readerId);
    res.json(record);
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ error: 'Failed to checkout book' });
  }
});

app.post('/api/return', (req, res) => {
  try {
    const { bookSerialNumber, readerId } = req.body;
    const result = mockStore.returnBook(bookSerialNumber, readerId);
    res.json(result);
  } catch (error) {
    console.error('Return book error:', error);
    res.status(500).json({ error: 'Failed to return book' });
  }
});

// Simple AI search endpoint
app.post('/api/search', (req, res) => {
  try {
    const { query, books } = req.body;
    
    // Simple mock search - in real app this would use Gemini AI
    const matchingBooks = books.filter((book: any) => 
      book.title.toLowerCase().includes(query.toLowerCase()) ||
      book.author.toLowerCase().includes(query.toLowerCase()) ||
      book.description.toLowerCase().includes(query.toLowerCase())
    );
    
    res.json({
      success: true,
      data: matchingBooks.map((book: any) => book.serialNumber)
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Failed to search books' });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📚 Library Management System API ready (Mock Data Mode)`);
  console.log(`📝 Test credentials:`);
  console.log(`   Reader: john@example.com / password123`);
  console.log(`   Admin: admin@library.com / admin123`);
});

export default app;