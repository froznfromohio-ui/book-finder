import { Book as BookType, CheckoutRecord as CheckoutRecordType, Reader as ReaderType, Librarian as LibrarianType, PendingLibrarian } from '../types';

// Base API response interface
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Authentication responses
export interface AuthResponse {
  success: boolean;
  user?: ReaderType | LibrarianType;
  reader?: ReaderType;
  librarian?: LibrarianType;
  token?: string;
  message?: string;
  needsSignup?: boolean;
  userInfo?: {
    email: string;
    name: string;
  };
}

// Book responses
export interface BookResponse {
  success: boolean;
  book?: BookType;
  message?: string;
}

export interface BooksResponse {
  books?: BookType[];
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

// Import books response
export interface ImportBooksResponse {
  newBooks: BookType[];
  duplicateCount: number;
}

// User responses
export interface UserResponse {
  success: boolean;
  user?: ReaderType | LibrarianType;
  reader?: ReaderType;
  librarian?: LibrarianType;
  message?: string;
}

// Users paginated response
export interface PaginatedResponse<T> {
  [key: string]: T[] | undefined;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

// Simplified pagination response
export interface SimplePaginatedResponse<T> {
  items: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

// Checkout responses
export interface CheckoutResponse {
  success: boolean;
  record?: CheckoutRecordType;
  message?: string;
}

// Initial data response
export interface InitialDataResponse {
  books: BookType[];
  checkoutRecords: CheckoutRecordType[];
  readers: ReaderType[];
  librarians: LibrarianType[];
  pendingLibrarians: PendingLibrarian[];
}

// Password recovery responses
export interface PasswordRecoveryResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: ReaderType | LibrarianType;
}

// Statistics response
export interface StatisticsResponse {
  books: {
    total: number;
    available: number;
    checkedOut: number;
  };
  users: {
    readers: number;
    librarians: number;
    total: number;
  };
  checkouts: {
    active: number;
    total: number;
  };
  popularBooks: Array<{
    _id: string;
    count: number;
  }>;
}

// Search response
export interface SearchResponse {
  success: boolean;
  data?: string[];
  message?: string;
}