import { 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  getDocs,
  writeBatch
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { StockItem, Order, Expense, AppSettings } from '../types';

const STOCK_COLLECTION = 'stock';
const ORDERS_COLLECTION = 'orders';
const EXPENSES_COLLECTION = 'expenses';
const SETTINGS_COLLECTION = 'settings';
const SETTINGS_DOC_ID = 'app_config';

export const subscribeStock = (onData: (items: StockItem[]) => void) => {
  const colRef = collection(db, STOCK_COLLECTION);
  return onSnapshot(colRef, (snapshot) => {
    const items: StockItem[] = [];
    snapshot.forEach((docSnap) => {
      items.push({ id: docSnap.id, ...docSnap.data() } as StockItem);
    });
    onData(items);
  }, (err) => {
    console.error('Error listening to stock:', err);
  });
};

export const subscribeOrders = (onData: (orders: Order[]) => void) => {
  const colRef = collection(db, ORDERS_COLLECTION);
  return onSnapshot(colRef, (snapshot) => {
    const orders: Order[] = [];
    snapshot.forEach((docSnap) => {
      orders.push({ id: docSnap.id, ...docSnap.data() } as Order);
    });
    // Sort orders descending by date
    orders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    onData(orders);
  }, (err) => {
    console.error('Error listening to orders:', err);
  });
};

export const subscribeExpenses = (onData: (expenses: Expense[]) => void) => {
  const colRef = collection(db, EXPENSES_COLLECTION);
  return onSnapshot(colRef, (snapshot) => {
    const expenses: Expense[] = [];
    snapshot.forEach((docSnap) => {
      expenses.push({ id: docSnap.id, ...docSnap.data() } as Expense);
    });
    expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    onData(expenses);
  }, (err) => {
    console.error('Error listening to expenses:', err);
  });
};

export const subscribeSettings = (onData: (settings: AppSettings) => void) => {
  const docRef = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      onData(docSnap.data() as AppSettings);
    }
  }, (err) => {
    console.error('Error listening to settings:', err);
  });
};

export const addStockItemToDb = async (item: Partial<StockItem>) => {
  const colRef = collection(db, STOCK_COLLECTION);
  const docRef = doc(colRef);
  const newItem = {
    name: item.name || '',
    category: item.category || 'General',
    quantity: Number(item.quantity) || 0,
    itemPrice: Number(item.itemPrice) || 0,
    sellingPrice: Number(item.sellingPrice) || 0,
    status: item.status || 'In Stock',
  };
  await setDoc(docRef, newItem);
  return { id: docRef.id, ...newItem };
};

export const updateStockItemInDb = async (id: string, data: Partial<StockItem>) => {
  const docRef = doc(db, STOCK_COLLECTION, id);
  await updateDoc(docRef, data);
};

export const deleteStockItemFromDb = async (id: string) => {
  const docRef = doc(db, STOCK_COLLECTION, id);
  await deleteDoc(docRef);
};

export const addOrderToDb = async (order: Partial<Order>, currentStock: StockItem[]) => {
  const batch = writeBatch(db);
  const orderCol = collection(db, ORDERS_COLLECTION);
  const orderDocRef = doc(orderCol);

  const orderId = 'ORD-' + Math.random().toString(36).substr(2, 6).toUpperCase();
  const newOrder: Order = {
    id: orderId,
    customerName: order.customerName || 'Walk-in Customer',
    customerPhone: order.customerPhone || '',
    items: order.items || [],
    totalAmount: order.totalAmount || 0,
    date: order.date || new Date().toISOString(),
    status: order.status || 'Completed',
  };

  batch.set(orderDocRef, newOrder);

  // Deduct inventory quantities in batch
  if (order.items && order.items.length > 0) {
    for (const orderItem of order.items) {
      const stockItem = currentStock.find(s => s.id === orderItem.productId);
      if (stockItem) {
        const stockDocRef = doc(db, STOCK_COLLECTION, stockItem.id);
        const newQty = Math.max(0, stockItem.quantity - orderItem.quantity);
        const newStatus = newQty === 0 ? 'Out of Stock' : newQty <= 2 ? 'Low Stock' : 'In Stock';
        batch.update(stockDocRef, { quantity: newQty, status: newStatus });
      }
    }
  }

  await batch.commit();
};

export const addExpenseToDb = async (expense: Partial<Expense>) => {
  const colRef = collection(db, EXPENSES_COLLECTION);
  const docRef = doc(colRef);
  const expId = 'EXP-' + Math.random().toString(36).substr(2, 6).toUpperCase();
  const newExpense: Expense = {
    id: expId,
    description: expense.description || '',
    amount: Number(expense.amount) || 0,
    date: expense.date || new Date().toISOString(),
    category: expense.category || 'General',
  };
  await setDoc(docRef, newExpense);
};

export const deleteExpenseFromDb = async (id: string) => {
  const docRef = doc(db, EXPENSES_COLLECTION, id);
  await deleteDoc(docRef);
};

export const saveSettingsToDb = async (settings: AppSettings) => {
  const docRef = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
  await setDoc(docRef, settings, { merge: true });
};

export const seedInitialDataIfEmpty = async (
  defaultStock: StockItem[],
  defaultSettings: AppSettings
) => {
  try {
    const stockSnap = await getDocs(collection(db, STOCK_COLLECTION));
    if (stockSnap.empty) {
      const batch = writeBatch(db);
      for (const item of defaultStock) {
        const docRef = doc(collection(db, STOCK_COLLECTION));
        const { id, ...itemData } = item;
        batch.set(docRef, itemData);
      }
      await batch.commit();
    }

    const settingsDoc = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
    await setDoc(settingsDoc, defaultSettings, { merge: true });
  } catch (err) {
    console.error('Error seeding initial Firestore data:', err);
  }
};
