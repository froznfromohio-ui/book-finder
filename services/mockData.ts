// Mock data for development when MongoDB is not available
import { Book, CheckoutRecord, Reader, Librarian } from '../types';

export const mockInitialData = {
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
    }
  ] as Book[],
  checkoutRecords: [
    {
      id: "REC001",
      bookSerialNumber: "BOOK003",
      readerId: "READER001", 
      checkoutDate: "2025-10-25",
      returnDate: null
    }
  ] as CheckoutRecord[],
  readers: [
    {
      id: "READER001",
      username: "john_doe",
      email: "john@example.com",
      passwordHash: "hashed_password_placeholder",
      provider: "local"
    }
  ] as Reader[],
  librarians: [
    {
      id: "ADMIN001",
      username: "librarian_admin",
      email: "admin@library.com", 
      passwordHash: "hashed_admin_password",
      role: "Librarian",
      provider: "local"
    }
  ] as Librarian[],
  pendingLibrarians: [] as any[]
};

export class MockDataStore {
  private static instance: MockDataStore;
  private data = { ...mockInitialData };

  static getInstance(): MockDataStore {
    if (!MockDataStore.instance) {
      MockDataStore.instance = new MockDataStore();
    }
    return MockDataStore.instance;
  }

  getData() {
    return this.data;
  }

  updateData(newData: Partial<typeof mockInitialData>) {
    this.data = { ...this.data, ...newData };
  }

  // Mock operations
  async findUserByEmail(email: string, type: 'reader' | 'librarian') {
    const users = type === 'reader' ? this.data.readers : this.data.librarians;
    return users.find(user => user.email.toLowerCase() === email.toLowerCase()) || null;
  }

  async createReader(readerData: Omit<Reader, 'id'> & { id?: string }) {
    const newReader = { ...readerData, id: `READER${Date.now()}` } as Reader;
    this.data.readers.push(newReader);
    return newReader;
  }

  async createLibrarian(librarianData: Omit<Librarian, 'id'> & { id?: string }) {
    const newLibrarian = { ...librarianData, id: `ADMIN${Date.now()}` } as Librarian;
    this.data.librarians.push(newLibrarian);
    return newLibrarian;
  }

  async createBook(bookData: Omit<Book, 'serialNumber'> & { serialNumber: string }) {
    const newBook = bookData as Book;
    this.data.books.push(newBook);
    return newBook;
  }

  async checkoutBook(bookSerialNumber: string, readerId: string) {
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

  async returnBook(bookSerialNumber: string, readerId: string) {
    const record = this.data.checkoutRecords.find(
      r => r.bookSerialNumber === bookSerialNumber && r.readerId === readerId && r.returnDate === null
    );
    
    if (record) {
      record.returnDate = new Date().toISOString().split('T')[0];
      
      // Mark book as available
      const book = this.data.books.find(b => b.serialNumber === bookSerialNumber);
      if (book) book.available = true;
      
      return { success: true, record };
    }
    
    return { success: false, message: 'Could not find an active checkout record for this book.' };
  }
}