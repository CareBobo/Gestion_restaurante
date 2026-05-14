import { useState, useEffect } from 'react';
import './index.css';
import LoginPage from './pages/LoginPage';
import ClientMenu from './pages/ClientMenu';
import WaiterDashboard from './pages/WaiterDashboard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (!user) return <LoginPage onLogin={handleLogin} />;

  const roleLabels = { client: 'Cliente', waiter: 'Mesero', admin: 'Administrador' };

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">🍽️</div>
          <h2>SGPR</h2>
        </div>

        <nav>
          {user.role === 'client' && (
            <>
              <a className="active" href="#">🍽️ Menú</a>
              <a href="#">📅 Reservas</a>
            </>
          )}
          {user.role === 'waiter' && (
            <>
              <a className="active" href="#">🪑 Mesas</a>
              <a href="#">📋 Pedidos</a>
              <a href="#">📅 Reservas</a>
            </>
          )}
          {user.role === 'admin' && (
            <>
              <a className="active" href="#">📊 Dashboard</a>
              <a href="#">📋 Pedidos</a>
              <a href="#">🍽️ Menú</a>
              <a href="#">🪑 Mesas</a>
              <a href="#">📈 Reportes</a>
            </>
          )}
        </nav>

        <div className="user-info">
          <div className="avatar">{user.name?.charAt(0).toUpperCase()}</div>
          <div className="user-details">
            <div className="name">{user.name}</div>
            <div className="role">{roleLabels[user.role]}</div>
          </div>
          <button onClick={handleLogout} title="Cerrar sesión" style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.2rem', padding: '8px' }}>🚪</button>
        </div>
      </aside>

      {/* Contenido principal */}
      <main className="main-content">
        {user.role === 'client' && <ClientMenu />}
        {user.role === 'waiter' && <WaiterDashboard />}
        {user.role === 'admin' && <AdminDashboard />}
      </main>
    </div>
  );
}

export default App;
