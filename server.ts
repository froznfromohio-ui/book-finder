import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import connectDB from './services/db.js';
import * as libraryService from './services/libraryService.js';
import { findBooksWithGemini } from './services/geminiService.js';
import logger from './services/logging.js';
import { MockDataStore } from './services/mockData.js';

// Load environment variables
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

// Connect to database (with fallback to mock data)
try {
  connectDB();
} catch (error) {
  console.log('MongoDB not available, using mock data for development');
}

// Routes

// Get initial data
app.get('/api/initial-data', async (req, res) => {
  try {
    const data = await libraryService.getInitialData();
    res.json(data);
  } catch (error) {
    logger.error('Error fetching initial data:', error);
    res.status(500).json({ error: 'Failed to fetch initial data' });
  }
});

// Authentication routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { role, credentials } = req.body;
    const result = await libraryService.authenticateUser(role, credentials);
    res.json(result);
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/api/auth/signup', async (req, res) => {
  try {
    const { credentials } = req.body;
    const result = await libraryService.createReaderAccount(credentials);
    res.json(result);
  } catch (error) {
    logger.error('Signup error:', error);
    res.status(500).json({ error: 'Signup failed' });
  }
});

// Google OAuth routes
app.post('/api/auth/google', async (req, res) => {
  try {
    const { tokenId } = req.body;
    const result = await libraryService.authenticateWithGoogle(tokenId);
    res.json(result);
  } catch (error) {
    logger.error('Google auth error:', error);
    res.status(500).json({ error: 'Google authentication failed' });
  }
});

app.post('/api/auth/google/callback', async (req, res) => {
  try {
    const { credential } = req.body;
    const result = await libraryService.handleGoogleCallback(credential);
    res.json(result);
  } catch (error) {
    logger.error('Google callback error:', error);
    res.status(500).json({ error: 'Google callback failed' });
  }
});

app.post('/api/auth/google/librarian', async (req, res) => {
  try {
    const { tokenId } = req.body;
    const result = await libraryService.authenticateGoogleLibrarian(tokenId);
    res.json(result);
  } catch (error) {
    logger.error('Google librarian auth error:', error);
    res.status(500).json({ error: 'Google librarian authentication failed' });
  }
});

// Apple OAuth routes (for future implementation)
app.post('/api/auth/apple', async (req, res) => {
  try {
    // Placeholder for Apple OAuth implementation
    res.status(501).json({ error: 'Apple OAuth not implemented yet' });
  } catch (error) {
    logger.error('Apple auth error:', error);
    res.status(500).json({ error: 'Apple authentication not available' });
  }
});

// Social auth routes
app.get('/api/auth/social/librarian/:email', async (req, res) => {
  try {
    const { email } = req.params;
    const librarian = await libraryService.findLibrarianByEmail(email);
    res.json({ exists: !!librarian, librarian });
  } catch (error) {
    logger.error('Social auth librarian error:', error);
    res.status(500).json({ error: 'Failed to check librarian' });
  }
});

app.get('/api/auth/social/reader/:email', async (req, res) => {
  try {
    const { email } = req.params;
    const reader = await libraryService.findReaderByEmail(email);
    res.json({ exists: !!reader, reader });
  } catch (error) {
    logger.error('Social auth reader error:', error);
    res.status(500).json({ error: 'Failed to check reader' });
  }
});

app.post('/api/auth/social/signup', async (req, res) => {
  try {
    const { data } = req.body;
    const result = await libraryService.createSocialReader(data);
    res.json(result);
  } catch (error) {
    logger.error('Social signup error:', error);
    res.status(500).json({ error: 'Social signup failed' });
  }
});

// Password recovery routes
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const result = await libraryService.initiatePasswordRecovery(email);
    res.json(result);
  } catch (error) {
    logger.error('Forgot password error:', error);
    res.status(500).json({ error: 'Failed to initiate password recovery' });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, newPass } = req.body;
    const result = await libraryService.resetPassword(token, newPass);
    res.json(result);
  } catch (error) {
    logger.error('Reset password error:', error);
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

app.post('/api/auth/forgot-username', async (req, res) => {
  try {
    const { email } = req.body;
    const result = await libraryService.forgotUsername(email);
    res.json(result);
  } catch (error) {
    logger.error('Forgot username error:', error);
    res.status(500).json({ error: 'Failed to recover username' });
  }
});

// Librarian request routes
app.post('/api/librarian/request', async (req, res) => {
  try {
    const { request } = req.body;
    const result = await libraryService.addPendingLibrarian(request);
    res.json({ success: true, request: result });
  } catch (error) {
    logger.error('Librarian request error:', error);
    res.status(500).json({ error: 'Failed to submit librarian request' });
  }
});

app.post('/api/librarian/approve', async (req, res) => {
  try {
    const { email } = req.body;
    const result = await libraryService.approveLibrarianRequest(email);
    res.json(result);
  } catch (error) {
    logger.error('Approve librarian error:', error);
    res.status(500).json({ error: 'Failed to approve librarian' });
  }
});

app.post('/api/librarian/deny', async (req, res) => {
  try {
    const { email } = req.body;
    const result = await libraryService.denyLibrarianRequest(email);
    res.json(result);
  } catch (error) {
    logger.error('Deny librarian error:', error);
    res.status(500).json({ error: 'Failed to deny librarian' });
  }
});

// Book management routes
app.post('/api/books', async (req, res) => {
  try {
    const { book } = req.body;
    const result = await libraryService.addBook(book);
    res.json(result);
  } catch (error) {
    logger.error('Add book error:', error);
    res.status(500).json({ error: 'Failed to add book' });
  }
});

app.post('/api/books/import', async (req, res) => {
  try {
    const { books } = req.body;
    const result = await libraryService.importBooks(books);
    res.json(result);
  } catch (error) {
    logger.error('Import books error:', error);
    res.status(500).json({ error: 'Failed to import books' });
  }
});

// Checkout routes
app.post('/api/checkout', async (req, res) => {
  try {
    const { bookSerialNumber, readerId } = req.body;
    const record = await libraryService.checkoutBook(bookSerialNumber, readerId);
    res.json(record);
  } catch (error) {
    logger.error('Checkout error:', error);
    res.status(500).json({ error: 'Failed to checkout book' });
  }
});

app.post('/api/return', async (req, res) => {
  try {
    const { bookSerialNumber, readerId, password } = req.body;
    const result = await libraryService.returnBook(bookSerialNumber, readerId, password);
    res.json(result);
  } catch (error) {
    logger.error('Return book error:', error);
    res.status(500).json({ error: 'Failed to return book' });
  }
});

// Invite librarian route
app.post('/api/librarians/invite', async (req, res) => {
  try {
    const { data } = req.body;
    const result = await libraryService.inviteLibrarian(data);
    res.json(result);
  } catch (error) {
    logger.error('Invite librarian error:', error);
    res.status(500).json({ error: 'Failed to invite librarian' });
  }
});

// AI search route
app.post('/api/search', async (req, res) => {
  try {
    const { query, books } = req.body;
    const result = await findBooksWithGemini(query, books);
    res.json(result);
  } catch (error) {
    logger.error('Search error:', error);
    res.status(500).json({ error: 'Failed to search books' });
  }
});

// Books CRUD routes with search, filter, pagination
app.get('/api/books', async (req, res) => {
  try {
    const {
      search,
      category,
      available,
      page = 1,
      limit = 10,
      sortBy = 'title',
      sortOrder = 'asc'
    } = req.query;

    const query = {};
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { serialNumber: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = category;
    }

    if (available !== undefined) {
      query.available = available === 'true';
    }

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const books = await libraryService.getBooksWithPagination({
      query,
      sort,
      page: parseInt(page),
      limit: parseInt(limit)
    });

    res.json(books);
  } catch (error) {
    logger.error('Get books error:', error);
    res.status(500).json({ error: 'Failed to fetch books' });
  }
});

app.get('/api/books/:serialNumber', async (req, res) => {
  try {
    const { serialNumber } = req.params;
    const book = await libraryService.getBookBySerialNumber(serialNumber);
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }
    res.json(book);
  } catch (error) {
    logger.error('Get book error:', error);
    res.status(500).json({ error: 'Failed to fetch book' });
  }
});

app.put('/api/books/:serialNumber', async (req, res) => {
  try {
    const { serialNumber } = req.params;
    const { book } = req.body;
    const result = await libraryService.updateBook(serialNumber, book);
    if (!result.success) {
      return res.status(404).json({ error: result.message });
    }
    res.json(result);
  } catch (error) {
    logger.error('Update book error:', error);
    res.status(500).json({ error: 'Failed to update book' });
  }
});

app.delete('/api/books/:serialNumber', async (req, res) => {
  try {
    const { serialNumber } = req.params;
    const result = await libraryService.deleteBook(serialNumber);
    if (!result.success) {
      return res.status(404).json({ error: result.message });
    }
    res.json(result);
  } catch (error) {
    logger.error('Delete book error:', error);
    res.status(500).json({ error: 'Failed to delete book' });
  }
});

// Users CRUD routes
app.get('/api/users/readers', async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const readers = await libraryService.getReadersWithPagination({
      page: parseInt(page),
      limit: parseInt(limit),
      search
    });
    res.json(readers);
  } catch (error) {
    logger.error('Get readers error:', error);
    res.status(500).json({ error: 'Failed to fetch readers' });
  }
});

app.get('/api/users/librarians', async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const librarians = await libraryService.getLibrariansWithPagination({
      page: parseInt(page),
      limit: parseInt(limit),
      search
    });
    res.json(librarians);
  } catch (error) {
    logger.error('Get librarians error:', error);
    res.status(500).json({ error: 'Failed to fetch librarians' });
  }
});

app.put('/api/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { user } = req.body;
    const result = await libraryService.updateUser(userId, user);
    if (!result.success) {
      return res.status(404).json({ error: result.message });
    }
    res.json(result);
  } catch (error) {
    logger.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

app.delete('/api/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await libraryService.deleteUser(userId);
    if (!result.success) {
      return res.status(404).json({ error: result.message });
    }
    res.json(result);
  } catch (error) {
    logger.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Checkout records CRUD routes
app.get('/api/checkout-records', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      readerId,
      bookSerialNumber,
      status // 'active', 'returned', 'all'
    } = req.query;
    
    const records = await libraryService.getCheckoutRecords({
      page: parseInt(page),
      limit: parseInt(limit),
      readerId,
      bookSerialNumber,
      status
    });
    res.json(records);
  } catch (error) {
    logger.error('Get checkout records error:', error);
    res.status(500).json({ error: 'Failed to fetch checkout records' });
  }
});

app.delete('/api/checkout-records/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await libraryService.deleteCheckoutRecord(id);
    if (!result.success) {
      return res.status(404).json({ error: result.message });
    }
    res.json(result);
  } catch (error) {
    logger.error('Delete checkout record error:', error);
    res.status(500).json({ error: 'Failed to delete checkout record' });
  }
});

// Statistics route
app.get('/api/statistics', async (req, res) => {
  try {
    const stats = await libraryService.getStatistics();
    res.json(stats);
  } catch (error) {
    logger.error('Get statistics error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📚 Library Management System API ready`);
});

export default app;