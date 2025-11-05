import React, { useState } from 'react';
import { Book, Category } from '../types';
import { SpinnerIcon } from './icons';

interface AddBookFormProps {
  onAddBook: (book: Book) => Promise<{ success: boolean; message?: string }>;
}

const AddBookForm: React.FC<AddBookFormProps> = ({ onAddBook }) => {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<Category>(Category.Fiction);
  const [shelfLocation, setShelfLocation] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [publicationYear, setPublicationYear] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !author || !category || !shelfLocation || !serialNumber || !publicationYear || !description || !imageUrl) {
      setError('All fields are required.');
      return;
    }

    setIsLoading(true);
    setError('');
    const result = await onAddBook({
      title,
      author,
      category,
      shelfLocation,
      serialNumber,
      publicationYear: parseInt(publicationYear),
      description,
      imageUrl,
      available: true,
    });
    setIsLoading(false);

    if (result.success) {
      // Reset form
      setTitle('');
      setAuthor('');
      setCategory(Category.Fiction);
      setShelfLocation('');
      setSerialNumber('');
      setPublicationYear('');
      setDescription('');
      setImageUrl('');
    } else {
      setError(result.message || 'An unknown error occurred.');
    }
  };

  const handleInputChange = (setter: React.Dispatch<React.SetStateAction<any>>) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (error) {
      setError('');
    }
    setter(e.target.value);
  }

  return (
    <div className="p-6 bg-white border border-gray-200 rounded-lg shadow">
      <h3 className="text-xl font-semibold text-gray-900 mb-4">Add New Book to Catalog</h3>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="serialNumber" className="block mb-2 text-sm font-medium text-gray-900">Serial Number</label>
          <input type="text" id="serialNumber" value={serialNumber} onChange={e => { if (error) setError(''); setSerialNumber(e.target.value.toUpperCase()) }} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 placeholder:text-gray-500" placeholder="e.g., FIC-003" required aria-invalid={!!error} aria-describedby={error ? "add-book-error" : undefined} />
        </div>
        <div>
          <label htmlFor="title" className="block mb-2 text-sm font-medium text-gray-900">Title</label>
          <input type="text" id="title" value={title} onChange={handleInputChange(setTitle)} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 placeholder:text-gray-500" placeholder="The Great Gatsby" required aria-invalid={!!error} aria-describedby={error ? "add-book-error" : undefined} />
        </div>
        <div>
          <label htmlFor="author" className="block mb-2 text-sm font-medium text-gray-900">Author</label>
          <input type="text" id="author" value={author} onChange={handleInputChange(setAuthor)} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 placeholder:text-gray-500" placeholder="F. Scott Fitzgerald" required aria-invalid={!!error} aria-describedby={error ? "add-book-error" : undefined} />
        </div>
        <div>
          <label htmlFor="category" className="block mb-2 text-sm font-medium text-gray-900">Category</label>
          <select id="category" value={category} onChange={handleInputChange(setCategory)} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5" aria-invalid={!!error} aria-describedby={error ? "add-book-error" : undefined}>
            {Object.values(Category).map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="shelfLocation" className="block mb-2 text-sm font-medium text-gray-900">Shelf Location</label>
          <input type="text" id="shelfLocation" value={shelfLocation} onChange={handleInputChange(setShelfLocation)} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 placeholder:text-gray-500" placeholder="C3-03" required aria-invalid={!!error} aria-describedby={error ? "add-book-error" : undefined} />
        </div>
        <div>
          <label htmlFor="publicationYear" className="block mb-2 text-sm font-medium text-gray-900">Publication Year</label>
          <input type="number" id="publicationYear" value={publicationYear} onChange={handleInputChange(setPublicationYear)} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 placeholder:text-gray-500" placeholder="2023" required aria-invalid={!!error} aria-describedby={error ? "add-book-error" : undefined} />
        </div>
        <div>
          <label htmlFor="description" className="block mb-2 text-sm font-medium text-gray-900">Description</label>
          <input type="text" id="description" value={description} onChange={handleInputChange(setDescription)} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 placeholder:text-gray-500" placeholder="A classic novel..." required aria-invalid={!!error} aria-describedby={error ? "add-book-error" : undefined} />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="imageUrl" className="block mb-2 text-sm font-medium text-gray-900">Image URL</label>
          <input type="text" id="imageUrl" value={imageUrl} onChange={handleInputChange(setImageUrl)} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 placeholder:text-gray-500" placeholder="http://example.com/image.jpg" required aria-invalid={!!error} aria-describedby={error ? "add-book-error" : undefined} />
        </div>
        {error && <p id="add-book-error" className="text-red-500 text-sm md:col-span-2">{error}</p>}
        <div className="md:col-span-2">
          <button type="submit" disabled={isLoading} className="text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center w-full sm:w-auto transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
            {isLoading ? <><SpinnerIcon /> Adding...</> : 'Add Book'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddBookForm;
