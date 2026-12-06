import { useState } from 'react';
import { api } from '../../api'; // <-- Attention aux '..' en plus
import type { Client } from '../../api';
import { Search, Phone, Award, Utensils, AlertCircle, History } from 'lucide-react';
import './ClientProfile.css'; // <-- Le CSS sera dans le même dossier

interface FullClient extends Client {
  preference?: {
    dietary: string[];
    allergies: string | null;
    favoriteDishes: string[];
    favoriteDrinks: string[];
    preferredTime: string | null;
    typicalPartySize: number | null;
    birthday: string | null;
  } | null;
}

interface Transaction {
  id: string;
  outlet: string;
  type: string;
  points: number;
  amountSpent: string | null;
  reference: string | null;
  staffName: string | null;
  createdAt: string;
}

export default function ClientProfile() {
  const [phone, setPhone] = useState('');
  const [client, setClient] = useState<FullClient | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) return;
    setLoading(true);
    setError(null);
    setClient(null);
    setTransactions([]);

    try {
      const [clientData, txData] = await Promise.all([
        api.clients.byPhone(phone),
        fetch(`http://localhost:3000/clients/${phone}/transactions`).then(res => res.json())
      ]);
      
      setClient(clientData);
      setTransactions(txData);
    } catch (err: any) {
      setError(err.message || 'Client introuvable');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-wrapper choco-theme">
      <div className="profile-header">
        <h1>Fiche Client & Historique</h1>
        <p>Consultez le profil complet et les habitudes de vos membres.</p>
      </div>

      <form onSubmit={searchClient} className="search-bar">
        <Search size={20} className="search-icon" />
        <input
          type="text"
          placeholder="Rechercher par numéro de téléphone (ex: 0993299514)..."
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <button type="submit" disabled={loading}>Consulter</button>
      </form>

      {error && <div className="pos-alert error"><AlertCircle size={18} /> {error}</div>}

      {client && (
        <div className="profile-layout">
          <div className="profile-left">
            <div className="id-card">
              <div className="id-card-header">
                <Award size={32} className="text-gold" />
                <span className={`tier tier-${client.tier.toLowerCase()}`}>{client.tier}</span>
              </div>
              <div className="id-card-body">
                <h2>{client.fullName || 'Client anonyme'}</h2>
                <p className="mono"><Phone size={14} /> {client.phone}</p>
                
                <div className="points-box">
                  <span>Solde disponible</span>
                  <strong>{client.pointsBalance.toLocaleString()} pts</strong>
                </div>
                
                <div className="cumul-box">
                  <span>Cumul historique : {client.totalEarned.toLocaleString()} pts</span>
                </div>
              </div>
            </div>

            <div className="preferences-card">
              <h3><Utensils size={18} className="text-gold" /> Préférences & Habitudes</h3>
              
              {client.preference ? (
                <div className="pref-list">
                  <div className="pref-item">
                    <strong>Plats favoris</strong>
                    <div className="tags">
                      {client.preference.favoriteDishes.length > 0 
                        ? client.preference.favoriteDishes.map(d => <span key={d} className="tag">{d}</span>)
                        : <span className="empty">Non renseigné</span>}
                    </div>
                  </div>
                  <div className="pref-item">
                    <strong>Boissons favorites</strong>
                    <div className="tags">
                      {client.preference.favoriteDrinks.length > 0 
                        ? client.preference.favoriteDrinks.map(d => <span key={d} className="tag">{d}</span>)
                        : <span className="empty">Non renseigné</span>}
                    </div>
                  </div>
                  
                  {client.preference.allergies && (
                    <div className="pref-item alert">
                      <strong>⚠️ Allergies</strong>
                      <p>{client.preference.allergies}</p>
                    </div>
                  )}

                  <div className="pref-grid">
                    <div className="pref-item">
                      <strong>Heure habituelle</strong>
                      <p>{client.preference.preferredTime || '—'}</p>
                    </div>
                    <div className="pref-item">
                      <strong>Taille du groupe</strong>
                      <p>{client.preference.typicalPartySize ? `${client.preference.typicalPartySize} pers.` : '—'}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="empty-text">Aucune préférence enregistrée.</p>
              )}
            </div>
          </div>

          <div className="profile-right">
            <div className="history-panel">
              <h3><History size={18} className="text-gold" /> Historique des transactions</h3>
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Département</th>
                      <th>Type</th>
                      <th>Points</th>
                      <th>Détails</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => (
                      <tr key={tx.id}>
                        <td className="mono text-small">
                          {new Date(tx.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute:'2-digit' })}
                        </td>
                        <td><span className="outlet-badge">{tx.outlet}</span></td>
                        <td>
                          <span className={`tx-type ${tx.type === 'EARN' ? 'earn' : 'redeem'}`}>
                            {tx.type === 'EARN' ? 'Gain' : 'Dépense'}
                          </span>
                        </td>
                        <td className={`num ${tx.points > 0 ? 'text-success' : 'text-danger'}`}>
                          {tx.points > 0 ? '+' : ''}{tx.points} pts
                        </td>
                        <td className="text-small">
                          {tx.reference || tx.amountSpent ? `Ticket: ${tx.reference || `${tx.amountSpent}$`}` : '—'}
                          {tx.staffName && <span className="staff-name"> par {tx.staffName}</span>}
                        </td>
                      </tr>
                    ))}
                    {transactions.length === 0 && (
                      <tr>
                        <td colSpan={5} className="empty-text">Aucune transaction enregistrée.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}