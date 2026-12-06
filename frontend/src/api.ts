// const API_URL = 'http://localhost:3000';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  // On récupère le token JWT stocké lors du login
  const token = localStorage.getItem('token');

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}), // On ajoute le badge si on l'a
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error.message || `Erreur ${res.status}`);
  }
  return res.json();
}

// --- Types ---
export interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'ADMIN' | 'CAISSIER';
}

export interface LoginResponse {
  access_token: string;
  user: User;
}

// --- API ---
export interface Client {
  id: string;
  phone: string;
  fullName: string | null;
  tier: 'BRONZE' | 'ARGENT' | 'OR' | 'PLATINE';
  pointsBalance: number;
  totalEarned: number;
  lastVisitAt: string | null;
}

export interface ChefView {
  totalClientsWithPreferences: number;
  topDishes: { name: string; count: number }[];
  topDrinks: { name: string; count: number }[];
  allergiesToWatch: { name: string; allergies: string }[];
  clients: {
    name: string;
    tier: string;
    dishes: string[];
    drinks: string[];
    allergies: string | null;
    preferredTime: string | null;
    partySize: number | null;
  }[];
}

export interface TransactionSummary {
  totalTransactions: number;
  totalPointsEarned: number;
  totalPointsRedeemed: number;
  byOutlet: { outlet: string; _sum: { points: number }; _count: number }[];
}

export interface Reward {
  id: string;
  name: string;
  description: string | null;
  pointsCost: number;
  outlet: string | null;
  active: boolean;
  stock: number | null;
}

export interface PurchaseResult {
  client: Client;
  pointsEarned: number;
  tierChanged: boolean;
}

export interface RedeemResult {
  client: Client;
  pointsSpent: number;
  pointsBalance: number;
  tier: string;
}

export const api = {
  clients: {
    list: () => request<Client[]>('/clients'),
    byPhone: (phone: string) => request<Client>(`/clients/${phone}`),
  },
  chefView: () => request<ChefView>('/preferences/chef-view'),
  summary: () => request<TransactionSummary>('/transactions/summary'),
  rewards: {
    list: (activeOnly = true) => request<Reward[]>(`/rewards${activeOnly ? '?active=true' : ''}`),
  },
  transactions: {
    record: (body: { phone: string; outlet: string; amountSpent: number; staffName?: string }) =>
      request<PurchaseResult>('/transactions', { method: 'POST', body: JSON.stringify(body) }),
    redeem: (body: { phone: string; rewardId: string; staffName: string }) =>
      request<RedeemResult>('/transactions/redeem', { method: 'POST', body: JSON.stringify(body) }),
  },
//...
  auth: {
    login: (body: { email: string; password: string }) =>
      request<LoginResponse>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    forgotPassword: (body: { email: string }) =>
      request<{ message: string }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify(body) }),
  },
// ...
};