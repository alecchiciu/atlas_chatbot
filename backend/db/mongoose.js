import mongoose, { Schema } from 'mongoose';

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'atlas_ragbot_app';

let isConnected = false;

export async function connectMongoose() {
  if (isConnected) return;
  if (!uri) throw new Error('MONGODB_URI not configured');
  await mongoose.connect(uri, { dbName });
  isConnected = true;
}

const MessageSchema = new Schema(
  {
    id: { type: String, required: true },
    role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
    content: { type: String, required: true },
    createdAt: { type: String, required: true },
    attachments: { type: Array },
    audio: { type: Object },
    meta: { type: Object },
  },
  { _id: false }
);

const ConversationSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
    messages: { type: [MessageSchema], default: [] },
    settings: { type: Object },
    archived: { type: Boolean, default: false },
  },
  { _id: false }
);

const UserSchema = new Schema(
  {
    uid: { type: String, required: true, unique: true },
    email: { type: String },
    convos: { type: Map, of: ConversationSchema, default: {} },
  },
  { timestamps: true }
);

export const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);

// Schema for your "messages" collection structure
const ChatMessageSchema = new Schema(
  {
    role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    userId: { type: String, required: true },
    conversationId: { type: String, required: true },
  },
  { timestamps: true }
);

export const MessageModel = mongoose.models.Message || mongoose.model('Message', ChatMessageSchema);

// Upsert a whole conversation under users/{uid}/convos.{convoId}
export async function upsertConversation(uid, email, convoId, conversation) {
  await connectMongoose();
  await UserModel.updateOne(
    { uid },
    {
      $set: {
        email: email || undefined,
        [`convos.${convoId}`]: conversation,
      },
    },
    { upsert: true }
  );
}

// Append a message to a nested conversation, creating chain if absent
export async function appendMessage(uid, email, convoId, message, defaultsIfNew) {
  await connectMongoose();
  const update = {
    $setOnInsert: { uid, email, [`convos.${convoId}`]: defaultsIfNew },
    $push: { [`convos.${convoId}.messages`]: message },
    $set: { [`convos.${convoId}.updatedAt`]: new Date().toISOString() },
  };
  await UserModel.updateOne({ uid }, update, { upsert: true });
}

// Remove a specific conversation key
export async function removeConversation(uid, convoId) {
  await connectMongoose();
  await UserModel.updateOne({ uid }, { $unset: { [`convos.${convoId}`]: "" } });
}

// Fetch all conversations as a plain object map
export async function fetchConversations(uid) {
  await connectMongoose();
  const doc = await UserModel.findOne({ uid }).lean();
  return doc?.convos || {};
}

// New helpers for messages collection
export async function saveMessage(userId, conversationId, role, content) {
  await connectMongoose();
  const message = new MessageModel({
    userId,
    conversationId,
    role,
    content,
    timestamp: new Date()
  });
  return await message.save();
}

export async function fetchUserMessages(userId) {
  await connectMongoose();
  return await MessageModel.find({ userId }).sort({ timestamp: 1 }).lean();
}

export async function fetchConversationMessages(userId, conversationId) {
  await connectMongoose();
  return await MessageModel.find({ userId, conversationId }).sort({ timestamp: 1 }).lean();
}

