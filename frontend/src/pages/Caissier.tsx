import { useState, useEffect } from 'react';
import { api } from '../api';
import type { Client, Reward } from '../api';
import { Search, UserCircle, CreditCard, Gift, CheckCircle2, AlertCircle } from 'lucide-react';
import './Caissier.css';

export default function Caissier() {
  const [phone, setPhone] = useState('');
  const [client, setClient] = useState<Client | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Formulaire d'achat
  const [amount, setAmount] = useState('');
  const [outlet, setOutlet] = useState('RESTAURANT');

  // Formulaire de rédemption
  const [selectedReward, setSelectedReward] = useState('');

  // Charger les récompenses au démarrage
  useEffect(() => {
    api.rewards.list(true).then(setRewards).catch(console.error);
  }, []);

  const searchClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    setClient(null);

    try {
      const data = await api.clients.byPhone(phone);
      setClient(data);
    } catch (err: any) {
      setError(err.message || 'Client introuvable');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!client || !amount) return;
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await api.transactions.record({
        phone: client.phone,
        outlet,
        amountSpent: Number(amount),
        staffName: 'Christian (IT)', // À remplacer plus tard par le nom du caissier connecté
      });
      setClient(res.client);
      setSuccess(`Achat validé ! +${res.pointsEarned} points ${res.tierChanged ? '(Nouveau Tier !)' : ''}`);
      setAmount('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!client || !selectedReward) return;
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await api.transactions.redeem({
        phone: client.phone,
        rewardId: selectedReward,
        staffName: 'Christian (IT)',
      });
      setClient(res.client);
      setSuccess(`Récompense validée ! -${res.pointsSpent} points`);
      setSelectedReward('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="caissier-wrapper choco-theme">
      <div className="caissier-header">
        <h1>Geste de Fidélité & Enregistrement POS</h1>
        <p>Sélectionnez un client pour gérer ses points.</p>
      </div>

      {/* Barre de recherche */}
      <form onSubmit={searchClient} className="search-bar">
        <Search size={20} className="search-icon" />
        <input
          type="text"
          placeholder="Rechercher un client (N° de téléphone)..."
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <button type="submit" disabled={loading}>Rechercher</button>
      </form>

      {/* Messages */}
      {error && <div className="pos-alert error"><AlertCircle size={18} /> {error}</div>}
      {success && <div className="pos-alert success"><CheckCircle2 size={18} /> {success}</div>}

      <div className="caissier-layout">
        {/* --- COLONNE GAUCHE : FICHE CLIENT --- */}
        <div className="col-left">
          {client ? (
            <div className="client-card">
              <div className="client-card-header">
                <UserCircle size={40} className="text-gold" />
                <div>
                  <h2>{client.fullName || 'Client anonyme'}</h2>
                  <p className="mono">{client.phone}</p>
                </div>
              </div>
              <div className="client-card-body">
                <div className="tier-badge-large">
                  Statut : <span className={`tier tier-${client.tier.toLowerCase()}`}>{client.tier}</span>
                </div>
                <div className="solde-display">
                  <span>Solde actuel :</span>
                  <strong>{client.pointsBalance.toLocaleString()} pts</strong>
                </div>
                <div className="solde-display small">
                  <span>Cumul historique :</span>
                  <span>{client.totalEarned.toLocaleString()} pts</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="empty-client-card">
              <UserCircle size={48} />
              <p>Aucun client sélectionné</p>
            </div>
          )}
        </div>

        {/* --- COLONNE DROITE : FORMULAIRES --- */}
        <div className="col-right">
          {client ? (
            <>
              {/* Formulaire d'achat */}
              <div className="pos-panel">
                <h3><CreditCard size={18} /> Ajouter des points (Achat)</h3>
                <form onSubmit={handlePurchase} className="pos-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Point de vente</label>
                      <select value={outlet} onChange={(e) => setOutlet(e.target.value)}>
                        <option value="RESTAURANT">Restaurant</option>
                        <option value="BAR">Bar</option>
                        <option value="ROOM">Chambre</option>
                        <option value="HALL">Salle de réunion</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Montant (USD)</label>
                      <input
                        type="number"
                        min="1"
                        step="0.01"
                        placeholder="Ex: 50"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn-gold" disabled={loading || !amount}>
                    Valider l'achat (+{amount ? Math.floor(Number(amount)) : 0} pts)
                  </button>
                </form>
              </div>

              {/* Formulaire de rédemption */}
              <div className="pos-panel">
                <h3><Gift size={18} /> Utiliser des points (Récompense)</h3>
                <form onSubmit={handleRedeem} className="pos-form">
                  <div className="form-group">
                    <label>Choisir une récompense</label>
                    <select
                      value={selectedReward}
                      onChange={(e) => setSelectedReward(e.target.value)}
                    >
                      <option value="">-- Sélectionner --</option>
                      {rewards.map((r) => (
                        <option key={r.id} value={r.id} disabled={client.pointsBalance < r.pointsCost}>
                          {r.name} ({r.pointsCost} pts) - {r.stock !== null ? `${r.stock} en stock` : 'Illimité'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className="btn-gold" disabled={loading || !selectedReward}>
                    Échanger la récompense
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="empty-panel">Recherchez un client pour commencer.</div>
          )}
        </div>
      </div>
    </div>
  );
}