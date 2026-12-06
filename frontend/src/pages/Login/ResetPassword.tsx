import { useState,  } from 'react'; // useEffect
//import { useNavigate, useSearchParams } from 'react-router-dom'; // Si tu n'as pas react-router, on utilisera window.location
//import { api } from '../../api';
import { Lock, ArrowRight, CheckCircle2 } from 'lucide-react';
import './Login.css'; // On réutilise le même style

export default function ResetPassword() {
  // On récupère le token dans l'URL (ex: ?token=xyz123)
  const queryParams = new URLSearchParams(window.location.search);
  const token = queryParams.get('token');

  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError('Lien invalide ou expiré.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // On appelle la route backend qu'on a créée
      await fetch('http://localhost:3000/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      }).then(async (res) => {
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.message || 'Erreur lors de la réinitialisation');
        }
        setSuccess(true);
      });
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
          <h1>Nouveau mot de passe</h1>
          <p>Choisissez un mot de passe sécurisé.</p>
        </div>

        {!success ? (
          <form onSubmit={handleReset} className="login-form">
            <div className="input-group">
              <Lock size={18} className="input-icon" />
              <input 
                type="password" 
                placeholder="Nouveau mot de passe" 
                value={newPassword} 
                onChange={e => setNewPassword(e.target.value)} 
                required
                minLength={6}
              />
            </div>
            
            {error && <div className="login-error">{error}</div>}
            
            <button type="submit" className="login-btn" disabled={loading || !token}>
              {loading ? 'Mise à jour...' : <><span>Valider</span> <ArrowRight size={18} /></>}
            </button>
            {!token && <p className="login-error">Aucun token trouvé dans l'URL.</p>}
          </form>
        ) : (
          <div className="login-form">
            <div className="login-success" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', padding: '20px' }}>
              <CheckCircle2 size={40} />
              <span>Mot de passe modifié avec succès !</span>
            </div>
            <a href="/" className="login-btn" style={{ textDecoration: 'none', marginTop: '20px' }}>
              Retour à la connexion
            </a>
          </div>
        )}
      </div>
    </div>
  );
}