import { Book as BookType, CheckoutRecord as CheckoutRecordType, Reader as ReaderType, Librarian as LibrarianType, PendingLibrarian } from '../types';
import {
  ApiResponse,
  AuthResponse,
  InitialDataResponse,
  BookResponse,
  BooksResponse,
  UserResponse,
  CheckoutResponse,
  PasswordRecoveryResponse,
  SearchResponse
} from './apiTypes';
import { apiClient } from './apiClient';

// Authentication
export const getInitialData = async (): Promise<InitialDataResponse> => {
  return apiClient.get('/initial-data');
};

export const authenticateUser = async (role: 'reader' | 'admin', credentials: { user: string; pass: string }): Promise<AuthResponse> => {
  return apiClient.post('/auth/login', { role, credentials });
};

export const createReaderAccount = async (credentials: { user: string; pass: string; email: string }): Promise<AuthResponse> => {
  return apiClient.post('/auth/signup', { credentials });
};

// Social authentication
export const findLibrarianByEmail = async (email: string): Promise<LibrarianType | null> => {
  const response = await apiClient.get(`/auth/social/librarian/${encodeURIComponent(email)}`);
  return (response as any).librarian || null;
};

export const isPendingLibrarian = async (email: string): Promise<{ isPending: boolean }> => {
  // This would be a server-side check, for now return false
  return { isPending: false };
};

export const addPendingLibrarian = async (request: PendingLibrarian): Promise<PendingLibrarian> => {
  return apiClient.post('/librarian/request', { request });
};

export const findReaderByEmail = async (email: string): Promise<ReaderType | null> => {
  const response = await apiClient.get(`/auth/social/reader/${encodeURIComponent(email)}`);
  return (response as any).reader || null;
};

export const createSocialReader = async (data: { email: string; name: string; provider: 'google' | 'apple'; username: string; password: string }): Promise<AuthResponse> => {
  return apiClient.post('/auth/social/signup', { data });
};

// Password recovery
export const initiatePasswordRecovery = async (email: string): Promise<PasswordRecoveryResponse> => {
  return apiClient.post('/auth/forgot-password', { email });
};

export const resetPassword = async (token: string, newPass: string): Promise<PasswordRecoveryResponse> => {
  return apiClient.post('/auth/reset-password', { token, newPass });
};

export const forgotUsername = async (email: string): Promise<{ success: boolean; username?: string; message: string }> => {
  return apiClient.post('/auth/forgot-username', { email });
};

// Librarian management
export const approveLibrarianRequest = async (email: string): Promise<UserResponse> => {
  return apiClient.post('/librarian/approve', { email });
};

export const denyLibrarianRequest = async (email: string): Promise<UserResponse> => {
  return apiClient.post('/librarian/deny', { email });
};

export const inviteLibrarian = async (data: { user: string; pass: string; email: string }): Promise<UserResponse> => {
  return apiClient.post('/librarians/invite', { data });
};

// Book management
export const getBooks = async (params?: {
  search?: string;
  category?: string;
  available?: boolean;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) => {
  return apiClient.getPaginated('/books', params);
};

export const getBook = async (serialNumber: string) => {
  return apiClient.get(`/books/${serialNumber}`);
};

export const addBook = async (newBook: BookType) => {
  return apiClient.post('/books', { book: newBook });
};

export const updateBook = async (serialNumber: string, bookData: Partial<BookType>) => {
  return apiClient.put(`/books/${serialNumber}`, { book: bookData });
};

export const deleteBook = async (serialNumber: string) => {
  return apiClient.delete(`/books/${serialNumber}`);
};

export const importBooks = async (importedBooks: BookType[]) => {
  return apiClient.post('/books/import', { books: importedBooks });
};

// User management
export const getUsers = {
  readers: async (params?: { page?: number; limit?: number; search?: string }) => {
    return apiClient.getPaginated('/users/readers', params);
  },
  librarians: async (params?: { page?: number; limit?: number; search?: string }) => {
    return apiClient.getPaginated('/users/librarians', params);
  }
};

export const updateUser = async (userId: string, userData: any) => {
  return apiClient.put(`/users/${userId}`, { user: userData });
};

export const deleteUser = async (userId: string) => {
  return apiClient.delete(`/users/${userId}`);
};

// Checkout records
export const getCheckoutRecords = async (params?: {
  page?: number;
  limit?: number;
  readerId?: string;
  bookSerialNumber?: string;
  status?: string;
}) => {
  return apiClient.getPaginated('/checkout-records', params);
};

export const deleteCheckoutRecord = async (recordId: string) => {
  return apiClient.delete(`/checkout-records/${recordId}`);
};

// Statistics
export const getStatistics = async () => {
  return apiClient.get('/statistics');
};

// Checkout management
export const checkoutBook = async (bookSerialNumber: string, readerId: string) => {
  return apiClient.post('/checkout', { bookSerialNumber, readerId });
};

export const returnBook = async (bookSerialNumber: string, readerId: string, password: string) => {
  return apiClient.post('/return', { bookSerialNumber, readerId, password });
};