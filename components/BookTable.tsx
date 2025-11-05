import React from 'react';
import { Book, Category } from '../types';
import { CATEGORY_COLORS } from '../constants';

interface BookTableProps {
  books: Book[];
  activeCheckouts: Set<string>;
  onBookSelect: (book: Book) => void;
}

const BookRow: React.FC<{ book: Book; isAvailable: boolean; onSelect: () => void }> = ({ book, isAvailable, onSelect }) => {
  return (
    <tr className="bg-white border-b border-gray-200 hover:bg-gray-50">
      <td className="px-6 py-4 font-mono text-gray-500">{book.serialNumber}</td>
      <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
        {book.title}
      </th>
      <td className="px-6 py-4">{book.author}</td>
      <td className="px-6 py-4">
        <span className={`text-xs font-medium me-2 px-2.5 py-0.5 rounded-full ${CATEGORY_COLORS[book.category]}`}>
          {book.category}
        </span>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center">
          <div className={`h-2.5 w-2.5 rounded-full me-2 ${isAvailable ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
          {isAvailable ? 'Available' : 'Unavailable'}
        </div>
      </td>
      <td className="px-6 py-4 text-right">
        <button onClick={onSelect} className="font-medium text-blue-600 hover:text-blue-800 hover:underline">
          View
        </button>
      </td>
    </tr>
  );
};

const BookTable: React.FC<BookTableProps> = ({ books, activeCheckouts, onBookSelect }) => {
  if (books.length === 0) {
    return <div className="text-center text-gray-500 mt-8">No books match your current search and filters.</div>
  }

  return (
    <div className="relative overflow-x-auto shadow-md sm:rounded-lg mt-8">
      <table className="w-full text-sm text-left rtl:text-right text-gray-500">
        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3">Serial #</th>
            <th scope="col" className="px-6 py-3">Title</th>
            <th scope="col" className="px-6 py-3">Author</th>
            <th scope="col" className="px-6 py-3">Category</th>
            <th scope="col" className="px-6 py-3">Status</th>
            <th scope="col" className="px-6 py-3"><span className="sr-only">View</span></th>
          </tr>
        </thead>
        <tbody>
          {books.map((book) => (
            <BookRow 
              key={book.serialNumber} 
              book={book}
              isAvailable={!activeCheckouts.has(book.serialNumber)}
              onSelect={() => onBookSelect(book)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default BookTable;