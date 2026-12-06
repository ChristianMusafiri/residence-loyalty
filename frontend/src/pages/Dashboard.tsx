import { useEffect, useState } from 'react';
import { api } from '../api';
import type { ChefView, TransactionSummary, Client } from '../api';
import {
  Users,
  TrendingUp,
  Receipt,
  AlertTriangle,
  Utensils,
  Wine,
  Award,
  Building2,
  Sparkles,
} from 'lucide-react';
import './Dashboard.css';

export default function Dashboard() {
  const [chef, setChef] = useState<ChefView | null>(null);
  const [summary, setSummary] = useState<TransactionSummary | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.chefView(), api.summary(), api.clients.list()])
      .then(([c, s, cl]) => {
        setChef(c);
        setSummary(s);
        setClients(cl);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="choco-state">
        <div className="choco-spinner" />
        <span>Chargement du salon fidélité…</span>
      </div>
    );
  }

  if (error) {
    return <div className="choco-error">Erreur de chargement : {error}</div>;
  }

  if (!chef || !summary) return null;

  const maxOutletPoints = Math.max(
    ...summary.byOutlet.map((o) => o._sum.points || 0),
    1
  );

  return (
    <div className="dashboard choco-theme">
      <header className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">PROGRAMME PRIVILÈGE</span>
          <h1>Tableau de Bord Fidélité</h1>
        </div>
        <div className="dashboard-badge">
          <Sparkles size={16} />
          <span>Vue Direction & Cuisine</span>
        </div>
      </header>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Clients inscrits</span>
            <div className="kpi-icon">
              <Users size={18} />
            </div>
          </div>
          <div className="kpi-value">{clients.length.toLocaleString()}</div>
          <div className="kpi-sub">Membres actifs enregistrés</div>
        </div>

        <div className="kpi-card highlight">
          <div className="kpi-top">
            <span className="kpi-label">Points gagnés</span>
            <div className="kpi-icon gold">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="kpi-value gold-text">
            {summary.totalPointsEarned.toLocaleString()} <small>pts</small>
          </div>
          <div className="kpi-sub">Cumul distribué</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Transactions</span>
            <div className="kpi-icon">
              <Receipt size={18} />
            </div>
          </div>
          <div className="kpi-value">
            {summary.totalTransactions.toLocaleString()}
          </div>
          <div className="kpi-sub">Opérations validées</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Fiches préférences</span>
            <div className="kpi-icon">
              <Utensils size={18} />
            </div>
          </div>
          <div className="kpi-value">
            {chef.totalClientsWithPreferences.toLocaleString()}
          </div>
          <div className="kpi-sub">Profils personnalisés</div>
        </div>
      </div>

      <div className={`panel danger ${chef.allergiesToWatch.length === 0 ? 'safe' : ''}`}>
        <div className="panel-header">
          <h2>
            <AlertTriangle
              size={18}
              color={chef.allergiesToWatch.length > 0 ? '#b91c1c' : '#b88b3b'}
            />
            Allergies & Régimes à surveiller
          </h2>
          <span className="pill-count">
            {chef.allergiesToWatch.length} alerte(s)
          </span>
        </div>

        {chef.allergiesToWatch.length === 0 ? (
          <p className="empty">Aucune allergie critique enregistrée actuellement.</p>
        ) : (
          <div className="allergy-grid">
            {chef.allergiesToWatch.map((a, i) => (
              <div key={i} className="allergy-chip">
                <strong>{a.name}</strong>
                <span>{a.allergies}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="two-columns">
        <div className="panel">
          <div className="panel-header">
            <h2>
              <Utensils size={18} className="icon-gold" /> Plats préférés
            </h2>
          </div>
          {chef.topDishes.length === 0 && <p className="empty">Aucune donnée</p>}
          <ul className="rank-list">
            {chef.topDishes.map((d, idx) => (
              <li key={d.name}>
                <div className="rank-left">
                  <span className="rank-index">{idx + 1}</span>
                  <span className="rank-name">{d.name}</span>
                </div>
                <span className="rank-count">{d.count} clients</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2>
              <Wine size={18} className="icon-gold" /> Boissons préférées
            </h2>
          </div>
          {chef.topDrinks.length === 0 && <p className="empty">Aucune donnée</p>}
          <ul className="rank-list">
            {chef.topDrinks.map((d, idx) => (
              <li key={d.name}>
                <div className="rank-left">
                  <span className="rank-index">{idx + 1}</span>
                  <span className="rank-name">{d.name}</span>
                </div>
                <span className="rank-count">{d.count} clients</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bottom-grid">
        <div className="panel">
          <div className="panel-header">
            <h2>
              <Award size={18} className="icon-gold" /> Meilleurs clients
            </h2>
            <span className="panel-hint">Top 10 cumul historique</span>
          </div>

          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Téléphone</th>
                  <th>Niveau</th>
                  <th className="num">Solde</th>
                  <th className="num">Cumul</th>
                </tr>
              </thead>
              <tbody>
                {clients
                  .slice()
                  .sort((a, b) => b.totalEarned - a.totalEarned)
                  .slice(0, 10)
                  .map((c) => (
                    <tr key={c.id}>
                      <td className="client-name">{c.fullName || 'Client anonyme'}</td>
                      <td className="mono">{c.phone}</td>
                      <td>
                        <span className={`tier tier-${c.tier.toLowerCase()}`}>
                          {c.tier}
                        </span>
                      </td>
                      <td className="num bold-gold">
                        {c.pointsBalance.toLocaleString()} pts
                      </td>
                      <td className="num">{c.totalEarned.toLocaleString()} pts</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2>
              <Building2 size={18} className="icon-gold" /> Points par département
            </h2>
          </div>

          <div className="outlet-bars">
            {summary.byOutlet.map((o) => {
              const pts = o._sum.points || 0;
              const pct = Math.round((pts / maxOutletPoints) * 100);
              return (
                <div key={o.outlet} className="outlet-item">
                  <div className="outlet-meta">
                    <span className="outlet-name">{o.outlet}</span>
                    <span className="outlet-stats">
                      <strong>{pts.toLocaleString()} pts</strong> ({o._count} transac.)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${Math.max(pct, 6)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}