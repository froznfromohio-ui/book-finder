import { Book, Category, CheckoutRecord, Reader, Librarian, PendingLibrarian } from './types';

export const CATEGORY_COLORS: { [key in Category]: string } = {
  [Category.Fiction]: "bg-stone-200 text-stone-700",
  [Category.SciFi]: "bg-slate-200 text-slate-700",
  [Category.Fantasy]: "bg-lime-100 text-lime-800",
  [Category.Mystery]: "bg-neutral-200 text-neutral-700",
  [Category.NonFiction]: "bg-emerald-100 text-emerald-800",
  [Category.History]: "bg-amber-100 text-amber-800",
  [Category.Biography]: "bg-rose-100 text-rose-800",
};

export const MOCK_BOOKS: Book[] = [
  { serialNumber: "SF-001", title: "Dune", author: "Frank Herbert", category: Category.SciFi, shelfLocation: "A1-03" },
  { serialNumber: "SF-002", title: "Foundation", author: "Isaac Asimov", category: Category.SciFi, shelfLocation: "A1-05" },
  { serialNumber: "FA-001", title: "The Hobbit", author: "J.R.R. Tolkien", category: Category.Fantasy, shelfLocation: "B2-11" },
  { serialNumber: "FA-002", title: "A Game of Thrones", author: "George R.R. Martin", category: Category.Fantasy, shelfLocation: "B2-15" },
  { serialNumber: "FIC-001", title: "To Kill a Mockingbird", author: "Harper Lee", category: Category.Fiction, shelfLocation: "C3-01" },
  { serialNumber: "FIC-002", title: "1984", author: "George Orwell", category: Category.Fiction, shelfLocation: "C3-02" },
  { serialNumber: "MYS-001", title: "The Hound of the Baskervilles", author: "Arthur Conan Doyle", category: Category.Mystery, shelfLocation: "D4-07" },
  { serialNumber: "NF-001", title: "Sapiens: A Brief History of Humankind", author: "Yuval Noah Harari", category: Category.NonFiction, shelfLocation: "E1-01" },
  { serialNumber: "HIS-001", title: "Guns, Germs, and Steel", author: "Jared Diamond", category: Category.History, shelfLocation: "E2-04" },
  { serialNumber: "BIO-001", title: "Steve Jobs", author: "Walter Isaacson", category: Category.Biography, shelfLocation: "F1-09" },
  { serialNumber: "FA-003", title: "Mistborn: The Final Empire", author: "Brandon Sanderson", category: Category.Fantasy, shelfLocation: "B3-01" },
  { serialNumber: "SF-003", title: "Neuromancer", author: "William Gibson", category: Category.SciFi, shelfLocation: "A2-08" },
];

// NOTE: In a real-world application, you would never store plaintext passwords.
// These are simulated hashes for demonstration purposes only.
export const MOCK_READERS: Reader[] = [
    { id: "reader-001", username: "Alice", email: "alice@example.com", passwordHash: "hash_for_alice123", provider: 'local' },
    { id: "reader-002", username: "Bob", email: "bob@example.com", passwordHash: "hash_for_bob123", provider: 'local' },
];

export const MOCK_LIBRARIANS: Librarian[] = [
    { id: "admin-001", username: "librarian", email: "admin@library.com", passwordHash: "hash_for_password123", role: 'Super Admin', provider: 'local' },
    { id: "admin-002", username: "SusanAdmin", email: "susan.admin@gmail.com", passwordHash: "social_login", role: 'Super Admin', provider: 'google' },
];

export const MOCK_PENDING_LIBRARIANS: PendingLibrarian[] = [
    { name: 'Dave Developer', email: 'dave.dev@gmail.com', provider: 'google' },
    { name: 'Eve Intern', email: 'eve.intern@icloud.com', provider: 'apple' },
];

export const MOCK_CHECKOUT_RECORDS: CheckoutRecord[] = [
    { id: "rec-001", bookSerialNumber: "SF-002", readerId: "reader-001", checkoutDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], returnDate: null },
    { id: "rec-002", bookSerialNumber: "FIC-001", readerId: "reader-002", checkoutDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], returnDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
];

export const MOCK_SOCIAL_ACCOUNTS: { name: string, email: string }[] = [
    { name: 'Alice Reader', email: 'alice.reader@gmail.com' },
    { name: 'Bob Writer', email: 'bob.writer@gmail.com' },
    { name: 'Charlie Editor', email: 'charlie.editor@icloud.com' },
    { name: 'Susan Admin', email: 'susan.admin@gmail.com'},
    { name: 'Dave Developer', email: 'dave.dev@gmail.com'},
    { name: 'Eve Intern', email: 'eve.intern@icloud.com'},
];