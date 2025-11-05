// Pure frontend mock service - completely independent, no backend calls
import { Book, CheckoutRecord, Reader, Librarian, PendingLibrarian } from '../types';

// Mock data
const mockInitialData = {
  books: [
    {
      serialNumber: "BOOK001",
      title: "The Great Gatsby",
      author: "F. Scott Fitzgerald",
      category: "Fiction",
      shelfLocation: "A1-001",
      publicationYear: 1925,
      description: "A classic American novel set in the Jazz Age",
      imageUrl: "https://example.com/great-gatsby.jpg",
      available: true
    },
    {
      serialNumber: "BOOK002",
      title: "To Kill a Mockingbird",
      author: "Harper Lee",
      category: "Fiction",
      shelfLocation: "A1-002",
      publicationYear: 1960,
      description: "A powerful story about racial injustice in the American South",
      imageUrl: "https://example.com/mockingbird.jpg",
      available: true
    },
    {
      serialNumber: "BOOK003",
      title: "The Catcher in the Rye",
      author: "J.D. Salinger",
      category: "Fiction",
      shelfLocation: "A1-003",
      publicationYear: 1951,
      description: "A controversial novel about teenage rebellion",
      imageUrl: "https://example.com/catcher.jpg",
      available: false
    },
    {
      serialNumber: "BOOK004",
      title: "1984",
      author: "George Orwell",
      category: "Fiction",
      shelfLocation: "A1-004",
      publicationYear: 1949,
      description: "A dystopian social science fiction novel",
      imageUrl: "https://example.com/1984.jpg",
      available: true
    }
  ] as Book[],
  checkoutRecords: [
    {
      id: "REC001",
      bookSerialNumber: "BOOK003",
      readerId: "reader-001",
      checkoutDate: "2025-10-25",
      returnDate: null
    }
  ] as CheckoutRecord[],
  readers: [
    {
      id: "reader-001",
      username: "Alice",
      email: "alice@example.com",
      passwordHash: "hash_for_alice123",
      provider: "local"
    },
    {
      id: "reader-002",
      username: "Bob",
      email: "bob@example.com",
      passwordHash: "hash_for_bob123",
      provider: "local"
    },
    {
      id: "reader-003",
      username: "Alice Reader",
      email: "alice.reader@gmail.com",
      passwordHash: "hash_for_password123",
      provider: "google"
    },
    {
      id: "reader-004",
      username: "Bob Writer",
      email: "bob.writer@gmail.com",
      passwordHash: "hash_for_password123",
      provider: "google"
    },
    {
      id: "reader-005",
      username: "Charlie Editor",
      email: "charlie.editor@icloud.com",
      passwordHash: "hash_for_password123",
      provider: "apple"
    }
  ] as Reader[],
  librarians: [
    {
      id: "admin-001",
      username: "librarian_admin",
      email: "admin@library.com",
      passwordHash: "hash_for_admin123",
      role: "Librarian",
      provider: "local"
    },
    {
      id: "admin-002",
      username: "Susan Admin",
      email: "susan.admin@gmail.com",
      passwordHash: "hash_for_social_login",
      role: "Librarian",
      provider: "google"
    }
  ] as Librarian[],
  pendingLibrarians: [
    { name: 'Dave Developer', email: 'dave.dev@gmail.com', provider: 'google' },
    { name: 'Eve Intern', email: 'eve.intern@icloud.com', provider: 'apple' }
  ] as PendingLibrarian[]
};

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

class MockLibraryService {
  private data = { ...mockInitialData };

  async getInitialData() {
    await delay(300);
    return { ...this.data };
  }

  async authenticateUser(role: 'reader' | 'admin', credentials: { user: string; pass: string }) {
    await delay(200);
    const { user, pass } = credentials;
    
    if (role === 'reader') {
      // Regular reader accounts
      if (user === 'alice@example.com' && pass === 'alice123') {
        return { success: true, user: this.data.readers[0] };
      }
      if (user === 'bob@example.com' && pass === 'bob123') {
        return { success: true, user: this.data.readers[1] };
      }
      
      // Google social login accounts
      if (user === 'alice.reader@gmail.com' && pass === 'password123') {
        return { success: true, user: this.data.readers[2] }; // alice.reader@gmail.com user
      }
      if (user === 'bob.writer@gmail.com' && pass === 'password123') {
        return { success: true, user: this.data.readers[3] }; // bob.writer@gmail.com user
      }
      
      // Apple social login accounts
      if (user === 'charlie.editor@icloud.com' && pass === 'password123') {
        return { success: true, user: this.data.readers[4] }; // charlie.editor@icloud.com user
      }
      
      // Alternative Google accounts for testing
      if (user === 'susan.admin@gmail.com' && pass === 'password123') {
        return { success: true, user: this.data.librarians[1] }; // Google admin as reader for testing
      }
    } else {
      // Admin accounts
      if (user === 'admin@library.com' && pass === 'admin123') {
        return { success: true, user: this.data.librarians[0] };
      }
      if (user === 'susan.admin@gmail.com' && pass === 'social_login') {
        return { success: true, user: this.data.librarians[1] };
      }
      // Alternative Google admin login
      if (user === 'susan.admin@gmail.com' && pass === 'password123') {
        return { success: true, user: this.data.librarians[1] };
      }
    }
    
    return { success: false, message: 'Invalid credentials' };
  }

  async createReaderAccount(credentials: { user: string; pass: string; email: string }) {
    await delay(300);
    
    if (credentials.pass.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters' };
    }
    
    const newReader: Reader = {
      id: `READER${Date.now()}`,
      username: credentials.user,
      email: credentials.email,
      passwordHash: 'hashed_' + credentials.pass,
      provider: 'local'
    };
    
    this.data.readers.push(newReader);
    return { success: true, reader: newReader, message: 'Account created successfully' };
  }

  async addBook(newBook: Book) {
    await delay(200);
    
    const existingBook = this.data.books.find(b => b.serialNumber === newBook.serialNumber);
    if (existingBook) {
      return { success: false, message: 'Book already exists' };
    }
    
    this.data.books.push(newBook);
    return { success: true, book: newBook };
  }

  async checkoutBook(bookSerialNumber: string, readerId: string) {
    await delay(200);
    
    const newRecord: CheckoutRecord = {
      id: `REC${Date.now()}`,
      bookSerialNumber,
      readerId,
      checkoutDate: new Date().toISOString().split('T')[0],
      returnDate: null
    };
    
    this.data.checkoutRecords.push(newRecord);
    
    // Mark book as unavailable
    const book = this.data.books.find(b => b.serialNumber === bookSerialNumber);
    if (book) book.available = false;
    
    return newRecord;
  }

  async returnBook(bookSerialNumber: string, readerId: string, password: string) {
    await delay(200);
    
    const reader = this.data.readers.find(r => r.id === readerId);
    if (!reader || reader.passwordHash !== 'hashed_' + password) {
      return { success: false, message: 'Invalid password' };
    }
    
    const record = this.data.checkoutRecords.find(
      r => r.bookSerialNumber === bookSerialNumber && r.readerId === readerId && r.returnDate === null
    );
    
    if (!record) {
      return { success: false, message: 'No active checkout found' };
    }
    
    record.returnDate = new Date().toISOString().split('T')[0];
    
    // Mark book as available
    const book = this.data.books.find(b => b.serialNumber === bookSerialNumber);
    if (book) book.available = true;
    
    return { success: true, record };
  }

  async findLibrarianByEmail(email: string) {
    await delay(100);
    return this.data.librarians.find(l => l.email.toLowerCase() === email.toLowerCase()) || null;
  }

  async isPendingLibrarian(email: string) {
    await delay(100);
    return false;
  }

  async addPendingLibrarian(request: PendingLibrarian) {
    await delay(200);
    return request;
  }

  async findReaderByEmail(email: string) {
    await delay(100);
    return this.data.readers.find(r => r.email.toLowerCase() === email.toLowerCase()) || null;
  }

  async createSocialReader(data: { email: string; name: string; provider: 'google' | 'apple'; username: string; password: string }) {
    await delay(300);
    
    if (data.password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters' };
    }
    
    const newReader: Reader = {
      id: `READER${Date.now()}`,
      username: data.username,
      email: data.email,
      passwordHash: 'hashed_' + data.password,
      provider: data.provider
    };
    
    this.data.readers.push(newReader);
    return { success: true, reader: newReader };
  }

  async approveLibrarianRequest(email: string) {
    await delay(300);
    const librarian = this.data.librarians.find(l => l.email === email);
    if (librarian) {
      this.data.librarians.push(librarian);
      return { success: true, librarian, message: 'Access approved' };
    }
    return { success: false, message: 'Librarian not found' };
  }

  async denyLibrarianRequest(email: string) {
    await delay(200);
    return { success: true, deniedEmail: email };
  }

  async initiatePasswordRecovery(email: string) {
    await delay(300);
    const reader = this.data.readers.find(r => r.email === email);
    return {
      success: reader ? true : false,
      message: reader ? 'Recovery email sent' : 'No account found with that email address',
      reader: reader || null,
      token: reader ? 'recovery-token-' + Date.now() : undefined
    };
  }

  async resetPassword(token: string, newPass: string) {
    await delay(300);
    if (token.startsWith('recovery-token-')) {
      // Mock successful password reset
      const reader = this.data.readers[0]; // Reset first reader for demo
      reader.passwordHash = 'hashed_' + newPass;
      return { success: true, message: 'Password reset successful', reader };
    }
    return { success: false, message: 'Invalid token' };
  }

  async forgotUsername(email: string) {
    await delay(200);
    return { success: false, message: 'No account found with that email address' };
  }

  async inviteLibrarian(data: { user: string; pass: string; email: string }) {
    await delay(300);
    const newLibrarian: Librarian = {
      id: `ADMIN${Date.now()}`,
      username: data.user,
      email: data.email,
      passwordHash: 'hashed_' + data.pass,
      role: 'Librarian',
      provider: 'local'
    };
    this.data.librarians.push(newLibrarian);
    return { success: true, librarian: newLibrarian, message: 'Librarian invited successfully' };
  }

  async importBooks(books: Book[]) {
    await delay(500);
    const newBooks = books.filter(book => !this.data.books.find(existing => existing.serialNumber === book.serialNumber));
    this.data.books.push(...newBooks);
    return { newBooks, duplicateCount: books.length - newBooks.length };
  }
}

// Create the service instance first
export const libraryService = new MockLibraryService();

// Export individual functions to match the existing interface
export const getInitialData = () => libraryService.getInitialData();
export const authenticateUser = (role: 'reader' | 'admin', credentials: { user: string; pass: string }) => 
  libraryService.authenticateUser(role, credentials);
export const createReaderAccount = (credentials: { user: string; pass: string; email: string }) => 
  libraryService.createReaderAccount(credentials);
export const findLibrarianByEmail = (email: string) => 
  libraryService.findLibrarianByEmail(email);
export const isPendingLibrarian = (email: string) => 
  libraryService.isPendingLibrarian(email);
export const addPendingLibrarian = (request: PendingLibrarian) => 
  libraryService.addPendingLibrarian(request);
export const findReaderByEmail = (email: string) => 
  libraryService.findReaderByEmail(email);
export const createSocialReader = (data: { email: string; name: string; provider: 'google' | 'apple'; username: string; password: string }) => 
  libraryService.createSocialReader(data);
export const approveLibrarianRequest = (email: string) => 
  libraryService.approveLibrarianRequest(email);
export const denyLibrarianRequest = (email: string) => 
  libraryService.denyLibrarianRequest(email);
export const initiatePasswordRecovery = (email: string) => 
  libraryService.initiatePasswordRecovery(email);
export const resetPassword = (token: string, newPass: string) => 
  libraryService.resetPassword(token, newPass);
export const forgotUsername = (email: string) => 
  libraryService.forgotUsername(email);
export const addBook = (newBook: Book) => 
  libraryService.addBook(newBook);
export const inviteLibrarian = (data: { user: string; pass: string; email: string }) => 
  libraryService.inviteLibrarian(data);
export const importBooks = (importedBooks: Book[]) => 
  libraryService.importBooks(importedBooks);
export const checkoutBook = (bookSerialNumber: string, readerId: string) => 
  libraryService.checkoutBook(bookSerialNumber, readerId);
export const returnBook = (bookSerialNumber: string, readerId: string, password: string) => 
  libraryService.returnBook(bookSerialNumber, readerId, password);