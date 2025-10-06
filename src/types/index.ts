export type ChatMessageRole = "user" | "assistant" | "system";

export type Attachment = {
  id: string;
  name: string;
  type: string;
  size: number;
  url?: string;
  dataUrl?: string;
};

export type AudioAttachment = {
  id: string;
  mime: string;
  durationMs: number;
  blobUrl: string;
};

export type ChatMessage = {
  id: string;
  role: ChatMessageRole;
  content: string;
  createdAt: string;
  attachments?: Attachment[];
  audio?: AudioAttachment;
  meta?: Record<string, any>;
};

export type Conversation = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
  settings?: { temperature?: number; language?: string };
  archived?: boolean;
};

export type UserProfile = {
  name: string;
  email: string;
  team: "Atlas CNB";
  uid?: string;
  emailVerified?: boolean;
};

export type AppStore = {
  user: UserProfile | null;
  conversations: Conversation[];
  activeConversationId: string | null;
  sidebarOpen: boolean;
  isOnline: boolean;
  
  // Actions
  setUser: (user: UserProfile | null) => void;
  setConversations: (conversations: Conversation[]) => void;
  createConversation: () => string;
  setActiveConversation: (id: string | null) => void;
  addMessage: (conversationId: string, message: Omit<ChatMessage, 'id' | 'createdAt'>) => void;
  updateMessage: (conversationId: string, messageId: string, content: string) => void;
  deleteConversation: (id: string) => void;
  updateConversationTitle: (id: string, title: string) => void;
  setSidebarOpen: (open: boolean) => void;
  setOnlineStatus: (online: boolean) => void;
};