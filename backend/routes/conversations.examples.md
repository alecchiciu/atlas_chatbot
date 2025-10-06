GET /api/conversations (auth required)
Response: {
  "convo123": { "id":"convo123", "title":"...", "createdAt":"...", "updatedAt":"...", "messages": [...] }
}

PUT /api/conversations/:convoId (auth required)
Body: full conversation object

DELETE /api/conversations/:convoId (auth required)

