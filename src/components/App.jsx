import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../authStore';
import { register } from '../duckAuth';

function Logo() { return <header><span aria-hidden="true">🦆</span><h1>CryptoDucks</h1></header>; }
function AuthForm({ isRegister = false }) {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const login = useAuthStore(state => state.login);
  const navigate = useNavigate();
  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (isRegister && form.password !== form.confirmPassword) { setError('Пароли не совпадают.'); return; }
    setBusy(true);
    try {
      if (isRegister) { await register(form.username, form.password, form.email); navigate('/login', { replace: true }); }
      else { await login(form.username, form.password); navigate('/ducks', { replace: true }); }
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  function field(name, label, type = 'text') { return <label>{label}<input required name={name} type={type} value={form[name]} onChange={e => setForm(prev => ({...prev, [name]: e.target.value}))} /></label>; }
  return <main><Logo /><h2>{isRegister ? 'Регистрация' : 'Вход'}</h2><form onSubmit={handleSubmit}>{field('username', 'Логин')}{isRegister && field('email', 'Email', 'email')}{field('password', 'Пароль', 'password')}{isRegister && field('confirmPassword', 'Повторите пароль', 'password')}<button disabled={busy}>{isRegister ? 'Создать аккаунт' : 'Войти'}</button></form><p role="alert">{error}</p><Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Войти' : 'Зарегистрироваться'}</Link></main>;
}
function NavBar() {
  const logout = useAuthStore(state => state.logout);
  const navigate = useNavigate();
  return <nav><Link to="/ducks">Утки</Link><Link to="/my-profile">Мой профиль</Link><button onClick={() => { logout(); navigate('/login', { replace: true }); }}>Выйти</button></nav>;
}
function Ducks() { return <main><Logo /><NavBar /><h2>Криптоутки</h2><ul className="ducks"><li>🦆 Mallard</li><li>🐥 Golden duck</li><li>🦢 Snow duck</li></ul></main>; }
function MyProfile() {
  const user = useAuthStore(state => state.userData);
  return <main><Logo/><NavBar/><h2>Мой профиль</h2><p>Логин: {user?.username}</p><p>Email: {user?.email}</p></main>;
}
function ProtectedRoute({ children }) { const loggedIn = useAuthStore(state => state.loggedIn); return loggedIn ? children : <Navigate to="/login" replace />; }
export default function App() {
  const { loggedIn, checking, checkAuth } = useAuthStore();
  useEffect(() => { checkAuth(); }, [checkAuth]);
  if (checking) return <p role="status">Проверка сессии…</p>;
  return <Routes><Route path="/login" element={loggedIn ? <Navigate to="/ducks" replace /> : <AuthForm key="login" />} /><Route path="/register" element={loggedIn ? <Navigate to="/ducks" replace /> : <AuthForm key="register" isRegister />} /><Route path="/ducks" element={<ProtectedRoute><Ducks /></ProtectedRoute>} /><Route path="/my-profile" element={<ProtectedRoute><MyProfile /></ProtectedRoute>} /><Route path="*" element={<Navigate to={loggedIn ? '/ducks' : '/login'} replace />} /></Routes>;
}
