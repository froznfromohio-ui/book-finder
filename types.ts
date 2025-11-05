export enum Category {
  Fiction = "Fiction",
  SciFi = "Science Fiction",
  Fantasy = "Fantasy",
  Mystery = "Mystery",
  NonFiction = "Non-Fiction",
  History = "History",
  Biography = "Biography",
}

export interface Book {
  serialNumber: string;
  title: string;
  author: string;
  category: Category;
  shelfLocation: string;
  publicationYear: number;
  description: string;
  imageUrl: string;
  available: boolean;
}

export interface CheckoutRecord {
  id: string;
  bookSerialNumber: string;
  readerId: string;
  checkoutDate: string;
  returnDate: string | null;
}

export interface Reader {
    id: string;
    username: string;
    email: string;
    passwordHash: string; // In a real app, this would be a securely hashed password
    passwordResetToken?: string | null;
    passwordResetExpires?: number | null;
    provider?: 'local' | 'google' | 'apple';
    role?: 'reader';
}

export interface Librarian {
    id: string;
    username: string;
    email: string;
    passwordHash: string;
    role: 'Super Admin' | 'Librarian';
    provider?: 'local' | 'google' | 'apple';
}

export interface PendingLibrarian {
    name: string;
    email: string;
    provider: 'google' | 'apple';
}

export type UserRole = 'reader' | 'admin' | null;

export interface SessionData {
  role: 'reader' | 'admin';
  userId: string;
}

export interface Notification {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
}
