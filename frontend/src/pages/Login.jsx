import { useState } from 'react';
import { ArrowRight, KeyRound, Leaf, LoaderCircle, ShieldCheck, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api.js';

function Login({ onLogin }) {
  const [activeTab, setActiveTab] = useState('login');
  const [role, setRole] = useState('student');
  const [form, setForm] = useState({ name: '', email: '', password: '', roomNumber: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const isRegister = activeTab === 'register';

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    if (event.target.name === 'email') {
      setError('');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    setIsSubmitting(true);
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister
        ? { name: form.name, email: form.email, password: form.password, roomNumber: form.roomNumber, role }
        : { email: form.email, password: form.password };
      const { data } = await api.post(endpoint, payload);

      if (data.user.role !== role) {
        setError(`This account is registered as a ${data.user.role}. Choose that role and log in again.`);
        return;
      }

      onLogin(data);
      navigate(data.user.role === 'manager' ? '/manager' : '/student');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not connect to MessSave. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function changeTab(tab) {
    setActiveTab(tab);
    setError('');
  }

  return (
    <main className="auth-page">
      <div className="auth-decoration auth-decoration-one" />
      <div className="auth-decoration auth-decoration-two" />
      <section className="auth-layout page-shell">
        <div className="auth-intro">
          <span className="auth-kicker"><Leaf size={15} /> MESS SAVE, MESS BETTER</span>
          <h1>Your meal choices<br />make a difference.</h1>
          <p>Sign in to plan your meals, save food, and collect rewards with your hostel community.</p>
          <div className="auth-benefit"><span><ShieldCheck size={19} /></span><div><strong>Made for hostel life</strong><small>One simple place to manage your mess meals.</small></div></div>
          <div className="auth-benefit"><span><KeyRound size={19} /></span><div><strong>Good choices, rewarded</strong><small>Earn 10 points when you skip a meal.</small></div></div>
        </div>

        <div className="auth-card">
          <div className="auth-brand-mark"><Leaf size={20} /></div>
          <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
          <p className="auth-subtitle">{isRegister ? 'Join your hostel’s smarter dining community.' : 'Log in to check your meals and rewards.'}</p>

          <div className="auth-tabs" role="tablist" aria-label="Account action">
            <button className={isRegister ? '' : 'active'} onClick={() => changeTab('login')} role="tab" aria-selected={!isRegister} type="button">Log in</button>
            <button className={isRegister ? 'active' : ''} onClick={() => changeTab('register')} role="tab" aria-selected={isRegister} type="button">Create account</button>
          </div>

          <form onSubmit={handleSubmit}>
            <span className="form-label">I&apos;m signing in as</span>
            <div className="role-picker">
              <button
                type="button"
                className={`role-option ${role === 'student' ? 'selected' : ''}`}
                onClick={() => setRole('student')}
                aria-pressed={role === 'student'}
              >
                <UserRound size={18} /> Student
              </button>
              <button
                type="button"
                className={`role-option ${role === 'manager' ? 'selected' : ''}`}
                onClick={() => setRole('manager')}
                aria-pressed={role === 'manager'}
              >
                <ShieldCheck size={18} /> Mess Manager
              </button>
            </div>

            {isRegister && (
              <label className="form-field">
                <span>Full name</span>
                <input autoComplete="name" name="name" onChange={updateField} placeholder="e.g. Aanya Sharma" required value={form.name} />
              </label>
            )}

            <label className="form-field">
              <span>Email address</span>
              <input autoComplete="email" name="email" onChange={updateField} placeholder="you@hostel.edu" required type="email" value={form.email} />
            </label>

            {isRegister && (
              <label className="form-field">
                <span>Room number</span>
                <input autoComplete="off" name="roomNumber" onChange={updateField} placeholder="e.g. A-204" required value={form.roomNumber} />
              </label>
            )}

            <label className="form-field">
              <span>Password</span>
              <input autoComplete={isRegister ? 'new-password' : 'current-password'} minLength={isRegister ? 6 : undefined} name="password" onChange={updateField} placeholder={isRegister ? 'At least 6 characters' : 'Enter your password'} required type="password" value={form.password} />
            </label>

            {error && <p className="form-error" role="alert">{error}</p>}

            <button className="button button-primary auth-submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? <LoaderCircle className="spin" size={18} /> : null}
              {isSubmitting ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
              {!isSubmitting && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-privacy"><ShieldCheck size={14} /> Your account details stay private and secure.</p>
        </div>
      </section>
      <p className="auth-back-link"><Link to="/">← Back to MessSave home</Link></p>
    </main>
  );
}

export default Login;