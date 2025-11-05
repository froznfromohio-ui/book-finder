import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Book, CheckoutRecord, UserRole, Reader, SessionData, Notification as NotificationType, Category, Librarian, PendingLibrarian } from './types';
import * as libraryService from './services/libraryServiceClient';
import { findBooksWithGemini } from './services/geminiServiceClient';
import SearchBar from './components/SearchBar';
import BookTable from './components/BookTable';
import CheckoutModal from './components/CheckoutModal';
import AdminDashboard from './components/AdminDashboard';
import Login from './components/Login';
import NotificationContainer from './components/Notification';
import SocialLoginModal from './components/SocialLoginModal';
import ChooseUsernameModal from './components/ChooseUsernameModal';
import FilterBar from './components/FilterBar';
import { BookOpenIcon, LogoutIcon, SpinnerIcon } from './components/icons';

const isPasswordStrong = (password: string): boolean => {
    if (password.length < 6) {
        return false;
    }
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    return hasLetter && hasNumber;
};


function App() {
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [books, setBooks] = useState<Book[]>([]);
  const [checkoutRecords, setCheckoutRecords] = useState<CheckoutRecord[]>([]);
  const [readers, setReaders] = useState<Reader[]>([]);
  const [librarians, setLibrarians] = useState<Librarian[]>([]);
  const [pendingLibrarianRequests, setPendingLibrarianRequests] = useState<PendingLibrarian[]>([]);

  const [isSearching, setIsSearching] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>(null);
  const [currentReader, setCurrentReader] = useState<Reader | null>(null);
  const [currentAdmin, setCurrentAdmin] = useState<Librarian | null>(null);

  const [loginError, setLoginError] = useState<string | null>(null);
  const [returnError, setReturnError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<NotificationType[]>([]);

  const [socialLoginProvider, setSocialLoginProvider] = useState<'google' | 'apple' | null>(null);
  const [socialLoginRememberMe, setSocialLoginRememberMe] = useState(false);
  const [socialLoginRole, setSocialLoginRole] = useState<'reader' | 'admin' | null>(null);
  const [pendingSocialSignup, setPendingSocialSignup] = useState<{ email: string; name: string; provider: 'google' | 'apple' } | null>(null);

  const [searchResultSerials, setSearchResultSerials] = useState<string[] | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<Category[]>([]);
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'unavailable'>('all');

  const [appMode, setAppMode] = useState<'reader' | 'admin'>('reader');

  const addNotification = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await libraryService.getInitialData();
        setBooks(data.books || []);
        setCheckoutRecords(data.checkoutRecords || []);
        setReaders(data.readers || []);
        setLibrarians(data.librarians || []);
        setPendingLibrarianRequests(data.pendingLibrarians || []);
      } catch (err) {
        addNotification('error', 'Failed to load library data. Please refresh the page.');
      } finally {
        setIsAppLoading(false);
      }
    };
    loadData();
  }, [addNotification]);
  
  const handleLogout = useCallback(() => {
    localStorage.removeItem('library_session');
    setCurrentUserRole(null);
    setCurrentReader(null);
    setCurrentAdmin(null);
    setLoginError(null);
    setSelectedBook(null);
    setSearchResultSerials(null);
    setCategoryFilter([]);
    setAvailabilityFilter('all');
    if (window.location.hash === '#admin') {
      window.location.hash = '';
    }
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const newMode = window.location.hash === '#admin' ? 'admin' : 'reader';
      if (appMode !== newMode) {
          if (currentReader || currentAdmin) {
            handleLogout();
          }
          setAppMode(newMode);
      }
    };
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [appMode, currentReader, currentAdmin, handleLogout]);


  useEffect(() => {
    if(isAppLoading) return;
    const savedSession = localStorage.getItem('library_session');
    if (savedSession) {
        try {
            const { role, userId } = JSON.parse(savedSession) as SessionData;
            if (role === 'admin' && appMode === 'admin') {
                const admin = librarians.find(l => l.id === userId);
                if (admin) {
                    setCurrentUserRole('admin');
                    setCurrentAdmin(admin);
                }
            } else if (role === 'reader' && appMode === 'reader') {
                const reader = readers.find(r => r.id === userId);
                if (reader) {
                    setCurrentUserRole('reader');
                    setCurrentReader(reader);
                }
            }
        } catch (e) {
            console.error("Failed to parse session data", e);
            localStorage.removeItem('library_session');
        }
    }
  }, [appMode, librarians, readers, isAppLoading]);


  const withLoading = async <T,>(fn: () => Promise<T>): Promise<T> => {
      setIsAuthLoading(true);
      try {
        return await fn();
      } finally {
        setIsAuthLoading(false);
      }
  };

  const handleLogin = async (role: 'reader' | 'admin', credentials: { user: string; pass: string }, rememberMe: boolean) => {
    await withLoading(async () => {
        setLoginError(null);
        const result = await libraryService.authenticateUser(role, credentials);
        if (result.success && (result as any).user) {
            if (role === 'admin') {
                setCurrentUserRole('admin');
                setCurrentAdmin((result as any).user as Librarian);
                if (rememberMe) {
                    localStorage.setItem('library_session', JSON.stringify({ role: 'admin', userId: (result as any).user._id || (result as any).user.id }));
                }
                window.location.hash = 'admin';
            } else {
                setCurrentUserRole('reader');
                setCurrentReader((result as any).user as Reader);
                if (rememberMe) {
                    localStorage.setItem('library_session', JSON.stringify({ role: 'reader', userId: (result as any).user._id || (result as any).user.id }));
                }
            }
        } else {
            setLoginError("Invalid credentials. Please check your username/email and password.");
        }
    });
};


  const clearLoginError = () => setLoginError(null);

  const handleSignUp = async (credentials: { user: string; pass: string; email: string }): Promise<{ success: boolean; message?: string }> => {
    if (!isPasswordStrong(credentials.pass)) {
        return { success: false, message: "Password must be at least 6 characters long and include both letters and numbers." };
    }
    return await withLoading(async () => {
        const result = await libraryService.createReaderAccount(credentials);
        if((result as any).success && (result as any).reader) {
            setReaders(prev => [...prev, (result as any).reader!]);
        }
        return { success: (result as any).success, message: (result as any).message };
    });
  };

  const handleSocialLogin = (provider: 'google' | 'apple', rememberMe: boolean, role: 'reader' | 'admin') => {
    setSocialLoginProvider(provider);
    setSocialLoginRememberMe(rememberMe);
    setSocialLoginRole(role);
  };

  const handleSocialAccountSelected = async (account: {email: string; name: string}) => {
    if (!socialLoginProvider || !socialLoginRole) return;
    
    await withLoading(async () => {
        setLoginError(null);

        if (socialLoginRole === 'admin') {
            const existingLibrarian = await libraryService.findLibrarianByEmail(account.email);
            if (existingLibrarian) {
                setCurrentUserRole('admin');
                setCurrentAdmin(existingLibrarian);
                if (socialLoginRememberMe) {
                    localStorage.setItem('library_session', JSON.stringify({ role: 'admin', userId: (existingLibrarian as any)._id || existingLibrarian.id }));
                }
                window.location.hash = 'admin';
            } else {
                const isPending = await libraryService.isPendingLibrarian(account.email);
                if (isPending) {
                    addNotification('info', "Your access request is still pending approval.");
                } else {
                    const newRequest: PendingLibrarian = { name: account.name, email: account.email, provider: socialLoginProvider };
                    const addedRequest = await libraryService.addPendingLibrarian(newRequest);
                    setPendingLibrarianRequests(prev => [...prev, addedRequest]);
                    addNotification('success', "Your request to access the admin portal has been submitted for approval.");
                }
            }
        } else {
            const existingReader = await libraryService.findReaderByEmail(account.email);
            if (existingReader) {
                setCurrentUserRole('reader');
                setCurrentReader(existingReader);
                if (socialLoginRememberMe) {
                    localStorage.setItem('library_session', JSON.stringify({ role: 'reader', userId: (existingReader as any)._id || existingReader.id }));
                }
            } else {
                setPendingSocialSignup({ email: account.email, name: account.name, provider: socialLoginProvider });
            }
        }
        setSocialLoginProvider(null);
        setSocialLoginRole(null);
    });
  };

  const handleCompleteSocialSignup = async (username: string, password: string): Promise<{ success: boolean; message?: string }> => {
    if (!pendingSocialSignup) return { success: false, message: 'No pending social sign-up found.' };
     if (!isPasswordStrong(password)) {
        return { success: false, message: "Password must be at least 6 characters long and include both letters and numbers." };
    }
    return await withLoading(async () => {
        const result = await libraryService.createSocialReader({ ...pendingSocialSignup, username, password });
        if (result.success && result.reader) {
            setReaders(prev => [...prev, result.reader!]);
            setCurrentUserRole('reader');
            setCurrentReader(result.reader);
            if (socialLoginRememberMe) {
                localStorage.setItem('library_session', JSON.stringify({ role: 'reader', userId: result.reader.id }));
            }
            addNotification('success', `Welcome, ${username}! Your account has been created.`);
            setPendingSocialSignup(null);
        }
        return { success: result.success, message: result.message };
    });
  };

  const handleApproveLibrarianRequest = async (email: string) => {
    await withLoading(async () => {
        const result: any = await libraryService.approveLibrarianRequest(email);
        if (result.success && result.librarian) {
            setLibrarians(prev => [...prev, result.librarian!]);
            setPendingLibrarianRequests(prev => prev.filter(r => r.email !== email));
            addNotification('success', `Access approved for ${result.librarian.username}.`);
        }
    });
  };

  const handleDenyLibrarianRequest = async (email: string) => {
     await withLoading(async () => {
        const result: any = await libraryService.denyLibrarianRequest(email);
        if (result.success) {
            setPendingLibrarianRequests(prev => prev.filter(r => r.email !== email));
            addNotification('info', `Access denied for ${result.deniedEmail || email}.`);
        }
    });
  };

  const handleInitiatePasswordRecovery = async (email: string): Promise<{ success: boolean, token?: string, message: string }> => {
    return await withLoading(async () => {
      const result: any = await libraryService.initiatePasswordRecovery(email);
      if (result.success && result.reader) {
        setReaders(prev => prev.map(r => r.id === result.reader!.id ? result.reader! : r));
      }
      return { success: result.success, token: result.token, message: result.message };
    });
  };
  
  const handleResetPassword = async (token: string, newPass: string): Promise<{ success: boolean, message: string }> => {
    if (!isPasswordStrong(newPass)) {
        return { success: false, message: "New password must be at least 6 characters long and include both letters and numbers."};
    }
    return await withLoading(async () => {
        const result: any = await libraryService.resetPassword(token, newPass);
        if(result.success && result.reader) {
            setReaders(prev => prev.map(r => r.id === result.reader!.id ? result.reader! : r));
        }
        return { success: result.success, message: result.message };
    });
  };
  
  const handleForgotUsername = async (email: string): Promise<{ success: boolean, username?: string, message: string }> => {
    return await withLoading(() => libraryService.forgotUsername(email));
  };
  
  const handleAddBook = async (newBook: Book): Promise<{ success: boolean; message?: string }> => {
    return await withLoading(async () => {
        const result: any = await libraryService.addBook(newBook);
        if (result.success && result.book) {
            setBooks(prev => [...prev, result.book!]);
            addNotification('success', `Book "${result.book.title}" added successfully.`);
        }
        return { success: result.success, message: result.message };
    });
  };

  const handleInviteLibrarian = async (data: { user: string, pass: string, email: string }): Promise<{ success: boolean, message?: string }> => {
    return await withLoading(async () => {
        const result: any = await libraryService.inviteLibrarian(data);
        if (result.success && result.librarian) {
            setLibrarians(prev => [...prev, result.librarian!]);
            addNotification('success', `Librarian account for "${result.librarian.username}" created successfully.`);
        }
        return { success: result.success, message: result.message };
    });
  };

  const handleBookImport = async (importedBooks: Book[]) => {
    await withLoading(async () => {
        const result: any = await libraryService.importBooks(importedBooks);
        setBooks(prev => [...prev, ...result.newBooks]);
        addNotification('success', `${result.newBooks.length} new book(s) imported successfully.`);
        if (result.duplicateCount > 0) {
            addNotification('info', `${result.duplicateCount} duplicate book(s) were skipped.`);
        }
    });
  };

  const handleSearch = async (query: string) => {
    setIsSearching(true);
    if (!query) {
      setSearchResultSerials(null);
      setIsSearching(false);
      return;
    }
    const result = await findBooksWithGemini(query, books);
    if(result.success) {
      setSearchResultSerials(result.data || []);
    } else {
      addNotification('error', result.message || "Failed to search for books.");
    }
    setIsSearching(false);
  };

  const activeCheckouts = useMemo(() => 
    new Set(
      checkoutRecords
        .filter(r => r.returnDate === null)
        .map(r => r.bookSerialNumber)
    ), 
  [checkoutRecords]);

  const displayedBooks = useMemo(() => {
      const sourceBooks = searchResultSerials === null
          ? books
          : books.filter(b => searchResultSerials.includes(b.serialNumber));
      
      const filteredByCategory = categoryFilter.length > 0
          ? sourceBooks.filter(b => categoryFilter.includes(b.category))
          : sourceBooks;
      
      const filteredByAvailability = filteredByCategory.filter(book => {
          if (availabilityFilter === 'all') return true;
          const isUnavailable = activeCheckouts.has(book.serialNumber);
          return availabilityFilter === 'available' ? !isUnavailable : isUnavailable;
      });

      return filteredByAvailability;
  }, [books, searchResultSerials, categoryFilter, availabilityFilter, activeCheckouts]);

  const handleBookSelect = (book: Book) => {
    setSelectedBook(book);
  };

  const handleCloseModal = () => {
    setSelectedBook(null);
    setReturnError(null);
  };

  const handleCheckout = async () => {
    if (!selectedBook || !currentReader) return;
    await withLoading(async () => {
        const newRecord = await libraryService.checkoutBook(selectedBook.serialNumber, currentReader.id);
        setCheckoutRecords(prev => [...prev, newRecord]);
        addNotification('success', `You've checked out "${selectedBook.title}".`);
        handleCloseModal();
    });
  };
  
  const handleReturn = async (password: string) => {
    if (!selectedBook || !currentReader) return;
    await withLoading(async () => {
        setReturnError(null);
        const result: any = await libraryService.returnBook(selectedBook.serialNumber, currentReader.id, password);
        if (result.success && result.record) {
            setCheckoutRecords(prev => prev.map(rec => rec.id === result.record!.id ? result.record! : rec));
            addNotification('success', `You've returned "${selectedBook.title}".`);
            handleCloseModal();
        } else {
            setReturnError(result.message || "An unknown error occurred.");
        }
    });
  };

  const clearReturnError = () => setReturnError(null);

  const getActiveCheckoutForBook = useCallback((book: Book | null): CheckoutRecord | undefined => {
    if (!book) return undefined;
    return checkoutRecords.find(r => r.bookSerialNumber === book.serialNumber && r.returnDate === null);
  }, [checkoutRecords]);
  
  if (isAppLoading) {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center">
            <SpinnerIcon className="w-16 h-16 text-gray-200 fill-blue-600" />
            <p className="mt-4 text-lg text-gray-700">Loading Library...</p>
        </div>
    );
  }

  const ReaderView = () => (
    <>
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <BookOpenIcon className="h-8 w-8 text-blue-600"/>
            <h1 className="text-2xl font-bold text-gray-900">Gemini Library Finder</h1>
             <span className="hidden sm:inline text-sm text-gray-600">| Welcome, {currentReader!.username}!</span>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 transition-transform active:scale-95"
          >
             <LogoutIcon className="h-5 w-5"/>
            <span>Logout</span>
          </button>
        </div>
      </header>

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
          <>
            <div className="text-center mb-8">
              <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Find Your Next Read</h2>
              <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-600">
                Just tell our AI assistant what you're in the mood for, and we'll find the perfect book for you from our shelves.
              </p>
            </div>
            <SearchBar onSearch={handleSearch} isLoading={isSearching} />
            <FilterBar 
              onCategoryChange={setCategoryFilter}
              onAvailabilityChange={setAvailabilityFilter}
              selectedCategories={categoryFilter}
              availabilityFilter={availabilityFilter}
            />
            
            <BookTable 
              books={displayedBooks} 
              activeCheckouts={activeCheckouts}
              onBookSelect={handleBookSelect}
            />
          </>
      </main>
    </>
  );

  const AdminView = () => (
    <>
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <BookOpenIcon className="h-8 w-8 text-blue-600"/>
            <h1 className="text-2xl font-bold text-gray-900">Library Admin Portal</h1>
             <span className="hidden sm:inline text-sm text-gray-600">| Welcome, {currentAdmin!.username}! ({currentAdmin!.role})</span>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 transition-transform active:scale-95"
          >
             <LogoutIcon className="h-5 w-5"/>
            <span>Logout</span>
          </button>
        </div>
      </header>

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <AdminDashboard 
            records={checkoutRecords} 
            books={books} 
            readers={readers} 
            librarians={librarians}
            pendingRequests={pendingLibrarianRequests}
            currentAdmin={currentAdmin}
            onAddBook={handleAddBook} 
            onBookImport={handleBookImport} 
            onInviteLibrarian={handleInviteLibrarian}
            onApproveRequest={handleApproveLibrarianRequest}
            onDenyRequest={handleDenyLibrarianRequest}
            addNotification={addNotification} 
        />
      </main>
    </>
  );

  const renderCurrentView = () => {
    if (currentUserRole === 'admin' && currentAdmin && appMode === 'admin') {
      return <AdminView />;
    }
    if (currentUserRole === 'reader' && currentReader) {
      return <ReaderView />;
    }
    return (
      <Login
        onLogin={handleLogin}
        onSocialLogin={handleSocialLogin}
        onSignUp={handleSignUp}
        onInitiateRecovery={handleInitiatePasswordRecovery}
        onResetPassword={handleResetPassword}
        onForgotUsername={handleForgotUsername}
        error={loginError}
        isLoading={isAuthLoading}
        clearError={clearLoginError}
      />
    );
  };


  return (
    <div className="min-h-screen">
      <NotificationContainer notifications={notifications} onDismiss={id => setNotifications(prev => prev.filter(n => n.id !== id))} />
      
      {renderCurrentView()}

      {selectedBook && currentUserRole === 'reader' && (
        <CheckoutModal 
          book={selectedBook}
          activeCheckout={getActiveCheckoutForBook(selectedBook)}
          currentReader={currentReader}
          isLoading={isAuthLoading}
          returnError={returnError}
          onClose={handleCloseModal}
          onCheckout={handleCheckout}
          onReturn={handleReturn}
          onClearReturnError={clearReturnError}
        />
      )}
      {socialLoginProvider && (
        <SocialLoginModal
          provider={socialLoginProvider}
          onClose={() => setSocialLoginProvider(null)}
          onAccountSelect={handleSocialAccountSelected}
          isLoading={isAuthLoading}
        />
      )}
      {pendingSocialSignup && (
        <ChooseUsernameModal
            pendingSocialData={pendingSocialSignup}
            onCompleteSignup={handleCompleteSocialSignup}
            onCancel={() => setPendingSocialSignup(null)}
            isLoading={isAuthLoading}
        />
       )}
    </div>
  );
}

export default App;