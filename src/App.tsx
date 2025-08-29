import { useEffect } from 'react';
import useAppStore from './stores/useAppStore';
import LoginPage from './components/LoginPage';
import ChatLayout from './components/ChatLayout';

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

  if (!user) {
    return <LoginPage />;
  }

  return <ChatLayout />;
}

export default App;