import { useEffect } from 'react';
import useAppStore from './stores/useAppStore';
import LoginPage from './components/LoginPage';
import ChatLayout from './components/ChatLayout';
import { auth } from './lib/firebase-client-config';
import { onAuthStateChanged, getIdToken } from 'firebase/auth';
import { loadConversations } from './lib/api';

function App() {
  const user = useAppStore((state) => state.user);
  const setOnlineStatus = useAppStore((state) => state.setOnlineStatus);

  useEffect(() => {
    const handleOnlineStatus = () => setOnlineStatus(navigator.onLine);
    
    window.addEventListener('online', handleOnlineStatus);
    window.addEventListener('offline', handleOnlineStatus);
    
    return () => {
      window.removeEventListener('online', handleOnlineStatus);
      window.removeEventListener('offline', handleOnlineStatus);
    };
  }, [setOnlineStatus]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const token = await getIdToken(user);
        (window as any).__AUTH_TOKEN__ = token;
        try {
          const data = await loadConversations();
          const conversations = Object.values((data?.convos) || {});
          useAppStore.getState().setConversations(conversations as any);
          // Optionally: you can use data.nested.conversation to hydrate a default active chat
        } catch (e) {
          // ignore load errors
        }
      } else {
        (window as any).__AUTH_TOKEN__ = undefined;
      }
    });
    return () => unsub();
  }, []);

  if (!user) {
    return <LoginPage />;
  }

  return <ChatLayout />;
}

export default App;