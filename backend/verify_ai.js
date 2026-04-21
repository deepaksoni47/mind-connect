const BASE_URL = 'http://127.0.0.1:4000/api/v1';

async function runVerification() {
  try {
    console.log("1. Creating anonymous session...");
    const authRes = await fetch(`${BASE_URL}/auth/anonymous`, {
      method: "POST",
    });
    const authData = await authRes.json();
    if (!authRes.ok) throw new Error(`Auth failed: ${JSON.stringify(authData)}`);
    console.log("   Session created. Token:", authData.sessionToken?.substring(0, 10) + "...");

    const headers = {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${authData.sessionToken}`,
    };

    console.log("2. Creating AI chat...");
    const chatRes = await fetch(`${BASE_URL}/chats`, {
      method: "POST",
      headers,
      body: JSON.stringify({ type: "ai" }),
    });
    const chatData = await chatRes.json();
    if (!chatRes.ok) throw new Error(`Create chat failed: ${JSON.stringify(chatData)}`);
    const chatId = chatData.chatId;
    console.log("   Chat created. ID:", chatId);

    console.log("3. Sending message to AI...");
    const msgRes = await fetch(`${BASE_URL}/chats/${chatId}/messages`, {
      method: "POST",
      headers,
      body: JSON.stringify({ content: "Hello! Briefly tell me what you are." }),
    });
    const msgData = await msgRes.json();
    if (!msgRes.ok) throw new Error(`Send message failed: ${JSON.stringify(msgData)}`);
    console.log("   Message sent. Waiting for AI response...");

    // Poll for response
    let aiMessage = null;
    for (let i = 0; i < 10; i++) {
        await new Promise(r => setTimeout(r, 1000));
        console.log(`   Polling messages (attempt ${i+1})...`);
        const listRes = await fetch(`${BASE_URL}/chats/${chatId}/messages`, { headers });
        const listData = await listRes.json();
        const messages = listData.messages || [];
        aiMessage = messages.find(m => m.senderType === 'ai');
        if (aiMessage) break;
    }

    if (aiMessage) {
        console.log("SUCCESS: AI Responded!");
        console.log("AI Response:", aiMessage.content);
        if (aiMessage.content.includes("I am here with you") && !aiMessage.content.includes("System Error")) {
            console.warn("WARNING: Fallback response detected.");
        } else if (aiMessage.content.includes("System Error")) {
             console.error("FAILURE: System Error returned by AI: ", aiMessage.content);
        }
    } else {
        console.error("FAILURE: No AI response received after polling.");
    }

  } catch (error) {
    console.error("Verification script failed:", error);
  }
}

runVerification();
