import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
} from 'firebase/firestore';
import { db, auth } from './firebase';
import {
  CustomerAccountAdminView,
  AssetHolding,
  TradeOrder,
  TradingBot,
  FirestoreUserProfile,
  UploadedFileDoc,
} from '../types';
import {
  INITIAL_ADMIN_CUSTOMER_ACCOUNTS,
  INITIAL_HOLDINGS,
  INITIAL_TRADE_ORDERS,
  INITIAL_TRADING_BOTS,
} from '../data/mockData';

// Collection references
const customersCol = collection(db, 'customers');
const holdingsCol = collection(db, 'assetHoldings');
const tradeOrdersCol = collection(db, 'tradeOrders');
const tradingBotsCol = collection(db, 'tradingBots');
const usersCol = collection(db, 'users');
const filesCol = collection(db, 'files');

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  return errInfo;
}

const INITIAL_USERS: FirestoreUserProfile[] = [
  {
    id: 'FUdBXxrHtxXwCC7cDTkD9suhlzt2',
    name: 'System Administrator',
    email: 'admin@stashawaycapital.com',
    role: 'admin',
    createdAt: '2026-01-15T08:00:00.000Z',
    title: 'Platform Administrator',
    department: 'Admin Operations',
  },
  {
    id: 'usr_client_001',
    name: 'Alexander Wright',
    email: 'alexander.wright@stashawaycapital.com',
    role: 'customer',
    createdAt: '2026-02-10T11:20:00.000Z',
    title: 'Accredited Investor Account',
    department: 'Private Capital Portfolio',
  },
  {
    id: 'usr_client_002',
    name: 'Sophia Chen',
    email: 'sophia.chen@apexglobal.io',
    role: 'customer',
    createdAt: '2026-03-05T14:45:00.000Z',
    title: 'Corporate Treasury',
    department: 'Institutional Accounts',
  },
  {
    id: 'usr_client_003',
    name: 'Marcus Vance',
    email: 'marcus.vance@vanceholdings.com',
    role: 'customer',
    createdAt: '2026-04-18T09:15:00.000Z',
    title: 'Family Office Director',
    department: 'Private Wealth Management',
  },
  {
    id: 'usr_client_004',
    name: 'Elena Rostova',
    email: 'elena.rostova@genevacapital.ch',
    role: 'customer',
    createdAt: '2026-05-22T16:30:00.000Z',
    title: 'Managing Director',
    department: 'International Assets',
  },
];

const INITIAL_FILES: UploadedFileDoc[] = [
  {
    id: 'file_001',
    name: '2025_Q4_Portfolio_Tax_Statement.pdf',
    size: 2450000,
    type: 'application/pdf',
    userId: 'usr_client_001',
    userEmail: 'alexander.wright@stashawaycapital.com',
    createdAt: '2026-02-12T10:00:00.000Z',
    url: '#',
  },
  {
    id: 'file_002',
    name: 'Passport_ID_Verification_Verified.png',
    size: 1120000,
    type: 'image/png',
    userId: 'usr_client_001',
    userEmail: 'alexander.wright@stashawaycapital.com',
    createdAt: '2026-02-11T09:30:00.000Z',
    url: '#',
  },
  {
    id: 'file_003',
    name: 'KYC_Proof_Of_Address_UtilityBill.pdf',
    size: 850000,
    type: 'application/pdf',
    userId: 'usr_client_001',
    userEmail: 'alexander.wright@stashawaycapital.com',
    createdAt: '2026-02-11T09:32:00.000Z',
    url: '#',
  },
  {
    id: 'file_004',
    name: 'Corporate_Treasury_Resolution_2026.pdf',
    size: 3400000,
    type: 'application/pdf',
    userId: 'usr_client_002',
    userEmail: 'sophia.chen@apexglobal.io',
    createdAt: '2026-03-06T11:15:00.000Z',
    url: '#',
  },
  {
    id: 'file_005',
    name: 'W8_BEN_E_Tax_Form_Signed.pdf',
    size: 620000,
    type: 'application/pdf',
    userId: 'usr_client_002',
    userEmail: 'sophia.chen@apexglobal.io',
    createdAt: '2026-03-07T15:20:00.000Z',
    url: '#',
  },
  {
    id: 'file_006',
    name: 'Accredited_Investor_Certificate_Signed.pdf',
    size: 1800000,
    type: 'application/pdf',
    userId: 'usr_client_003',
    userEmail: 'marcus.vance@vanceholdings.com',
    createdAt: '2026-04-19T10:10:00.000Z',
    url: '#',
  },
  {
    id: 'file_007',
    name: 'Geneva_Bank_Reference_Letter.pdf',
    size: 1450000,
    type: 'application/pdf',
    userId: 'usr_client_004',
    userEmail: 'elena.rostova@genevacapital.ch',
    createdAt: '2026-05-23T14:00:00.000Z',
    url: '#',
  },
  {
    id: 'file_008',
    name: 'System_Admin_Security_Audit_2026.pdf',
    size: 4100000,
    type: 'application/pdf',
    userId: 'FUdBXxrHtxXwCC7cDTkD9suhlzt2',
    userEmail: 'admin@stashawaycapital.com',
    createdAt: '2026-01-16T12:00:00.000Z',
    url: '#',
  },
];

/**
 * Automatically seeds Firestore with initial data if collections are empty.
 */
export async function seedFirestoreIfEmpty() {
  try {
    const custSnap = await getDocs(customersCol);
    if (custSnap.empty) {
      for (const item of INITIAL_ADMIN_CUSTOMER_ACCOUNTS) {
        await setDoc(doc(db, 'customers', item.id), item);
      }
    }

    const holdSnap = await getDocs(holdingsCol);
    if (holdSnap.empty) {
      for (const item of INITIAL_HOLDINGS) {
        await setDoc(doc(db, 'assetHoldings', item.id), item);
      }
    }

    const orderSnap = await getDocs(tradeOrdersCol);
    if (orderSnap.empty) {
      for (const item of INITIAL_TRADE_ORDERS) {
        await setDoc(doc(db, 'tradeOrders', item.id), item);
      }
    }

    const botSnap = await getDocs(tradingBotsCol);
    if (botSnap.empty) {
      for (const item of INITIAL_TRADING_BOTS) {
        await setDoc(doc(db, 'tradingBots', item.id), item);
      }
    }

    const userSnap = await getDocs(usersCol);
    if (userSnap.empty) {
      for (const item of INITIAL_USERS) {
        await setDoc(doc(db, 'users', item.id), item);
      }
    }

    const fileSnap = await getDocs(filesCol);
    if (fileSnap.empty) {
      for (const item of INITIAL_FILES) {
        await setDoc(doc(db, 'files', item.id), item);
      }
    }
  } catch (error) {
    console.error('Error seeding Firestore:', error);
  }
}

// Subscribe to Firestore Users
export function subscribeUsers(callback: (users: FirestoreUserProfile[]) => void) {
  return onSnapshot(
    query(usersCol),
    (snapshot) => {
      const list: FirestoreUserProfile[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as FirestoreUserProfile);
      });
      const map = new Map<string, FirestoreUserProfile>();
      INITIAL_USERS.forEach((item) => map.set(item.id, item));
      list.forEach((item) => map.set(item.id, item));
      const result = Array.from(map.values());
      result.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      callback(result);
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, 'users');
      callback(INITIAL_USERS);
    }
  );
}

// Save or Update User profile
export async function saveUserToFirestore(user: FirestoreUserProfile) {
  try {
    await setDoc(doc(db, 'users', user.id), user, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${user.id}`);
  }
}

// Delete User profile from Firestore
export async function deleteUserFromFirestore(userId: string) {
  try {
    await deleteDoc(doc(db, 'users', userId));
    await deleteDoc(doc(db, 'customers', userId)).catch(() => {});
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${userId}`);
  }
}

// Subscribe to Files
export function subscribeFiles(callback: (files: UploadedFileDoc[]) => void) {
  return onSnapshot(
    query(filesCol),
    (snapshot) => {
      const list: UploadedFileDoc[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as UploadedFileDoc);
      });
      list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      callback(list.length > 0 ? list : INITIAL_FILES);
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, 'files');
      callback(INITIAL_FILES);
    }
  );
}

// Save File document to Firestore
export async function saveFileToFirestore(fileDoc: UploadedFileDoc) {
  try {
    await setDoc(doc(db, 'files', fileDoc.id), fileDoc, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `files/${fileDoc.id}`);
  }
}

// Delete File document from Firestore
export async function deleteFileFromFirestore(fileId: string) {
  try {
    await deleteDoc(doc(db, 'files', fileId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `files/${fileId}`);
  }
}

// Subscribe to Customers
export function subscribeCustomers(callback: (customers: CustomerAccountAdminView[]) => void) {
  return onSnapshot(
    query(customersCol),
    (snapshot) => {
      const list: CustomerAccountAdminView[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as CustomerAccountAdminView);
      });
      const map = new Map<string, CustomerAccountAdminView>();
      INITIAL_ADMIN_CUSTOMER_ACCOUNTS.forEach((item) => map.set(item.id, item));
      list.forEach((item) => map.set(item.id, item));
      const result = Array.from(map.values());
      callback(result);
    },
    (err) => {
      console.warn('Firestore customers listener warning:', err);
      callback(INITIAL_ADMIN_CUSTOMER_ACCOUNTS);
    }
  );
}

// Add/Update Customer
export async function saveCustomerToFirestore(customer: CustomerAccountAdminView) {
  try {
    await setDoc(doc(db, 'customers', customer.id), customer, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `customers/${customer.id}`);
  }
}

// Delete Customer
export async function deleteCustomerFromFirestore(customerId: string) {
  try {
    await deleteDoc(doc(db, 'customers', customerId));
    await deleteDoc(doc(db, 'users', customerId)).catch(() => {});
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `customers/${customerId}`);
  }
}

// Subscribe to Holdings
export function subscribeHoldings(callback: (holdings: AssetHolding[]) => void) {
  return onSnapshot(
    query(holdingsCol),
    (snapshot) => {
      const list: AssetHolding[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as AssetHolding);
      });
      callback(list.length > 0 ? list : INITIAL_HOLDINGS);
    },
    (err) => {
      console.warn('Firestore holdings listener warning:', err);
      callback(INITIAL_HOLDINGS);
    }
  );
}

// Save Holding
export async function saveHoldingToFirestore(holding: AssetHolding) {
  try {
    await setDoc(doc(db, 'assetHoldings', holding.id), holding, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `assetHoldings/${holding.id}`);
  }
}

// Subscribe to Trade Orders
export function subscribeTradeOrders(callback: (orders: TradeOrder[]) => void) {
  return onSnapshot(
    query(tradeOrdersCol),
    (snapshot) => {
      const list: TradeOrder[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as TradeOrder);
      });
      // Sort descending by timestamp
      list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      callback(list.length > 0 ? list : INITIAL_TRADE_ORDERS);
    },
    (err) => {
      console.warn('Firestore trade orders listener warning:', err);
      callback(INITIAL_TRADE_ORDERS);
    }
  );
}

// Add or Update Trade Order
export async function saveTradeOrderToFirestore(order: TradeOrder) {
  try {
    await setDoc(doc(db, 'tradeOrders', order.id), order, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `tradeOrders/${order.id}`);
  }
}

// Delete Trade Order
export async function deleteTradeOrderFromFirestore(orderId: string) {
  try {
    await deleteDoc(doc(db, 'tradeOrders', orderId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `tradeOrders/${orderId}`);
  }
}

// Subscribe to Trading Bots
export function subscribeTradingBots(callback: (bots: TradingBot[]) => void) {
  return onSnapshot(
    query(tradingBotsCol),
    (snapshot) => {
      const list: TradingBot[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as TradingBot);
      });
      callback(list.length > 0 ? list : INITIAL_TRADING_BOTS);
    },
    (err) => {
      console.warn('Firestore trading bots listener warning:', err);
      callback(INITIAL_TRADING_BOTS);
    }
  );
}

// Save Trading Bot
export async function saveTradingBotToFirestore(bot: TradingBot) {
  await setDoc(doc(db, 'tradingBots', bot.id), bot, { merge: true });
}

// Delete Trading Bot
export async function deleteTradingBotFromFirestore(botId: string) {
  await deleteDoc(doc(db, 'tradingBots', botId));
}
