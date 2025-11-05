// Direct test of Gemini API to debug the issue
import { GoogleGenAI } from "@google/genai";
import dotenv from 'dotenv';

dotenv.config();

async function testGeminiDirect() {
  console.log('🔍 Testing Gemini API Directly...\n');
  
  console.log('1️⃣ Environment Check:');
  console.log('API_KEY exists:', !!process.env.API_KEY);
  console.log('API_KEY length:', process.env.API_KEY?.length || 0);
  console.log('API_KEY prefix:', process.env.API_KEY?.substring(0, 10) + '...');
  
  try {
    console.log('\n2️⃣ Initializing GoogleGenAI...');
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    console.log('✅ GoogleGenAI initialized successfully');
    
    console.log('\n3️⃣ Testing Simple Prompt...');
    const result = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: "Say hello and confirm you're working correctly.",
    });
    
    console.log('✅ Simple test successful!');
    console.log('Response:', result.text);
    
    console.log('\n4️⃣ Testing Library Search...');
    const books = [
      {
        serialNumber: "TEST001",
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        category: "Fiction",
        description: "A classic American novel about the Jazz Age"
      }
    ];
    
    const libraryPrompt = `You are a library assistant. A user wants: "I want a classic American novel"
    
Library books:
${JSON.stringify(books, null, 2)}

Return only the serial numbers as JSON with key "matchingSerialNumbers"`;
    
    const libraryResult = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: libraryPrompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    
    console.log('✅ Library search test successful!');
    console.log('Response:', libraryResult.text);
    
  } catch (error) {
    console.log('❌ Error:', error.message);
    
    if (error.stack) {
      console.log('\nStack trace:');
      console.log(error.stack);
    }
    
    // Check for specific Google AI errors
    if (error.message?.includes('API_KEY')) {
      console.log('\n🔧 API Key Issues:');
      console.log('1. Check if the API key is valid');
      console.log('2. Ensure API key has proper permissions');
      console.log('3. Verify the key starts with "AIza"');
    }
    
    if (error.message?.includes('quota')) {
      console.log('\n🔧 Quota Issues:');
      console.log('1. API quota may be exceeded');
      console.log('2. Check Google AI Studio usage limits');
    }
  }
}

testGeminiDirect().catch(console.error);