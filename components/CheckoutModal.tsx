import React, { useState, useEffect } from 'react';
import { Book, CheckoutRecord, Reader } from '../types';
import { CATEGORY_COLORS } from '../constants';
import { CloseIcon, EyeIcon, EyeSlashIcon, SpinnerIcon } from './icons';

interface CheckoutModalProps {
  book: Book;
  activeCheckout: CheckoutRecord | undefined;
  currentReader: Reader | null;
  isLoading: boolean;
  returnError: string | null;
  onClose: () => void;
  onCheckout: () => void;
  onReturn: (password: string) => void;
  onClearReturnError: () => void;
}

const CheckoutModal: React.FC<CheckoutModalProps> = ({ book, activeCheckout, currentReader, isLoading, returnError, onClose, onCheckout, onReturn, onClearReturnError }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const isAvailable = !activeCheckout;
  const canReturn = activeCheckout && currentReader && activeCheckout.readerId === currentReader.id;

  useEffect(() => {
    if (returnError) {
        setPassword('');
    }
  }, [returnError]);

  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim() && !isLoading) {
        onReturn(password.trim());
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (returnError) {
      onClearReturnError();
    }
    setPassword(e.target.value);
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
      <div className="relative mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white border-gray-200">
        <div className="absolute top-0 right-0 pt-4 pr-4">
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <CloseIcon className="w-6 h-6"/>
          </button>
        </div>
        <div className="mt-3 text-center">
          <h3 className="text-lg leading-6 font-medium text-gray-900">{book.title}</h3>
          <p className="text-sm text-gray-600">{book.author}</p>
          <div className="mt-2 flex justify-center items-center gap-4">
              <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${CATEGORY_COLORS[book.category]}`}>
                  {book.category}
              </span>
              <span className="text-sm font-semibold text-gray-800">Shelf: {book.shelfLocation}</span>
          </div>

          <div className="mt-6 border-t border-gray-200 pt-4">
            <h4 className="text-md font-semibold text-gray-900">Digital Yellow Card</h4>
            {isAvailable ? (
              <div className="mt-4">
                <p className="text-sm text-emerald-600 mb-2">This book is available.</p>
                <p className="text-sm text-gray-700 mb-4">You are logged in as <span className="font-bold">{currentReader?.username}</span>.</p>
                <div className="mt-4">
                  <button onClick={onCheckout} disabled={isLoading} className="w-full text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                    {isLoading ? <><SpinnerIcon /> Processing...</> : 'Checkout Book'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 text-left p-4 bg-gray-100 rounded-lg">
                <p className="text-sm text-amber-600 font-semibold">This book is currently unavailable.</p>
                {canReturn ? (
                  <form onSubmit={handleReturnSubmit} className="mt-4">
                    <p className="text-sm text-gray-700 mb-2">You checked out this book. Enter your password to return it.</p>
                    <div className="relative">
                        <label htmlFor="password" className="sr-only">Password</label>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            id="password"
                            value={password}
                            onChange={handlePasswordChange}
                            className="shadow-sm bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
                            placeholder="Enter your password"
                            required
                        />
                         <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500"
                        >
                            {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                        </button>
                    </div>
                    {returnError && <p className="text-red-500 text-xs mt-1">{returnError}</p>}
                    <div className="mt-4">
                        <button type="submit" disabled={isLoading} className="w-full text-white bg-emerald-600 hover:bg-emerald-700 focus:ring-4 focus:outline-none focus:ring-emerald-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                             {isLoading ? <><SpinnerIcon /> Processing...</> : 'Confirm Return'}
                        </button>
                    </div>
                  </form>
                ) : (
                    <p className="text-sm text-gray-700 mt-2">
                        This book was checked out by another reader.
                    </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;