import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import path from "path";
import { fileURLToPath } from "url";
import { verifyIdToken } from './auth/firebaseAdmin.js';
import dotenv from 'dotenv';
import { fetchConversations, upsertConversation, removeConversation, saveMessage, fetchUserMessages } from './db/mongoose.js';

// Load .env from multiple locations to support your setup
const __filenameDot = fileURLToPath(import.meta.url);
const __dirnameDot = path.dirname(__filenameDot);
// 1) backend/.env
dotenv.config({ path: path.join(__dirnameDot, '.env') });
// 2) project root .env
dotenv.config({ path: path.join(__dirnameDot, '..', '.env') });
// 3) default fallback to CWD
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
// Auth middleware (optional for public routes). For protected routes, use ensureAuth
const optionalAuth = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    console.log('🔍 Token extracted:', token ? 'Present' : 'Missing');
    
    if (token) {
      console.log('🔍 Attempting to verify Firebase token...');
      const decoded = await verifyIdToken(token);
      console.log('✅ Firebase token verified for user:', decoded.uid);
      req.user = { uid: decoded.uid, email: decoded.email };
    }
  } catch (e) {
    console.error('❌ Firebase token verification failed:', e.message);
    // ignore optional auth errors
  }
  next();
};

const ensureAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Missing auth token' });
    const decoded = await verifyIdToken(token);
    req.user = { uid: decoded.uid, email: decoded.email };
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid auth token' });
  }
};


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
app.post("/api/chat", optionalAuth, async (req, res) => {
  try {
    const { message, conversationId } = req.body;
    console.log(`Received chat message: ${message}`);
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Save user message immediately if authenticated
    console.log('🔍 Auth check - req.user:', req.user);
    console.log('🔍 Auth check - req.headers.authorization:', req.headers.authorization ? 'Present' : 'Missing');
    
    if (req.user?.uid) {
      try {
        await saveMessage(req.user.uid, conversationId || 'default', 'user', message);
        console.log('✅ User message saved to MongoDB for user:', req.user.uid);
      } catch (e) {
        console.error('Error saving user message (pre-webhook):', e);
      }
    } else {
      console.log('❌ No authenticated user found - message not saved to DB');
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

    const finalContent = messageContent || "Thank you for your message. How else can I help you?";

    // Save assistant message if authenticated
    if (req.user?.uid) {
      try {
        await saveMessage(req.user.uid, conversationId || 'default', 'assistant', finalContent);
        console.log('✅ Assistant message saved to MongoDB');
      } catch (e) {
        console.error('Error saving assistant message:', e);
      }
    }

    res.json({
      message: finalContent,
      conversationId,
    });
  } catch (error) {
    console.error("Error processing chat message:", error);
    // On failure, we already saved the user message above if authenticated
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

// Conversation routes (MongoDB)
// Structure: users/{uid}/convos -> map of { [convoId]: { id, title, createdAt, updatedAt, messages: [...] } }
app.get('/api/conversations', ensureAuth, async (req, res) => {
  try {
    const convos = await fetchConversations(req.user.uid);
    const messages = await fetchUserMessages(req.user.uid);
    res.json({ convos, messages });
  } catch (e) {
    console.error('Error loading conversations', e);
    res.status(500).json({ error: 'Failed to load conversations' });
  }
});

app.put('/api/conversations/:convoId', ensureAuth, async (req, res) => {
  try {
    const { convoId } = req.params;
    const convo = req.body;
    await upsertConversation(req.user.uid, req.user.email, convoId, convo);
    res.json({ ok: true });
  } catch (e) {
    console.error('Error saving conversation', e);
    res.status(500).json({ error: 'Failed to save conversation' });
  }
});

app.delete('/api/conversations/:convoId', ensureAuth, async (req, res) => {
  try {
    const { convoId } = req.params;
    await removeConversation(req.user.uid, convoId);
    res.json({ ok: true });
  } catch (e) {
    console.error('Error deleting conversation', e);
    res.status(500).json({ error: 'Failed to delete conversation' });
  }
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
