import { useState, useEffect } from 'react';
import { api } from '../../api';
import type { Client, Reward } from '../../api';
import { Wifi, Gift, ArrowRight, CheckCircle2, Phone, Sparkles } from 'lucide-react';
import './Portal.css';

export default function Portal() {
  const [phone, setPhone] = useState('');
  const [client, setClient] = useState<Client | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Charger les récompenses disponibles en arrière-plan
  useEffect(() => {
    api.rewards.list(true).then(setRewards).catch(console.error);
  }, []);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) return;
    setLoading(true);
    setError(null);

    try {
      // On cherche le client. S'il n'existe pas, on le crée automatiquement.
      const clientData = await api.clients.byPhone(phone).catch(async () => {
        // Si le client n'est pas trouvé (404), on le crée
        return fetch('http://localhost:3000/clients', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone })
        }).then(res => res.json());
      });

      setClient(clientData);
      setIsConnected(true);
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="portal-wrapper">
      {/* --- VUE DE CONNEXION --- */}
      {!isConnected ? (
        <div className="portal-card">
          <div className="portal-logo-container">
            {/* On utilise le logo de l'hôtel qu'on a mis dans public/ */}
            <img src="/logo.png" alt="Logo" className="portal-logo" />
          </div>
          
          <div className="portal-header">
            <h1>Bienvenue à Residence Hotel Bukavu</h1>
            <p>Connectez-vous au WiFi et découvrez vos avantages fidélité.</p>
          </div>

          <form onSubmit={handleConnect} className="portal-form">
            <div className="input-group">
              <Phone size={20} className="input-icon" />
              <input
                type="tel"
                placeholder="Entrez votre numéro de téléphone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <button type="submit" className="portal-btn" disabled={loading || !phone}>
              {loading ? 'Connexion...' : (
                <>Se connecter au WiFi <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          {error && <div className="portal-error">{error}</div>}
          
          <div className="portal-footer">
            <Wifi size={16} /> Réseau sécurisé - Residence Bukavu
          </div>
        </div>
      ) : (
        /* --- VUE UNE FOIS CONNECTÉ --- */
        <div className="portal-card logged-in">
          <div className="success-banner">
            <CheckCircle2 size={24} /> Vous êtes connecté au WiFi !
          </div>

          <div className="client-greeting">
            <h2>Bonjour, {client?.fullName || 'Cher client'} !</h2>
            <p>Content de vous revoir.</p>
          </div>

          <div className="points-display">
            <span>Votre solde de points</span>
            <strong>{client?.pointsBalance.toLocaleString()} pts</strong>
          </div>

          <div className="offers-section">
            <h3><Sparkles size={18} className="text-gold" /> Vos récompenses disponibles</h3>
            <div className="offers-list">
              {rewards.slice(0, 3).map((reward) => (
                <div key={reward.id} className="offer-item">
                  <div className="offer-icon"><Gift size={20} /></div>
                  <div className="offer-details">
                    <strong>{reward.name}</strong>
                    <span>{reward.pointsCost} points</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button onClick={() => { setIsConnected(false); setClient(null); setPhone(''); }} className="portal-btn secondary">
            Se déconnecter
          </button>
        </div>
      )}
    </div>
  );
}