// Test the checkout functionality and identify issues
import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

async function debugCheckout() {
  console.log('🔍 Debugging Checkout Functionality...\n');
  
  try {
    // Test 1: Get initial data
    console.log('1️⃣ Getting initial data...');
    const initialData = await axios.get(`${BASE_URL}/initial-data`);
    console.log('✅ Initial data retrieved');
    console.log(`📚 Books available: ${initialData.data.books?.length || 0}`);
    console.log(`👥 Readers: ${initialData.data.readers?.length || 0}`);
    
    // Test 2: Login as reader
    console.log('\n2️⃣ Testing reader login...');
    const loginResult = await axios.post(`${BASE_URL}/auth/login`, {
      role: 'reader',
      credentials: {
        user: 'test_reader',
        pass: 'password123'
      }
    });
    
    console.log('✅ Reader login successful:', loginResult.data);
    const readerId = loginResult.data.user?._id;
    console.log(`👤 Reader ID: ${readerId}`);
    
    // Test 3: Get available books
    console.log('\n3️⃣ Getting available books...');
    const booksResult = await axios.get(`${BASE_URL}/books?available=true`);
    console.log(`📚 Available books: ${booksResult.data.books?.length || 0}`);
    
    if (booksResult.data.books && booksResult.data.books.length > 0) {
      const testBook = booksResult.data.books[0];
      console.log(`📖 Test book: ${testBook.title} (${testBook.serialNumber})`);
      
      // Test 4: Try to checkout the book
      console.log('\n4️⃣ Testing book checkout...');
      try {
        const checkoutResult = await axios.post(`${BASE_URL}/checkout`, {
          bookSerialNumber: testBook.serialNumber,
          readerId: readerId
        }, {
          headers: {
            'Authorization': `Bearer ${loginResult.data.token}`
          }
        });
        
        console.log('✅ Checkout successful:', checkoutResult.data);
      } catch (checkoutError) {
        console.log('❌ Checkout failed:', checkoutError.response?.data || checkoutError.message);
        
        // Debug specific checkout issues
        if (checkoutError.response?.status === 401) {
          console.log('🔧 Authentication issue - token might not be working');
        }
        
        if (checkoutError.response?.status === 404) {
          console.log('🔧 Book or reader not found issue');
        }
        
        if (checkoutError.response?.status === 400) {
          console.log('🔧 Validation issue - book might not be available');
        }
      }
    } else {
      console.log('⚠️ No available books found for checkout testing');
    }
    
    // Test 5: Test other API endpoints
    console.log('\n5️⃣ Testing other API endpoints...');
    
    // Test checkout records
    const recordsResult = await axios.get(`${BASE_URL}/checkout-records?readerId=${readerId}`, {
      headers: {
        'Authorization': `Bearer ${loginResult.data.token}`
      }
    });
    console.log('📋 Checkout records:', recordsResult.data);
    
  } catch (error) {
    console.log('❌ General error:', error.message);
    
    if (error.response) {
      console.log(`📊 HTTP Error ${error.response.status}:`, error.response.data);
    }
    
    if (error.request) {
      console.log('🌐 Network error - server might not be running');
    }
  }
}

debugCheckout().catch(console.error);