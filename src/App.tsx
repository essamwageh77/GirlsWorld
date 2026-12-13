/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Stock from './components/Stock';
import Settings from './components/Settings';
import Orders from './components/Orders';
import Financials from './components/Financials';
import { View, User, StockItem, AppSettings, Order, Expense } from './types';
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
  seedInitialDataIfEmpty,
} from './services/dbService';

const INITIAL_STOCK: StockItem[] = [
  { id: '1', name: 'Pink Velvet Bow', category: 'Hair Clips', quantity: 45, itemPrice: 5.0, sellingPrice: 12.0, status: 'In Stock' },
  { id: '2', name: 'Sparkle Headband', category: 'Hair Bands', quantity: 8, itemPrice: 7.5, sellingPrice: 15.5, status: 'Low Stock' },
  { id: '3', name: 'Princess Necklace', category: 'Jewelry', quantity: 15, itemPrice: 10.0, sellingPrice: 25.0, status: 'In Stock' },
];

const DEFAULT_SETTINGS: AppSettings = {
  categories: ['Hair Clips', 'Hair Bands', 'Jewelry', 'Hair Accessories', 'Anklets', 'Earrings'],
  statuses: ['In Stock', 'Low Stock', 'Out of Stock', 'Discontinued'],
  expenseCategories: ['Inventory', 'Packaging', 'Shipping', 'Marketing', 'Rent', 'Wages', 'General'],
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [isLoading, setIsLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  // App State synced with Firestore
  const [items, setItems] = useState<StockItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const settingsRef = useRef<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    let isMounted = true;

    // 1. Load user session from local storage
    const savedUser = localStorage.getItem('girls_world_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('girls_world_user');
      }
    }

    const handleSubError = (err: Error) => {
      if (!isMounted) return;
      console.error('Database sync error:', err);
      setDbError('Could not sync with database. Please check your connection and try again.');
    };

    // 2. Set up real-time Firestore subscribers
    const unsubStock = subscribeStock((newItems) => {
      if (isMounted) setItems(newItems);
    }, handleSubError);

    const unsubOrders = subscribeOrders((newOrders) => {
      if (isMounted) setOrders(newOrders);
    }, handleSubError);

    const unsubExpenses = subscribeExpenses((newExpenses) => {
      if (isMounted) setExpenses(newExpenses);
    }, handleSubError);

    const unsubSettings = subscribeSettings((newSettings) => {
      if (isMounted) {
        settingsRef.current = newSettings;
        setSettings(newSettings);
      }
    }, handleSubError);

    // 3. Seed default data ONLY if not already initialized in Firestore
    const initDb = async () => {
      try {
        const loadedSettings = await seedInitialDataIfEmpty(INITIAL_STOCK, DEFAULT_SETTINGS);
        if (isMounted && loadedSettings) {
          settingsRef.current = loadedSettings;
          setSettings(loadedSettings);
        }
      } catch (err) {
        if (isMounted) {
          console.error('Database initialization error:', err);
          setDbError('Could not connect to database. Changes may not be saved until reconnected.');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    initDb();

    return () => {
      isMounted = false;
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
    setDbError(null);
    try {
      await addStockItemToDb(item);
    } catch (err) {
      setDbError('Failed to save product to database.');
      throw err;
    }
  };

  const updateItem = async (id: string, updatedData: Partial<StockItem>) => {
    setDbError(null);
    try {
      await updateStockItemInDb(id, updatedData);
    } catch (err) {
      setDbError('Failed to update product in database.');
      throw err;
    }
  };

  const deleteItem = async (id: string) => {
    setDbError(null);
    try {
      await deleteStockItemFromDb(id);
    } catch (err) {
      setDbError('Failed to delete product from database.');
      throw err;
    }
  };

  const addOrder = async (order: Partial<Order>) => {
    setDbError(null);
    try {
      await addOrderToDb(order, items);
    } catch (err) {
      setDbError('Failed to save order to database.');
      throw err;
    }
  };

  const addExpense = async (expense: Partial<Expense>) => {
    setDbError(null);
    try {
      await addExpenseToDb(expense);
    } catch (err) {
      setDbError('Failed to save expense to database.');
      throw err;
    }
  };

  const deleteExpense = async (id: string) => {
    setDbError(null);
    try {
      await deleteExpenseFromDb(id);
    } catch (err) {
      setDbError('Failed to delete expense from database.');
      throw err;
    }
  };

  const handleUpdateSettings = async (newSettings: AppSettings) => {
    setDbError(null);
    const previous = settingsRef.current;
    settingsRef.current = newSettings;
    setSettings(newSettings);
    try {
      await saveSettingsToDb(newSettings);
    } catch (err) {
      settingsRef.current = previous;
      setSettings(previous);
      setDbError('Failed to save settings to database.');
      throw err;
    }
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
      {dbError && (
        <div className="mb-4 p-4 rounded-2xl bg-rose-500/90 text-white text-sm font-bold flex items-center justify-between shadow-lg">
          <span>{dbError}</span>
          <button
            type="button"
            onClick={() => setDbError(null)}
            className="ml-4 px-3 py-1 rounded-xl bg-white/20 hover:bg-white/30 text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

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
