import { useState, useRef, useEffect } from 'react';
import useAppStore from '../stores/useAppStore';
import MessageList from './MessageList';
import MessageInput from './MessageInput';

const ChatPanel = () => {
  const {
    activeConversationId,
    conversations,
    createConversation,
    setSidebarOpen,
    sidebarOpen,
    isOnline,
  } = useAppStore();

  const activeConversation = conversations.find(c => c.id === activeConversationId);

  const handleStartNewChat = () => {
    createConversation();
  };

  // Welcome screen when no active conversation
  if (!activeConversation) {
    return (
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-surface">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg md:hidden"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h1 className="text-lg font-semibold text-text">Atlas CNB Support</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm text-text-muted">{isOnline ? 'Online' : 'Offline'}</span>
          </div>
        </div>

        {/* Welcome content */}
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="max-w-md text-center">
            <div className="w-16 h-16 mx-auto mb-6">
              <img 
                src="/atlas-cnb-logo.png" 
                alt="Atlas CNB Logo" 
                className="w-full h-full object-contain"
              />
            </div>
            <h2 className="text-2xl font-bold text-text mb-4">Welcome to Atlas CNB Support</h2>
            <p className="text-text-muted mb-8 leading-relaxed">
              Welcome to Atlas CNB Support. How can we help you today?
            </p>
            <button
              onClick={handleStartNewChat}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Start New Chat
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-surface">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg md:hidden"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="text-lg font-semibold text-text truncate">{activeConversation.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm text-text-muted">{isOnline ? 'Online' : 'Offline'}</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-hidden">
        <MessageList conversation={activeConversation} />
      </div>

      {/* Input */}
      <div className="border-t border-border bg-surface">
        <MessageInput conversationId={activeConversation.id} />
      </div>
    </div>
  );
};

export default ChatPanel;