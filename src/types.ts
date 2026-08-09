export type ViewTab = 'portfolio' | 'analytics' | 'tax' | 'security' | 'profile' | 'sync' | 'admin';

export type UserRole = 'admin' | 'client' | 'customer';

export interface FirestoreUserProfile {
  id: string;
  name?: string;
  email: string;
  role: 'admin' | 'client' | 'customer';
  createdAt?: string;
  title?: string;
  department?: string;
  accountStatus?: 'ACTIVE' | 'DEACTIVATED' | 'SUSPENDED' | 'UNDER_REVIEW';
  aum?: number;
  riskProfile?: string;
  kycStatus?: 'VERIFIED' | 'PENDING' | 'ACTION_REQUIRED';
}

export interface UploadedFileDoc {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
  userId: string;
  userEmail?: string;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  title?: string;
  department?: string;
  lastLogin: string;
  mfaVerified: boolean;
}

export interface CustomerAccountAdminView {
  id: string;
  name: string;
  email: string;
  aum: number;
  kycStatus: 'VERIFIED' | 'PENDING' | 'ACTION_REQUIRED';
  riskProfile: string;
  activeBotsCount: number;
  accountStatus: 'ACTIVE' | 'SUSPENDED' | 'UNDER_REVIEW';
  joinedDate: string;
}

export interface AssetHolding {
  id: string;
  symbol: string;
  name: string;
  category: 'equity' | 'crypto' | 'fixed_income' | 'commodity';
  shares: number;
  avgBuyPrice: number;
  currentPrice: number;
  change24h: number;
  totalValue: number;
  allocationPercent: number;
  unrealizedGainLoss: number;
  unrealizedGainLossPercent: number;
  stopLossPrice?: number;
  takeProfitPrice?: number;
}

export interface TradeOrder {
  id: string;
  timestamp: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  orderType: 'LIMIT' | 'MARKET' | 'STOP_LOSS' | 'BOT_TRIGGER';
  shares: number;
  price: number;
  totalAmount: number;
  status: 'EXECUTED' | 'PENDING' | 'CANCELLED';
  executedBy: 'MANUAL' | 'QUANT_BOT_ALPHA' | 'DCA_AUTOPILOT' | 'GRID_TRADER';
}

export interface TradingBot {
  id: string;
  name: string;
  strategy: 'GRID' | 'RSI_REVERSION' | 'DCA' | 'MOMENTUM_BREAKOUT' | 'TRAILING_STOP';
  symbol: string;
  status: 'ACTIVE' | 'PAUSED' | 'STOPPED';
  capitalAllocated: number;
  profitPnL: number;
  profitPercent: number;
  tradesExecuted: number;
  winRate: number;
  triggerRule: string;
  createdAt: string;
  maxDrawdownLimit: number;
}

export interface TaxLot {
  id: string;
  symbol: string;
  dateAcquired: string;
  dateSold?: string;
  quantity: number;
  costBasisPerShare: number;
  proceedsPerShare?: number;
  realizedGainLoss?: number;
  holdingPeriod: 'SHORT_TERM' | 'LONG_TERM';
  harvestingCandidate: boolean;
  potentialTaxSavings?: number;
}

export interface UserSecuritySettings {
  mfaEnabled: boolean;
  totpSecret: string;
  totpQrUrl: string;
  smsBackupEnabled: boolean;
  phoneNumber: string;
  hardwareKeysCount: number;
  dataEncryptionMethod: 'AES-256-GCM' | 'ChaCha20-Poly1305';
  zeroKnowledgeVaultActive: boolean;
  clientEncryptionKeyHash: string;
  autoLockMinutes: number;
}

export interface SecurityAuditLog {
  id: string;
  timestamp: string;
  action: string;
  ipAddress: string;
  device: string;
  location: string;
  status: 'SUCCESS' | 'WARNING' | 'FAILED';
}

export interface ConnectedDevice {
  id: string;
  deviceName: string;
  platform: 'Desktop macOS' | 'Desktop Windows' | 'iPhone 15 Pro' | 'iPad Pro' | 'Android Workstation';
  lastSync: string;
  isCurrentDevice: boolean;
  syncStatus: 'SYNCED' | 'SYNCING' | 'OFFLINE';
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  riskTolerance: 'Conservative' | 'Moderate' | 'Aggressive' | 'Quantitative Dynamic';
  investorStatus: 'Retail Investor' | 'Accredited Investor' | 'Institutional Qualified';
  baseCurrency: 'USD' | 'EUR' | 'GBP' | 'JPY';
  annualIncomeBracket: string;
  taxState: string;
  encryptedVaultKey: string;
}

export interface MarketTicker {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  change24hAmount: number;
  high24h: number;
  low24h: number;
  volume24h: string;
  category: 'equity' | 'crypto' | 'commodity';
  rsi: number;
  macd: string;
  sma20: number;
  sparkline: number[];
}
