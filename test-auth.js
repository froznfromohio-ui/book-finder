// Test authentication with real backend API
import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

async function testAuth() {
  console.log('🧪 Testing Authentication with Real Backend...\n');
  
  // Test 1: Create a new reader account
  console.log('1️⃣ Testing Signup...');
  try {
    const signupResult = await axios.post(`${BASE_URL}/auth/signup`, {
      credentials: {
        user: 'testuser123',
        pass: 'testpass123',
        email: 'testuser@example.com'
      }
    });
    
    console.log('✅ Signup successful:', signupResult.data);
  } catch (error) {
    console.log('❌ Signup failed:', error.response?.data || error.message);
  }
  
  // Test 2: Login with the created account
  console.log('\n2️⃣ Testing Login...');
  try {
    const loginResult = await axios.post(`${BASE_URL}/auth/login`, {
      role: 'reader',
      credentials: {
        user: 'testuser@example.com',
        pass: 'testpass123'
      }
    });
    
    console.log('✅ Login successful:', loginResult.data);
  } catch (error) {
    console.log('❌ Login failed:', error.response?.data || error.message);
  }
  
  // Test 3: Test with existing mock account
  console.log('\n3️⃣ Testing Login with Mock Account...');
  try {
    const loginResult = await axios.post(`${BASE_URL}/auth/login`, {
      role: 'reader',
      credentials: {
        user: 'alice@example.com',
        pass: 'alice123'
      }
    });
    
    console.log('✅ Mock account login successful:', loginResult.data);
  } catch (error) {
    console.log('❌ Mock account login failed:', error.response?.data || error.message);
  }
}

testAuth().catch(console.error);