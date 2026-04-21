require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function test() {
  const apiKey = process.env.AI_PROVIDER_KEY;
  if (!apiKey) {
    console.error("AI_PROVIDER_KEY not found in env");
    return;
  }
  console.log("Key found:", apiKey.substring(0, 10) + "...");

const models = ["gemini-1.5-flash", "gemini-2.0-flash", "gemini-pro", "gemini-1.5-pro", "gemini-1.0-pro"];

  for (const modelName of models) {
    console.log(`Testing model: ${modelName}...`);
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent("Hello");
      const response = await result.response;
      console.log(`SUCCESS with ${modelName}!`);
      console.log("Response:", response.text());
      return; 
    } catch (error) {
      console.error(`Failed with ${modelName}:`);
      console.error(JSON.stringify(error, null, 2));
      // Also try to read error.response if available
      if (error.response) {
         try {
             const body = await error.response.json();
             console.error("Response body:", JSON.stringify(body, null, 2));
         } catch (e) { console.error("Could not read response body"); }
      }
    }
  }
  console.log("All models failed.");
}

test();
