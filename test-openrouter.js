// Test OpenRouter API directly
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

async function testOpenRouter() {
  console.log('🧪 Testing OpenRouter API...\n');
  
  const apiKey = process.env.OPENROUTER_API_KEY || process.env.API_KEY;
  console.log('API Key exists:', !!apiKey);
  console.log('API Key length:', apiKey?.length || 0);
  console.log('API Key prefix:', apiKey?.substring(0, 15) + '...');
  
  try {
    console.log('\n1️⃣ Testing simple request...');
    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: 'google/gemini-2.0-flash-exp:free',
      messages: [
        {
          role: 'user',
          content: 'Say hello and confirm you are working correctly.'
        }
      ],
      temperature: 0.3,
      max_tokens: 100
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'Gemini Library Book Finder'
      }
    });

    console.log('✅ Simple request successful!');
    console.log('Response:', response.data);
    
    console.log('\n2️⃣ Testing library search...');
    const libraryResponse = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: 'google/gemini-2.0-flash-exp:free',
      messages: [
        {
          role: 'user',
          content: `You are a library assistant. A user wants: "I want a classic American novel"

Library books:
- Serial: BOOK001, Title: "The Great Gatsby", Author: "F. Scott Fitzgerald", Category: Fiction, Description: "A classic American novel about the Jazz Age"
- Serial: BOOK002, Title: "To Kill a Mockingbird", Author: "Harper Lee", Category: Fiction, Description: "A powerful story about racial injustice"

Return ONLY a JSON array of matching serial numbers. Example: ["BOOK001"]`
        }
      ],
      temperature: 0.3,
      max_tokens: 100
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'Gemini Library Book Finder'
      }
    });

    console.log('✅ Library search successful!');
    console.log('Response:', libraryResponse.data);
    
  } catch (error) {
    console.log('❌ Error:', error.message);
    
    if (error.response) {
      console.log('\n📊 Response Error Details:');
      console.log('Status:', error.response.status);
      console.log('Headers:', error.response.headers);
      console.log('Data:', error.response.data);
    }
    
    if (error.request) {
      console.log('\n🌐 Request Error:');
      console.log(error.request);
    }
  }
}

testOpenRouter().catch(console.error);