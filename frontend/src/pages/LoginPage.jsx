import { useState } from 'react';
import { login, register } from '../services/api';

export default function LoginPage({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('client');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isRegister) {
        await register(name, email, password, role);
        setIsRegister(false);
        setError('');
        alert('¡Registro exitoso! Ahora inicia sesión.');
      } else {
        const data = await login(email, password);
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        onLogin(data.user);
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="logo-big">🍽️</div>
        <h1>SGPR</h1>
        <p>Sistema de Gestión y Pedido de Restaurante</p>

        {error && <div className="error-msg">{error}</div>}

        {isRegister && (
          <>
            <div className="form-group">
              <label>Nombre completo</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Tu nombre" required />
            </div>
          </>
        )}

        <div className="form-group">
          <label>Correo electrónico</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="correo@ejemplo.com" required />
        </div>

        <div className="form-group">
          <label>Contraseña</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••" required />
        </div>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Cargando...' : isRegister ? 'Registrarse' : 'Iniciar Sesión'}
        </button>

        <div className="switch-link">
          {isRegister ? '¿Ya tienes cuenta? ' : '¿No tienes cuenta? '}
          <span onClick={() => { setIsRegister(!isRegister); setError(''); }}>
            {isRegister ? 'Iniciar Sesión' : 'Regístrate'}
          </span>
        </div>
      </form>
    </div>
  );
}
