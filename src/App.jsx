import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { login, queryChat } from './services/api';
import AdminDashboard from './components/AdminDashboard';
import './index.css';

const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }
};

const roleQueries = {
  Engineer: [
    "What protocol does service 3 use?",
    "Show me the API spec for inventory service",
    "How is the frontend styled?",
    "Tell me about the microservices communication",
    "List all endpoints for resource 5"
  ],
  Support: [
    "How do I reset my password?",
    "What is the refund processing time?",
    "How to fix error code 504?",
    "My dashboard is not loading, what do I do?",
    "Steps for solving login issues"
  ],
  Ops: [
    "What is the runbook for database backup?",
    "How to scale the web tier?",
    "Infrastructure details for US-East region",
    "Procedure for rolling restarts",
    "Show me the production cluster configuration"
  ],
  Security: [
    "What is the data retention policy?",
    "Show me the password complexity requirements",
    "List findings from the Q4 security audit",
    "Tell me about PCI compliance checks",
    "What are the remote access policies?"
  ],
  Admin: [
    "List all system collections",
    "Show me engineering and ops overview",
    "Summary of security audit findings",
    "Infrastructure status for all regions",
    "What are the troubleshooting steps for all depts?"
  ]
};

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { loginUser } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await login(username, password);
      loginUser(res.data.access_token);
    } catch (err) {
      setError('Invalid credentials. Try: engineer_user / password123');
    }
  };

  return (
    <motion.div className="login-container" {...pageTransition} key="login">
      <div className="login-card">
        <h1 className="login-title">Enterprise AI</h1>
        <p className="login-subtitle">Sign in with your role credentials</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="engineer_user"
              autoComplete="username"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>
          {error && <p className="error-text">{error}</p>}
          <button type="submit" className="login-btn">Sign In</button>
        </form>
        <div className="role-helper">
          Available: engineer_user · support_user · ops_user · security_user · admin_user<br />
          Password: password123
        </div>
      </div>
    </motion.div>
  );
};

const Chat = ({ setView }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, logoutUser } = useAuth();

  if (!user) return null;

  const handleSend = async () => {
    if (!input.trim()) return;
    const textToSend = input;
    const userMsg = { role: 'user', content: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await queryChat(textToSend);
      setMessages(prev => [...prev, { role: 'bot', content: res.data.answer, sources: res.data.sources }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', content: 'Unable to reach the server. Please try again.' }]);
    }
    setLoading(false);
  };

  const sampleQueries = roleQueries[user.role] || [];

  return (
    <motion.div
      style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}
      {...pageTransition}
      key="chat"
    >
      <nav className="navbar">
        <div className="nav-logo">Enterprise RAG</div>
        <div className="nav-user">
          {user.role === 'Admin' && (
            <button onClick={() => setView('admin')} className="btn btn-admin">Admin Panel</button>
          )}
          <span className={`role-badge role-${user.role}`}>{user.role}</span>
          <span className="nav-username">{user.sub}</span>
          <button onClick={logoutUser} className="btn btn-ghost">Sign Out</button>
        </div>
      </nav>

      <div className="chat-layout">
        <div className="sidebar">
          <div className="sidebar-title">Suggested</div>
          {sampleQueries.map((q, i) => (
            <button key={i} className="sidebar-query" onClick={() => setInput(q)}>
              {q}
            </button>
          ))}
        </div>

        <div className="chat-main">
          <div className="chat-messages">
            {messages.length === 0 && (
              <div className="welcome-state">
                <h3>Hello, {user.sub}</h3>
                <p>Ask anything about your <b>{user.role}</b> domain, or pick a suggestion.</p>
              </div>
            )}
            {messages.map((m, i) => (
              <motion.div
                key={i}
                className={`message ${m.role}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                <div className="message-content">
                  {m.content}
                  {m.sources && m.sources.length > 0 && m.role === 'bot' && (
                    <div className="message-sources">
                      <b>Sources:</b> {m.sources.join(', ')}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
            {loading && (
              <motion.div
                className="message bot"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="message-content" style={{ color: 'var(--mid-gray)' }}>Thinking…</div>
              </motion.div>
            )}
          </div>

          <div className="chat-input-bar">
            <div className="chat-input-wrapper">
              <input
                className="chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question…"
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              />
              <button className="send-btn" onClick={handleSend}>Send</button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const AdminView = ({ setView }) => {
  const { user, logoutUser } = useAuth();

  if (!user) return null;

  return (
    <motion.div
      style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}
      {...pageTransition}
      key="admin"
    >
      <nav className="navbar">
        <div className="nav-logo">Admin Panel</div>
        <div className="nav-user">
          <button onClick={() => setView('chat')} className="btn btn-primary">Back to Chat</button>
          <button onClick={logoutUser} className="btn btn-ghost">Sign Out</button>
        </div>
      </nav>
      <div style={{ background: 'var(--off-white)', flex: 1, overflowY: 'auto' }}>
        <AdminDashboard />
      </div>
    </motion.div>
  );
};

const AppContent = () => {
  const { user } = useAuth();
  const [view, setView] = useState('chat');

  const currentKey = !user ? 'login' : view === 'admin' && user.role === 'Admin' ? 'admin' : 'chat';

  return (
    <AnimatePresence mode="wait">
      {!user && <Login key="login" />}
      {user && currentKey === 'chat' && <Chat key="chat" setView={setView} />}
      {user && currentKey === 'admin' && <AdminView key="admin" setView={setView} />}
    </AnimatePresence>
  );
};

const App = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
);

export default App;
