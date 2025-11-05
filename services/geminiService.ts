
import { Book } from '../types';
import axios from 'axios';

const AI_MODELS = [
  'google/gemini-2.0-flash-exp:free',
  'google/gemini-1.5-flash',
  'meta-llama/llama-3.1-70b-instruct:free',
  'microsoft/wizardlm-2-8x22b:free'
];

export const findBooksWithGemini = async (query: string, books: Book[]): Promise<{ success: boolean; data?: string[]; message?: string; }> => {
  const apiKey = process.env.OPENROUTER_API_KEY || process.env.API_KEY;
  
  if (!apiKey) {
    return { success: false, message: 'OpenRouter API key not configured' };
  }

  const prompt = `You are an intelligent library assistant. A reader is looking for a book and described their interest as: "${query}".

Based on this query, search through the following list of available books and identify which ones are a good match.

Library Catalog:
${books.map(book =>
  `Serial: ${book.serialNumber}, Title: "${book.title}", Author: "${book.author}", Category: ${book.category}, Description: "${book.description}"`
).join('\n')}

Return ONLY a JSON array of matching serial numbers. Example format: ["BOOK001", "BOOK002"]`;

  for (let i = 0; i < AI_MODELS.length; i++) {
    try {
      console.log(`🤖 Trying AI model: ${AI_MODELS[i]} (${i + 1}/${AI_MODELS.length})`);
      
      const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
        model: AI_MODELS[i],
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 500,
        timeout: 10000
      }, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:5173',
          'X-Title': 'Gemini Library Book Finder'
        }
      });

      const content = response.data.choices[0]?.message?.content;
      if (!content) {
        console.log(`❌ No content from ${AI_MODELS[i]}`);
        continue;
      }

      console.log(`✅ Success with ${AI_MODELS[i]}`);
      console.log(`📝 Response: ${content.substring(0, 200)}...`);

      // Try to extract JSON array from the response
      let serialNumbers: string[] = [];
      
      try {
        // First try parsing as direct JSON
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed)) {
          serialNumbers = parsed;
        } else if (parsed.matchingSerialNumbers) {
          serialNumbers = parsed.matchingSerialNumbers;
        }
      } catch {
        // If that fails, try to extract array from text
        const arrayMatch = content.match(/\[.*\]/);
        if (arrayMatch) {
          try {
            const parsed = JSON.parse(arrayMatch[0]);
            if (Array.isArray(parsed)) {
              serialNumbers = parsed;
            }
          } catch {
            // Last resort: extract quoted strings
            const quotedMatches = content.match(/"([^"]+)"/g);
            if (quotedMatches) {
              serialNumbers = quotedMatches.map(match => match.replace(/"/g, ''));
            }
          }
        }
      }

      if (serialNumbers.length > 0) {
        console.log(`🎯 Found ${serialNumbers.length} matching books:`, serialNumbers);
        return { success: true, data: serialNumbers };
      } else {
        console.log(`⚠️ Model ${AI_MODELS[i]} returned no valid serial numbers`);
        continue;
      }

    } catch (error: any) {
      console.log(`❌ Error with ${AI_MODELS[i]}:`, error.response?.data?.error?.message || error.message);
      
      // If it's a rate limit (429), try the next model
      if (error.response?.status === 429) {
        console.log(`⏳ Rate limited, trying next model...`);
        continue;
      }
      
      // For other errors, continue to next model
      continue;
    }
  }

  // If all models fail, return a graceful fallback
  console.log(`💡 All AI models failed, using keyword-based search fallback`);
  
  // Simple keyword-based fallback
  const queryWords = query.toLowerCase().split(/\s+/);
  const matchingBooks = books.filter(book => {
    const searchText = `${book.title} ${book.author} ${book.category} ${book.description}`.toLowerCase();
    return queryWords.some(word => searchText.includes(word));
  });
  
  const fallbackResults = matchingBooks.map(book => book.serialNumber);
  
  if (fallbackResults.length > 0) {
    return {
      success: true,
      data: fallbackResults,
      message: `AI search temporarily unavailable. Used keyword matching to find ${fallbackResults.length} book(s).`
    };
  } else {
    return {
      success: false,
      message: 'AI search temporarily unavailable. Please try again later or use different search terms.'
    };
  }
};
