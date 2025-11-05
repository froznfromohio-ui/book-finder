import { Book } from '../types';

export const findBooksWithGemini = async (query: string, books: Book[]): Promise<{ success: boolean; data?: string[]; message?: string; }> => {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Simple mock search implementation
    const matchingBooks = books.filter(book => {
      const searchQuery = query.toLowerCase();
      return (
        book.title.toLowerCase().includes(searchQuery) ||
        book.author.toLowerCase().includes(searchQuery) ||
        book.description.toLowerCase().includes(searchQuery) ||
        book.category.toLowerCase().includes(searchQuery)
      );
    });
    
    return {
      success: true,
      data: matchingBooks.map(book => book.serialNumber)
    };
  } catch (error) {
    console.error('Gemini search error:', error);
    return {
      success: false,
      message: 'An error occurred while searching for books'
    };
  }
};