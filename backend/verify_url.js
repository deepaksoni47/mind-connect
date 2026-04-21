require('dotenv').config();

async function testUrl() {
  // Override URL to test available model
  const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
  const key = process.env.AI_PROVIDER_KEY;
  
  if (!url || !key) {
    console.error("Missing URL or KEY in .env");
    return;
  }

  const fullUrl = `${url}?key=${key}`;
  console.log("Testing URL:", url);
  console.log("Key:", key.substring(0, 5) + "...");

  const body = {
    contents: [{
      parts: [{ text: "Hello, are you working?" }]
    }]
  };

  try {
    const response = await fetch(fullUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
        const errText = await response.text();
        console.error(`FAILED: ${response.status} ${response.statusText}`);
        console.error("Response:", errText);
    } else {
        const data = await response.json();
        console.log("SUCCESS!");
        console.log("Response:", JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.error("Request failed:", error);
  }
}

testUrl();
