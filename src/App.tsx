/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { signInAnonymously } from 'firebase/auth';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Stock from './components/Stock';
import Settings from './components/Settings';
import Orders from './components/Orders';
import Financials from './components/Financials';
import { View, User, StockItem, AppSettings, Order, Expense } from './types';
import { auth } from './lib/firebase';
import { 
  subscribeStock, 
  subscribeOrders, 
  subscribeExpenses, 
  subscribeSettings,
  addStockItemToDb,
  updateStockItemInDb,
  deleteStockItemFromDb,
  addOrderToDb,
  addExpenseToDb,
  deleteExpenseFromDb,
  saveSettingsToDb,
  seedInitialDataIfEmpty
} from './services/dbService';

const INITIAL_STOCK: StockItem[] = [
  { id: '1', name: 'Pink Velvet Bow', category: 'Hair Clips', quantity: 45, itemPrice: 5.00, sellingPrice: 12.00, status: 'In Stock' },
  { id: '2', name: 'Sparkle Headband', category: 'Hair Bands', quantity: 8, itemPrice: 7.50, sellingPrice: 15.50, status: 'Low Stock' },
  { id: '3', name: 'Princess Necklace', category: 'Jewelry', quantity: 15, itemPrice: 10.00, sellingPrice: 25.00, status: 'In Stock' },
];

const DEFAULT_SETTINGS: AppSettings = {
  categories: ['Hair Clips', 'Hair Bands', 'Jewelry', 'Hair Accessories', 'Anklets', 'Earrings'],
  statuses: ['In Stock', 'Low Stock', 'Out of Stock', 'Discontinued'],
  expenseCategories: ['Inventory', 'Packaging', 'Shipping', 'Marketing', 'Rent', 'Wages', 'General']
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [isLoading, setIsLoading] = useState(true);
  
  // App State synced with Firestore
  const [items, setItems] = useState<StockItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    // 1. Authenticate with Firebase Auth anonymously if not already authenticated
    signInAnonymously(auth).catch((err) => {
      console.warn('Firebase anonymous auth warning:', err);
    });

    // 2. Load user session from local storage
    const savedUser = localStorage.getItem('girls_world_user');
    if (savedUser) setUser(JSON.parse(savedUser));

    // 3. Seed default data if empty in Firestore
    seedInitialDataIfEmpty(INITIAL_STOCK, DEFAULT_SETTINGS);

    // 4. Set up real-time Firestore subscribers
    const unsubStock = subscribeStock((newItems) => {
      setItems(newItems);
    });

    const unsubOrders = subscribeOrders((newOrders) => {
      setOrders(newOrders);
    });

    const unsubExpenses = subscribeExpenses((newExpenses) => {
      setExpenses(newExpenses);
    });

    const unsubSettings = subscribeSettings((newSettings) => {
      setSettings(newSettings);
    });

    setTimeout(() => setIsLoading(false), 800);

    return () => {
      unsubStock();
      unsubOrders();
      unsubExpenses();
      unsubSettings();
    };
  }, []);

  const handleLogin = (username: string) => {
    const newUser = { username, isLoggedIn: true };
    setUser(newUser);
    localStorage.setItem('girls_world_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('girls_world_user');
    setActiveView('dashboard');
  };

  const addItem = async (item: Partial<StockItem>) => {
    await addStockItemToDb(item);
  };

  const updateItem = async (id: string, updatedData: Partial<StockItem>) => {
    await updateStockItemInDb(id, updatedData);
  };

  const deleteItem = async (id: string) => {
    await deleteStockItemFromDb(id);
  };

  const addOrder = async (order: Partial<Order>) => {
    await addOrderToDb(order, items);
  };

  const addExpense = async (expense: Partial<Expense>) => {
    await addExpenseToDb(expense);
  };

  const deleteExpense = async (id: string) => {
    await deleteExpenseFromDb(id);
  };

  const handleUpdateSettings = async (newSettings: AppSettings) => {
    setSettings(newSettings);
    await saveSettingsToDb(newSettings);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#FF9A9E] to-[#A18CD1]">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center text-white">✨</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Layout 
      activeView={activeView} 
      onViewChange={setActiveView} 
      onLogout={handleLogout}
      username={user.username}
    >
      {activeView === 'dashboard' && (
        <Dashboard 
          items={items} 
          orders={orders} 
          expenses={expenses} 
          onNavigate={setActiveView} 
        />
      )}
      {activeView === 'stock' && (
        <Stock 
          items={items} 
          onAdd={addItem} 
          onUpdate={updateItem} 
          onDelete={deleteItem}
          settings={settings}
        />
      )}
      {activeView === 'orders' && (
        <Orders 
          orders={orders} 
          onAddOrder={addOrder} 
          stockItems={items} 
          settings={settings} 
        />
      )}
      {activeView === 'financials' && (
        <Financials 
          orders={orders} 
          expenses={expenses} 
          onAddExpense={addExpense} 
          onDeleteExpense={deleteExpense} 
          settings={settings} 
        />
      )}
      {activeView === 'settings' && (
        <Settings settings={settings} onUpdateSettings={handleUpdateSettings} />
      )}
    </Layout>
  );
}

