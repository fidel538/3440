import React, { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { initializeSocket, disconnectSocket } from './services/socket';
import { ChatWindow } from './components/ChatWindow';
import './App.css';

export const App: React.FC = () => {
  const auth = useAuth();
  const [selectedRecipient, setSelectedRecipient] = useState<string | null>(null);

  const handleLogin = async (email: string, password: string) => {
    const result = await auth.login(email, password);
    if (result.success && result.user?.id) {
      initializeSocket(result.user.id);
    }
  };

  const handleLogout = () => {
    disconnectSocket();
    auth.logout();
    setSelectedRecipient(null);
  };

  if (!auth.token) {
    return (
      <div className="app login-page">
        <LoginForm onLogin={handleLogin} isLoading={auth.isLoading} />
      </div>
    );
  }

  return (
    <div className="app">
      <div className="app-header">
        <h1>Messaging System</h1>
        <button onClick={handleLogout}>Logout</button>
      </div>

      <div className="app-container">
        <div className="sidebar">
          <h2>Conversations</h2>
        </div>

        <div className="main-content">
          {selectedRecipient ? (
            <ChatWindow
              recipientId={selectedRecipient}
              currentUserId={auth.user?.id || ''}
            />
          ) : (
            <div className="no-conversation">
              <p>Select a conversation to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface LoginFormProps {
  onLogin: (email: string, password: string) => Promise<void>;
  isLoading: boolean;
}

const LoginForm: React.FC<LoginFormProps> = ({ onLogin, isLoading }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await onLogin(email, password);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="login-form">
      <h2>Login</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
};

export default App;
