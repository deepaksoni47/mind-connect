require('dotenv').config();

async function listModels() {
  const key = process.env.AI_PROVIDER_KEY;
  if (!key) { console.error("No key"); return; }

  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;
  console.log("Fetching models from:", url);

  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (!response.ok) {
      console.error("Error listing models:", JSON.stringify(data, null, 2));
    } else {
      console.log("Available Models:");
      if (data.models) {
        data.models.forEach(m => {
          if (m.name.includes('gemini')) {
             console.log(`- ${m.name} (${m.supportedGenerationMethods.join(', ')})`);
          }
        });
      } else {
        console.log("No models found in response.");
      }
    }
  } catch (error) {
    console.error("Fetch error:", error);
  }
}

listModels();
