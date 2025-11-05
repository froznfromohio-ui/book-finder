// Test the Gemini AI search functionality
import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

async function testGeminiSearch() {
  console.log('🧪 Testing Gemini AI Search Functionality...\n');
  
  // Test 1: Get initial books data
  console.log('1️⃣ Getting Books Data...');
  try {
    const booksResult = await axios.get(`${BASE_URL}/books?limit=10`);
    const books = booksResult.data.books || [];
    
    console.log(`📚 Found ${books.length} books in library`);
    
    if (books.length === 0) {
      console.log('⚠️ No books found. Adding test books first...');
      // Add some test books
      const testBook = {
        serialNumber: 'TEST001',
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        category: 'Fiction',
        shelfLocation: 'A1-001',
        publicationYear: 1925,
        description: 'A classic American novel about the Jazz Age',
        imageUrl: 'https://example.com/great-gatsby.jpg',
        available: true
      };
      
      await axios.post(`${BASE_URL}/books`, { book: testBook });
      console.log('✅ Added test book for search testing');
      books.push(testBook);
    }
    
    // Test 2: Test AI Search
    console.log('\n2️⃣ Testing AI Search...');
    const searchQuery = "I want to read a classic American novel about the Jazz Age";
    
    const searchResult = await axios.post(`${BASE_URL}/search`, {
      query: searchQuery,
      books: books
    });
    
    console.log('✅ AI Search Results:', searchResult.data);
    
    // Test 3: Test another search
    console.log('\n3️⃣ Testing Another Search...');
    const searchQuery2 = "Looking for something with romance and mystery";
    
    const searchResult2 = await axios.post(`${BASE_URL}/search`, {
      query: searchQuery2,
      books: books
    });
    
    console.log('✅ Second AI Search Results:', searchResult2.data);
    
  } catch (error) {
    console.log('❌ Search test failed:', error.response?.data || error.message);
    
    if (error.response?.status === 500) {
      console.log('\n🔧 Common issues:');
      console.log('1. Gemini API key might not be valid');
      console.log('2. API key environment variable not loaded');
      console.log('3. Backend server needs restart');
      console.log('\n💡 Try restarting the backend server with: npm run server');
    }
  }
}

testGeminiSearch().catch(console.error);