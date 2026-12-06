import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api';
import { Lock, Mail, ArrowRight, ArrowLeft } from 'lucide-react';
import './Login.css';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState(''); //admin@residence.com
  const [password, setPassword] = useState(''); //admin123
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // État pour gérer le mode "Mot de passe oublié"
  const [isForgotMode, setIsForgotMode] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Identifiants invalides');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResetMessage(null);
    try {
      const res = await api.auth.forgotPassword({ email });
      setResetMessage(res.message);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-header">
          <img src="/logo.png" alt="Logo" className="login-logo" />
          <h1>Residence Hotel Bukavu</h1>
          <p>Espace professionnel sécurisé</p>
        </div>

        {!isForgotMode ? (
          /* --- FORMULAIRE DE CONNEXION --- */
          <form onSubmit={handleLogin} className="login-form">
            <div className="input-group">
              <Mail size={18} className="input-icon" />
              <input 
                type="email" 
                placeholder="Adresse email" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                required
              />
            </div>
            <div className="input-group">
              <Lock size={18} className="input-icon" />
              <input 
                type="password" 
                placeholder="Mot de passe" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                required
              />
            </div>
            
            {error && <div className="login-error">{error}</div>}
            
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? 'Connexion...' : <><span>Se connecter</span> <ArrowRight size={18} /></>}
            </button>

            <button type="button" className="forgot-link" onClick={() => { setIsForgotMode(true); setError(null); }}>
              Mot de passe oublié ?
            </button>
          </form>
        ) : (
          /* --- FORMULAIRE MOT DE PASSE OUBLIÉ --- */
          <form onSubmit={handleForgot} className="login-form">
            <p className="forgot-desc">Entrez votre email pour recevoir un lien de réinitialisation.</p>
            <div className="input-group">
              <Mail size={18} className="input-icon" />
              <input 
                type="email" 
                placeholder="Adresse email" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                required
              />
            </div>

            {error && <div className="login-error">{error}</div>}
            {resetMessage && <div className="login-success">{resetMessage}</div>}
            
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? 'Envoi...' : 'Envoyer le lien'}
            </button>

            <button type="button" className="back-link" onClick={() => { setIsForgotMode(false); setResetMessage(null); setError(null); }}>
              <ArrowLeft size={16} /> Retour à la connexion
            </button>
          </form>
        )}
      </div>
    </div>
  );
}