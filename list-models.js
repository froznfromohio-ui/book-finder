// List available Gemini models
import { GoogleGenAI } from "@google/genai";
import dotenv from 'dotenv';

dotenv.config();

async function listModels() {
  console.log('🔍 Listing Available Gemini Models...\n');
  
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    console.log('Fetching available models...');
    const response = await ai.models.list();
    
    console.log('✅ Raw response type:', typeof response);
    console.log('✅ Raw response:', response);
    
    if (Array.isArray(response)) {
      console.log('✅ Available Models:');
      response.forEach(model => {
        console.log(`- ${model.name} (${model.displayName || 'No display name'})`);
        console.log(`  Supported Methods: ${model.supportedGenerationMethods?.join(', ') || 'N/A'}`);
        console.log('');
      });
    } else if (response.models) {
      console.log('✅ Available Models:');
      response.models.forEach(model => {
        console.log(`- ${model.name} (${model.displayName || 'No display name'})`);
        console.log(`  Supported Methods: ${model.supportedGenerationMethods?.join(', ') || 'N/A'}`);
        console.log('');
      });
    } else {
      console.log('🔧 Trying common model names instead...');
      const commonModels = ['gemini-1.5-flash', 'gemini-pro', 'gemini-1.5-pro'];
      
      for (const modelName of commonModels) {
        try {
          console.log(`\nTesting model: ${modelName}`);
          const testResult = await ai.models.generateContent({
            model: modelName,
            contents: "Say hello"
          });
          console.log(`✅ ${modelName} works!`);
          console.log(`Response: ${testResult.text.substring(0, 100)}...`);
          break;
        } catch (error) {
          console.log(`❌ ${modelName} failed: ${error.message}`);
        }
      }
    }
    
  } catch (error) {
    console.log('❌ Error listing models:', error.message);
  }
}

listModels().catch(console.error);