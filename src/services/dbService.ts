import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
  writeBatch,
  query,
  limit,
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { StockItem, Order, Expense, AppSettings } from '../types';

const STOCK_COLLECTION = 'stock';
const ORDERS_COLLECTION = 'orders';
const EXPENSES_COLLECTION = 'expenses';
const SETTINGS_COLLECTION = 'settings';
const SETTINGS_DOC_ID = 'app_config';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function buildErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  return {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = buildErrorInfo(error, operationType, path);
  const serialized = JSON.stringify(errInfo);
  console.error('Firestore Error: ', serialized);
  throw new Error(serialized);
}

export const subscribeStock = (
  onData: (items: StockItem[]) => void,
  onError?: (err: Error) => void
) => {
  const colRef = query(collection(db, STOCK_COLLECTION), limit(500));
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items: StockItem[] = [];
      snapshot.forEach((docSnap) => {
        items.push({ ...(docSnap.data() as Omit<StockItem, 'id'>), id: docSnap.id });
      });
      onData(items);
    },
    (err) => {
      const errInfo = buildErrorInfo(err, OperationType.LIST, STOCK_COLLECTION);
      const formatted = new Error(JSON.stringify(errInfo));
      console.error('Firestore Error: ', formatted.message);
      if (onError) {
        onError(formatted);
      } else {
        throw formatted;
      }
    }
  );
};

export const subscribeOrders = (
  onData: (orders: Order[]) => void,
  onError?: (err: Error) => void
) => {
  const colRef = query(collection(db, ORDERS_COLLECTION), limit(500));
  return onSnapshot(
    colRef,
    (snapshot) => {
      const orders: Order[] = [];
      snapshot.forEach((docSnap) => {
        orders.push({ ...(docSnap.data() as Omit<Order, 'id'>), id: docSnap.id });
      });
      orders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      onData(orders);
    },
    (err) => {
      const errInfo = buildErrorInfo(err, OperationType.LIST, ORDERS_COLLECTION);
      const formatted = new Error(JSON.stringify(errInfo));
      console.error('Firestore Error: ', formatted.message);
      if (onError) {
        onError(formatted);
      } else {
        throw formatted;
      }
    }
  );
};

export const subscribeExpenses = (
  onData: (expenses: Expense[]) => void,
  onError?: (err: Error) => void
) => {
  const colRef = query(collection(db, EXPENSES_COLLECTION), limit(500));
  return onSnapshot(
    colRef,
    (snapshot) => {
      const expenses: Expense[] = [];
      snapshot.forEach((docSnap) => {
        expenses.push({ ...(docSnap.data() as Omit<Expense, 'id'>), id: docSnap.id });
      });
      expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      onData(expenses);
    },
    (err) => {
      const errInfo = buildErrorInfo(err, OperationType.LIST, EXPENSES_COLLECTION);
      const formatted = new Error(JSON.stringify(errInfo));
      console.error('Firestore Error: ', formatted.message);
      if (onError) {
        onError(formatted);
      } else {
        throw formatted;
      }
    }
  );
};

export const subscribeSettings = (
  onData: (settings: AppSettings) => void,
  onError?: (err: Error) => void
) => {
  const path = `${SETTINGS_COLLECTION}/${SETTINGS_DOC_ID}`;
  const docRef = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
  return onSnapshot(
    docRef,
    (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as Partial<AppSettings>;
        onData({
          categories: Array.isArray(data.categories) ? data.categories : [],
          statuses: Array.isArray(data.statuses) ? data.statuses : [],
          expenseCategories: Array.isArray(data.expenseCategories) ? data.expenseCategories : [],
        });
      }
    },
    (err) => {
      const errInfo = buildErrorInfo(err, OperationType.GET, path);
      const formatted = new Error(JSON.stringify(errInfo));
      console.error('Firestore Error: ', formatted.message);
      if (onError) {
        onError(formatted);
      } else {
        throw formatted;
      }
    }
  );
};

export const addStockItemToDb = async (item: Partial<StockItem>) => {
  const colRef = collection(db, STOCK_COLLECTION);
  const docRef = doc(colRef);
  const newItem = {
    name: (item.name || '').trim(),
    category: item.category || 'General',
    quantity: Number(item.quantity) || 0,
    itemPrice: Number(item.itemPrice) || 0,
    sellingPrice: Number(item.sellingPrice) || 0,
    status: item.status || 'In Stock',
  };
  try {
    await setDoc(docRef, newItem);
    return { id: docRef.id, ...newItem };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${STOCK_COLLECTION}/${docRef.id}`);
  }
};

export const updateStockItemInDb = async (id: string, data: Partial<StockItem>) => {
  const path = `${STOCK_COLLECTION}/${id}`;
  const docRef = doc(db, STOCK_COLLECTION, id);
  try {
    const cleanData: Record<string, unknown> = {};
    if (data.name !== undefined) cleanData.name = data.name.trim();
    if (data.category !== undefined) cleanData.category = data.category;
    if (data.quantity !== undefined) cleanData.quantity = Number(data.quantity) || 0;
    if (data.itemPrice !== undefined) cleanData.itemPrice = Number(data.itemPrice) || 0;
    if (data.sellingPrice !== undefined) cleanData.sellingPrice = Number(data.sellingPrice) || 0;
    if (data.status !== undefined) cleanData.status = data.status;
    await updateDoc(docRef, cleanData);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const deleteStockItemFromDb = async (id: string) => {
  const path = `${STOCK_COLLECTION}/${id}`;
  const docRef = doc(db, STOCK_COLLECTION, id);
  try {
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};

export const addOrderToDb = async (order: Partial<Order>, currentStock: StockItem[]) => {
  const orderId = 'ORD-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  const path = `${ORDERS_COLLECTION}/${orderId}`;
  try {
    const batch = writeBatch(db);
    const orderDocRef = doc(db, ORDERS_COLLECTION, orderId);

    const newOrder: Order = {
      id: orderId,
      customerName: (order.customerName || 'Walk-in Customer').trim(),
      customerPhone: (order.customerPhone || '').trim(),
      items: order.items || [],
      totalAmount: Number(order.totalAmount) || 0,
      date: order.date || new Date().toISOString(),
      status: order.status || 'Completed',
    };

    batch.set(orderDocRef, newOrder);

    if (order.items && order.items.length > 0) {
      for (const orderItem of order.items) {
        const stockItem = currentStock.find((s) => s.id === orderItem.productId);
        if (stockItem) {
          const stockDocRef = doc(db, STOCK_COLLECTION, stockItem.id);
          const newQty = Math.max(0, stockItem.quantity - orderItem.quantity);
          const newStatus = newQty === 0 ? 'Out of Stock' : newQty <= 2 ? 'Low Stock' : 'In Stock';
          batch.update(stockDocRef, { quantity: newQty, status: newStatus });
        }
      }
    }

    await batch.commit();
    return newOrder;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const addExpenseToDb = async (expense: Partial<Expense>) => {
  const expId = 'EXP-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  const path = `${EXPENSES_COLLECTION}/${expId}`;
  const docRef = doc(db, EXPENSES_COLLECTION, expId);
  const newExpense: Expense = {
    id: expId,
    description: (expense.description || '').trim(),
    amount: Number(expense.amount) || 0,
    date: expense.date || new Date().toISOString(),
    category: expense.category || 'General',
  };
  try {
    await setDoc(docRef, newExpense);
    return newExpense;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const deleteExpenseFromDb = async (id: string) => {
  const path = `${EXPENSES_COLLECTION}/${id}`;
  const docRef = doc(db, EXPENSES_COLLECTION, id);
  try {
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};

export const saveSettingsToDb = async (settings: AppSettings) => {
  const path = `${SETTINGS_COLLECTION}/${SETTINGS_DOC_ID}`;
  const docRef = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
  const payload = {
    categories: Array.isArray(settings.categories) ? settings.categories : [],
    statuses: Array.isArray(settings.statuses) ? settings.statuses : [],
    expenseCategories: Array.isArray(settings.expenseCategories) ? settings.expenseCategories : [],
    initialized: true,
  };
  try {
    await setDoc(docRef, payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const seedInitialDataIfEmpty = async (
  defaultStock: StockItem[],
  defaultSettings: AppSettings
): Promise<AppSettings | null> => {
  const settingsPath = `${SETTINGS_COLLECTION}/${SETTINGS_DOC_ID}`;
  try {
    const settingsDocRef = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
    const settingsSnap = await getDoc(settingsDocRef);

    if (!settingsSnap.exists()) {
      // First-time initialization only: seed settings and initial stock if empty
      const stockSnap = await getDocs(query(collection(db, STOCK_COLLECTION), limit(1)));
      if (stockSnap.empty) {
        const batch = writeBatch(db);
        for (const item of defaultStock) {
          const docRef = doc(collection(db, STOCK_COLLECTION));
          const { id: _unusedId, ...itemData } = item;
          batch.set(docRef, itemData);
        }
        await batch.commit();
      }

      await setDoc(settingsDocRef, {
        ...defaultSettings,
        initialized: true,
      });
      return defaultSettings;
    }

    // Settings already exist: NEVER overwrite user arrays!
    // Only backfill a field if it is completely missing (not an array).
    const existing = settingsSnap.data() as Partial<AppSettings> & { initialized?: boolean };
    const patch: Record<string, unknown> = {};
    if (!Array.isArray(existing.categories)) patch.categories = defaultSettings.categories;
    if (!Array.isArray(existing.statuses)) patch.statuses = defaultSettings.statuses;
    if (!Array.isArray(existing.expenseCategories)) {
      patch.expenseCategories = defaultSettings.expenseCategories;
    }
    if (!existing.initialized) patch.initialized = true;

    if (Object.keys(patch).length > 0) {
      await updateDoc(settingsDocRef, patch);
    }

    return {
      categories: Array.isArray(existing.categories) ? existing.categories : defaultSettings.categories,
      statuses: Array.isArray(existing.statuses) ? existing.statuses : defaultSettings.statuses,
      expenseCategories: Array.isArray(existing.expenseCategories)
        ? existing.expenseCategories
        : defaultSettings.expenseCategories,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, settingsPath);
  }
};
