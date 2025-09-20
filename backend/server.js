import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import path from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Cache control middleware to prevent caching in iframe
app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  next();
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Chat endpoint that proxies to n8n
app.post("/api/chat", async (req, res) => {
  try {
    const { message, conversationId } = req.body;
    console.log(`Received chat message: ${message}`);
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL;

    if (!n8nWebhookUrl) {
      console.error("N8N_WEBHOOK_URL environment variable not set");
      return res
        .status(500)
        .json({ error: "Automation system not configured" });
    }

    console.log(`Sending message to n8n: ${message}`);

    // Forward the request to n8n
    const response = await fetch(n8nWebhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message,
        conversationId,
        timestamp: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      console.error(
        `n8n webhook error: ${response.status} ${response.statusText}`,
      );
      return res.json("Failed to process message with automation system");
    }

    const result = await response.text();
    console.log(`Received response from n8n: ${result}`);

    // Parse JSON response and extract the text content
    let messageContent;
    try {
      const jsonResponse = JSON.parse(result);
      console.log('Parsed JSON response:', JSON.stringify(jsonResponse, null, 2));
      
      // Handle array response with output key: [{"output": "text"}]
      if (Array.isArray(jsonResponse) && jsonResponse.length > 0 && jsonResponse[0].output) {
        messageContent = jsonResponse[0].output;
        console.log('Extracted from array.output:', messageContent);
      } 
      // Handle direct object response with output key: {"output": "text"}
      else if (jsonResponse.output) {
        messageContent = jsonResponse.output;
        console.log('Extracted from object.output:', messageContent);
      }
      // Extract the actual message content from other common JSON response formats
      else {
        messageContent = jsonResponse.message || 
                        jsonResponse.response || 
                        jsonResponse.text || 
                        jsonResponse.content || 
                        jsonResponse.reply ||
                        result; // fallback to raw result if no known key found
        console.log('Extracted from fallback logic:', messageContent);
      }
    } catch (parseError) {
      // If it's not JSON, use the raw result as-is
      console.log('Response is not JSON, using as plain text');
      messageContent = result;
    }

    console.log('Final message content being sent:', messageContent);

    res.json({
      message: messageContent || "Thank you for your message. How else can I help you?",
      conversationId,
    });
  } catch (error) {
    console.error("Error processing chat message:", error);
    res.status(500).json({
      error:
        "I'm sorry, I'm having trouble connecting right now. Please try again later!!!.",
    });
  }
});

// File upload endpoint (placeholder for future implementation)
app.post("/api/upload", (req, res) => {
  res.status(501).json({ error: "File upload not yet implemented" });
});

// Serve static files from the dist directory (for production)
const distPath = path.join(__dirname, "..", "dist");
app.use(express.static(distPath));

// Handle React Router - send all non-API requests to index.html
app.get("*", (req, res) => {
  if (req.path.startsWith("/api/")) {
    res.status(404).json({ error: "API endpoint not found" });
  } else {
    res.sendFile(path.join(distPath, "index.html"));
  }
});

app.listen(port, "0.0.0.0", () => {
  console.log(`🚀 Atlas CNB Backend server running on http://0.0.0.0:${port}`);
  console.log(
    `N8N Webhook URL: ${process.env.N8N_WEBHOOK_URL || "Not configured"}`,
  );
});
