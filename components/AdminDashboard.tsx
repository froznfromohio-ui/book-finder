import React, { useRef, useState } from 'react';
import { Book, CheckoutRecord, Category, Reader, Librarian, PendingLibrarian } from '../types';
import AddBookForm from './AddBookForm';
import { UploadIcon, DownloadIcon, UserPlusIcon, SpinnerIcon, CheckCircleIcon, XCircleIcon, GoogleIcon, AppleIcon } from './icons';

interface AdminDashboardProps {
  records: CheckoutRecord[];
  books: Book[];
  readers: Reader[];
  librarians: Librarian[];
  pendingRequests: PendingLibrarian[];
  currentAdmin: Librarian | null;
  onAddBook: (book: Book) => Promise<{ success: boolean; message?: string }>;
  onBookImport: (books: Book[]) => void;
  onInviteLibrarian: (data: { user: string; pass: string; email: string }) => Promise<{ success: boolean; message?: string }>;
  onApproveRequest: (email: string) => void;
  onDenyRequest: (email: string) => void;
  addNotification: (type: 'success' | 'error' | 'info', message: string) => void;
}

const InviteLibrarianForm: React.FC<{ onInvite: AdminDashboardProps['onInviteLibrarian'] }> = ({ onInvite }) => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!username || !email || !password) {
            setError('All fields are required.');
            return;
        }
        if (!isValidEmail(email)) {
            setError('Please enter a valid email address.');
            return;
        }
        setIsLoading(true);
        const result = await onInvite({ user: username, pass: password, email });
        setIsLoading(false);

        if (result.success) {
            setUsername('');
            setEmail('');
            setPassword('');
        } else {
            setError(result.message || 'An unknown error occurred.');
        }
    };
    
    return (
        <form onSubmit={handleSubmit} className="space-y-4">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label htmlFor="lib-username" className="block mb-2 text-sm font-medium text-gray-900">Username</label>
                    <input type="text" id="lib-username" value={username} onChange={e => { if(error) setError(''); setUsername(e.target.value); }} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5" required />
                </div>
                <div>
                    <label htmlFor="lib-email" className="block mb-2 text-sm font-medium text-gray-900">Email</label>
                    <input type="email" id="lib-email" value={email} onChange={e => { if(error) setError(''); setEmail(e.target.value); }} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5" required />
                </div>
                <div>
                    <label htmlFor="lib-password" className="block mb-2 text-sm font-medium text-gray-900">Initial Password</label>
                    <input type="password" id="lib-password" value={password} onChange={e => { if(error) setError(''); setPassword(e.target.value); }} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5" required />
                </div>
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <div>
                <button type="submit" disabled={isLoading} className="flex items-center justify-center gap-2 text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95 disabled:opacity-50">
                    {isLoading ? <><SpinnerIcon /> Inviting...</> : <><UserPlusIcon className="w-5 h-5"/> Invite New Librarian</>}
                </button>
            </div>
        </form>
    );
}


const AdminDashboard: React.FC<AdminDashboardProps> = ({ records, books, readers, librarians, pendingRequests, currentAdmin, onAddBook, onBookImport, onInviteLibrarian, onApproveRequest, onDenyRequest, addNotification }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getBookTitle = (serialNumber: string): string => {
    return books.find(b => b.serialNumber === serialNumber)?.title || 'Unknown Book';
  };

  const getReaderName = (readerId: string): string => {
    return readers.find(r => r.id === readerId)?.username || 'Unknown Reader';
  };

  const sortedRecords = [...records].sort((a, b) => {
    if (a.returnDate === null && b.returnDate !== null) return -1;
    if (a.returnDate !== null && b.returnDate === null) return 1;
    return new Date(b.checkoutDate).getTime() - new Date(a.checkoutDate).getTime();
  });

  const handleExportToCSV = () => {
    const headers = ['serialNumber', 'title', 'author', 'category', 'shelfLocation'];
    const csvContent = [
      headers.join(','),
      ...books.map(book => headers.map(header => `"${book[header as keyof Book]}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'library_catalog.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const isCategory = (value: string): value is Category => {
    return Object.values(Category).includes(value as Category);
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').filter(line => line.trim() !== '');
      if (lines.length <= 1) {
        addNotification('error', "CSV file is empty or contains only headers.");
        return;
      }
      
      const headers = lines[0].trim().split(',').map(h => h.replace(/"/g, ''));
      const requiredHeaders = ['serialNumber', 'title', 'author', 'category', 'shelfLocation'];
      
      if (!requiredHeaders.every(h => headers.includes(h))) {
        addNotification('error', `CSV must contain headers: ${requiredHeaders.join(', ')}`);
        return;
      }

      const importedBooks: Book[] = [];
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].trim().split(',').map(v => v.replace(/"/g, ''));
        const bookData: any = {};
        headers.forEach((header, index) => {
          bookData[header] = values[index];
        });

        if (requiredHeaders.every(h => bookData[h]) && isCategory(bookData.category)) {
          importedBooks.push({
            serialNumber: bookData.serialNumber,
            title: bookData.title,
            author: bookData.author,
            category: bookData.category,
            shelfLocation: bookData.shelfLocation,
          });
        } else {
            console.warn(`Skipping malformed CSV row: ${lines[i]}`);
        }
      }
      onBookImport(importedBooks);
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset file input
  };


  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl mb-6">Librarian Dashboard</h2>
        
        <div className="p-6 bg-white border border-gray-200 rounded-lg shadow mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Catalog Management</h3>
          <div className="flex flex-col sm:flex-row gap-4">
              <button onClick={handleImportClick} className="flex items-center justify-center gap-2 text-white bg-emerald-700 hover:bg-emerald-800 focus:ring-4 focus:ring-emerald-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95">
                  <UploadIcon className="w-5 h-5"/> Import from CSV
              </button>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".csv" className="hidden" />
              <button onClick={handleExportToCSV} className="flex items-center justify-center gap-2 text-white bg-sky-700 hover:bg-sky-800 focus:ring-4 focus:ring-sky-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95">
                  <DownloadIcon className="w-5 h-5"/> Export to CSV
              </button>
          </div>
        </div>

        <AddBookForm onAddBook={onAddBook} />
      </div>

      {currentAdmin?.role === 'Super Admin' && (
        <>
            <div className="p-6 bg-white border border-gray-200 rounded-lg shadow">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Pending Access Requests</h3>
                {pendingRequests.length > 0 ? (
                    <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Name</th>
                                    <th scope="col" className="px-6 py-3">Email</th>
                                    <th scope="col" className="px-6 py-3">Provider</th>
                                    <th scope="col" className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingRequests.map(req => (
                                    <tr key={req.email} className="bg-white border-b border-gray-200">
                                        <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{req.name}</th>
                                        <td className="px-6 py-4">{req.email}</td>
                                        <td className="px-6 py-4">
                                            <span className="flex items-center gap-2">
                                                {req.provider === 'google' ? <GoogleIcon /> : <AppleIcon />}
                                                {req.provider.charAt(0).toUpperCase() + req.provider.slice(1)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <button onClick={() => onApproveRequest(req.email)} className="inline-flex items-center gap-1 text-white bg-emerald-600 hover:bg-emerald-700 focus:ring-4 focus:ring-emerald-300 font-medium rounded-lg text-xs px-3 py-1.5 focus:outline-none"><CheckCircleIcon className="w-4 h-4" />Approve</button>
                                            <button onClick={() => onDenyRequest(req.email)} className="inline-flex items-center gap-1 text-white bg-rose-600 hover:bg-rose-700 focus:ring-4 focus:ring-rose-300 font-medium rounded-lg text-xs px-3 py-1.5 focus:outline-none"><XCircleIcon className="w-4 h-4" />Deny</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="text-gray-600">There are no pending access requests.</p>
                )}
            </div>

            <div className="p-6 bg-white border border-gray-200 rounded-lg shadow">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Staff Management</h3>
                <div className="mb-6">
                    <h4 className="text-lg font-medium text-gray-900 mb-3">Invite New Librarian (Local Account)</h4>
                    <InviteLibrarianForm onInvite={onInviteLibrarian} />
                </div>
                <div>
                    <h4 className="text-lg font-medium text-gray-900 mb-3">Current Librarians</h4>
                    <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Username</th>
                                    <th scope="col" className="px-6 py-3">Email</th>
                                    <th scope="col" className="px-6 py-3">Role</th>
                                </tr>
                            </thead>
                            <tbody>
                                {librarians.map(lib => (
                                    <tr key={lib.id} className="bg-white border-b border-gray-200">
                                        <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{lib.username}</th>
                                        <td className="px-6 py-4">{lib.email}</td>
                                        <td className="px-6 py-4">{lib.role}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
      )}

      <div>
        <h3 className="text-2xl font-bold text-gray-900 mb-4">All Checkout Records</h3>
        <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
          <table className="w-full text-sm text-left rtl:text-right text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3">Book Title</th>
                <th scope="col" className="px-6 py-3">Reader Name</th>
                <th scope="col" className="px-6 py-3">Checkout Date</th>
                <th scope="col" className="px-6 py-3">Return Date</th>
                <th scope="col" className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {sortedRecords.map(record => (
                <tr key={record.id} className="bg-white border-b border-gray-200">
                  <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                    {getBookTitle(record.bookSerialNumber)}
                  </th>
                  <td className="px-6 py-4">{getReaderName(record.readerId)}</td>
                  <td className="px-6 py-4">{record.checkoutDate}</td>
                  <td className="px-6 py-4">{record.returnDate || 'Not Returned'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      record.returnDate === null 
                      ? 'bg-amber-100 text-amber-800' 
                      : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {record.returnDate === null ? 'Checked Out' : 'Returned'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;