// Create test accounts for the application
import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

async function createTestAccounts() {
  console.log('🧪 Creating Test Accounts for Library System...\n');
  
  // Test 1: Create a reader account
  console.log('1️⃣ Creating Reader Account...');
  try {
    const readerResult = await axios.post(`${BASE_URL}/auth/signup`, {
      credentials: {
        user: 'test_reader',
        pass: 'password123',
        email: 'reader@test.com'
      }
    });
    
    console.log('✅ Reader created:', readerResult.data);
  } catch (error) {
    console.log('❌ Reader creation failed:', error.response?.data || error.message);
  }
  
  // Test 2: Create a librarian account using inviteLibrarian endpoint
  console.log('\n2️⃣ Creating Librarian Account...');
  try {
    const librarianResult = await axios.post(`${BASE_URL}/librarians/invite`, {
      data: {
        user: 'test_librarian',
        pass: 'admin123',
        email: 'librarian@test.com'
      }
    });
    
    console.log('✅ Librarian created:', librarianResult.data);
  } catch (error) {
    console.log('❌ Librarian creation failed:', error.response?.data || error.message);
  }
  
  // Test 3: Create another librarian with admin role
  console.log('\n3️⃣ Creating Admin Librarian...');
  try {
    const adminResult = await axios.post(`${BASE_URL}/librarians/invite`, {
      data: {
        user: 'admin_librarian',
        pass: 'superadmin123',
        email: 'admin@test.com'
      }
    });
    
    console.log('✅ Admin Librarian created:', adminResult.data);
  } catch (error) {
    console.log('❌ Admin Librarian creation failed:', error.response?.data || error.message);
  }
  
  // Test 4: List existing accounts
  console.log('\n4️⃣ Listing Existing Accounts...');
  try {
    const readersResult = await axios.get(`${BASE_URL}/users/readers?page=1&limit=10`);
    console.log('📚 Readers:', readersResult.data);
    
    const librariansResult = await axios.get(`${BASE_URL}/users/librarians?page=1&limit=10`);
    console.log('👨‍💼 Librarians:', librariansResult.data);
  } catch (error) {
    console.log('❌ Failed to list accounts:', error.response?.data || error.message);
  }
}

createTestAccounts().catch(console.error);