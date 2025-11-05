import { Book } from '../types';
import { apiClient } from './apiClient';

export const findBooksWithGemini = async (query: string, books: Book[]): Promise<{ success: boolean; data?: string[]; message?: string; }> => {
  try {
    const result = await apiClient.post<{ success: boolean; data?: string[]; message?: string }>('/search', { query, books });
    return result;
  } catch (error) {
    console.error('Gemini search error:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'An error occurred while searching for books'
    };
  }
};