import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppStore, Conversation, ChatMessage, UserProfile } from '../types';

const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      user: null,
      conversations: [],
      activeConversationId: null,
      sidebarOpen: true,
      isOnline: navigator.onLine,

      setUser: (user: UserProfile | null) => set({ user }),

      createConversation: () => {
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const newConversation: Conversation = {
          id,
          title: 'New conversation',
          createdAt: now,
          updatedAt: now,
          messages: [],
        };
        
        set((state) => ({
          conversations: [newConversation, ...state.conversations],
          activeConversationId: id,
        }));
        
        return id;
      },

      setActiveConversation: (id: string | null) => set({ activeConversationId: id }),

      addMessage: (conversationId: string, message: Omit<ChatMessage, 'id' | 'createdAt'>) => {
        const newMessage: ChatMessage = {
          ...message,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === conversationId
              ? {
                  ...conv,
                  messages: [...conv.messages, newMessage],
                  updatedAt: new Date().toISOString(),
                  title: conv.messages.length === 0 && message.role === 'user' 
                    ? message.content.slice(0, 50) + (message.content.length > 50 ? '...' : '')
                    : conv.title,
                }
              : conv
          ),
        }));
      },

      updateMessage: (conversationId: string, messageId: string, content: string) => {
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === conversationId
              ? {
                  ...conv,
                  messages: conv.messages.map((msg) =>
                    msg.id === messageId ? { ...msg, content } : msg
                  ),
                  updatedAt: new Date().toISOString(),
                }
              : conv
          ),
        }));
      },

      deleteConversation: (id: string) => {
        set((state) => ({
          conversations: state.conversations.filter((conv) => conv.id !== id),
          activeConversationId: state.activeConversationId === id ? null : state.activeConversationId,
        }));
      },

      updateConversationTitle: (id: string, title: string) => {
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === id
              ? { ...conv, title, updatedAt: new Date().toISOString() }
              : conv
          ),
        }));
      },

      setSidebarOpen: (open: boolean) => set({ sidebarOpen: open }),

      setOnlineStatus: (online: boolean) => set({ isOnline: online }),
    }),
    {
      name: 'atlas-cnb-chat-store',
      partialize: (state) => ({
        user: state.user,
        conversations: state.conversations,
        activeConversationId: state.activeConversationId,
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
);

export default useAppStore;