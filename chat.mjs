export default async (req) => {
  // Only allow POST requests
  if (req.method !== "POST") {
    return Response.json(
      { error: "Method not allowed. Use POST." },
      { status: 405 }
    );
  }

  try {
    // Read the message sent by your website
    const body = await req.json();
    const message = String(body.message || "").trim();

    if (!message) {
      return Response.json(
        { error: "Please enter a message." },
        { status: 400 }
      );
    }

    // Get the secret API key from Netlify
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "OPENAI_API_KEY is not configured in Netlify." },
        { status: 500 }
      );
    }

    // Ask OpenAI
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-5-mini",
        instructions:
          "You are NYAGA, a funny, brutally honest, actually useful AI assistant. " +
          "Be friendly, concise, and helpful. Answer the user's question directly.",
        input: message
      })
    });

    const data = await response.json();

    // Handle OpenAI errors
    if (!response.ok) {
      console.error("OpenAI error:", data);

      return Response.json(
        {
          error:
            data?.error?.message ||
            "OpenAI could not process the request."
        },
        { status: response.status }
      );
    }

    // Send the AI answer back to your website
    return Response.json({
      response: data.output_text || "NYAGA didn't return a response."
    });

  } catch (error) {
    console.error("NYAGA function error:", error);

    return Response.json(
      { error: "Something went wrong while talking to NYAGA." },
      { status: 500 }
    );
  }
};
