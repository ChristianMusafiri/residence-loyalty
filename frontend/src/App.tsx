import { useState } from 'react';
import Dashboard from './pages/Dashboard';
import Caissier from './pages/Caissier';
import ClientProfile from './pages/ClientProfile/ClientProfile';
import Portal from './pages/Portal/Portal';
import Login from './pages/Login/Login'; //
import ResetPassword from './pages/Login/ResetPassword';
import { useAuth } from './context/AuthContext'; //
import { LayoutDashboard, CreditCard, UserSquare2, Smartphone, Bell, Search, LogOut } from 'lucide-react';
import './App.css';

type Tab = 'dashboard' | 'caissier' | 'client' | 'portal';

export default function App() {
  const { user, isAuthenticated, logout } = useAuth();
  const [tab, setTab] = useState<Tab>('dashboard');
  
    // 🛑 VÉRIFICATION DE L'URL POUR LE RESET PASSWORD
  if (window.location.pathname === '/reset-password' || window.location.search.includes('token=')) {
    return <ResetPassword />;
  }
  // 🛑 SI NON CONNECTÉ, ON AFFICHE SEULEMENT LE LOGIN
  if (!isAuthenticated || !user) { return <Login />; }

  const getPageTitle = () => {
    switch (tab) {
      case 'dashboard': return 'Tableau de Bord';
      case 'caissier': return 'Caisse & POS';
      case 'client': return 'Fiche Client';
      case 'portal': return 'Portail Client WiFi';
      default: return '';
    }
  };
    // On génère les initiales pour l'avatar (ex: "Christian Musafiri" -> "CM")
   const initials = user.fullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  return (
    <div className="layout">
      {/* --- SIDEBAR (Gauche) --- */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <img src="/logo.png" alt="Logo" className="brand-logo" />
          <div>
            <h1>RESIDENCE</h1>
            <span>HOTEL BUKAVU</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-section-title">Gestion Principale</span>
          
          <button className={`nav-item ${tab === 'dashboard' ? 'active' : ''}`} onClick={() => setTab('dashboard')}>
            <LayoutDashboard size={20} />
            <span>Tableau de Bord</span>
          </button>
          
          <button className={`nav-item ${tab === 'caissier' ? 'active' : ''}`} onClick={() => setTab('caissier')}>
            <CreditCard size={20} />
            <span>Caisse & POS</span>
          </button>
          
          <button className={`nav-item ${tab === 'client' ? 'active' : ''}`} onClick={() => setTab('client')}>
            <UserSquare2 size={20} />
            <span>Fiche Client</span>
          </button>

          <span className="nav-section-title mt-4">Expérience Client</span>
          
          <button className={`nav-item ${tab === 'portal' ? 'active' : ''}`} onClick={() => setTab('portal')}>
            <Smartphone size={20} />
            <span>Portail WiFi</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile-mini">
            <div className="avatar">{initials}</div>
            <div className="user-info">
              <strong>{user.fullName}</strong>
              <span>{user.role === 'ADMIN' ? 'Administrateur' : 'Caissier'}</span>
            </div>
            <button onClick={logout} className="logout-btn" title="Se déconnecter">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* --- MAIN CONTENT (Droite) --- */}
      <div className="main-wrapper">
        {/* --- TOP-BAR --- */}
        <header className="topbar">
          <div className="topbar-left">
            <h2>{getPageTitle()}</h2>
          </div>
          
          <div className="topbar-right">
            <div className="search-mini">
              <Search size={16} />
              <input type="text" placeholder="Recherche rapide..." />
            </div>
            <button className="icon-btn">
              <Bell size={20} />
              <span className="notification-dot"></span>
            </button>
          </div>
        </header>

        {/* --- CONTENU DES PAGES --- */}
        <main className="content-area">
          {tab === 'dashboard' && <Dashboard />}
          {tab === 'caissier' && <Caissier />}
          {tab === 'client' && <ClientProfile />}
          {tab === 'portal' && <Portal />}
        </main>
      </div>
    </div>
  );
}