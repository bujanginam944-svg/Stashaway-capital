import React, { useState, useEffect } from 'react';
import {
  ViewTab,
  AssetHolding,
  TradeOrder,
  TradingBot,
  TaxLot,
  UserSecuritySettings,
  SecurityAuditLog,
  ConnectedDevice,
  UserProfile,
  MarketTicker,
  AuthUser,
  UserRole,
  CustomerAccountAdminView,
} from './types';
import {
  INITIAL_MARKET_TICKERS,
  INITIAL_HOLDINGS,
  INITIAL_TRADING_BOTS,
  INITIAL_TAX_LOTS,
  INITIAL_TRADE_ORDERS,
  INITIAL_SECURITY_SETTINGS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CONNECTED_DEVICES,
  INITIAL_USER_PROFILE,
  DEMO_CUSTOMER_USER,
  INITIAL_ADMIN_CUSTOMER_ACCOUNTS,
} from './data/mockData';
import { Navbar } from './components/Navbar';
import { PortfolioDashboard } from './components/PortfolioDashboard';
import { RealTimeAnalytics } from './components/RealTimeAnalytics';
import { TaxReporting } from './components/TaxReporting';
import { UserSecurity } from './components/UserSecurity';
import { ProfileManagement } from './components/ProfileManagement';
import { CrossPlatformSync } from './components/CrossPlatformSync';
import { TradeModal } from './components/TradeModal';
import { AiAdvisorDrawer } from './components/AiAdvisorDrawer';
import { AuthModal } from './components/AuthModal';
import { DepositModal } from './components/DepositModal';
import { LoginPage } from './components/LoginPage';
import { AdminDashboard } from './components/AdminDashboard';
import { ProtectedRoute } from './components/ProtectedRoute';
import {
  seedFirestoreIfEmpty,
  subscribeCustomers,
  subscribeHoldings,
  subscribeTradeOrders,
  subscribeTradingBots,
  saveCustomerToFirestore,
  saveTradeOrderToFirestore,
  saveHoldingToFirestore,
} from './lib/firestoreService';
import { subscribeToAuthState, logoutUser } from './lib/authService';

export default function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>('portfolio');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalRole, setAuthModalRole] = useState<UserRole>('customer');

  const handleOpenAuthModal = (role?: UserRole) => {
    if (role) setAuthModalRole(role);
    setAuthModalOpen(true);
  };
  const [holdings, setHoldings] = useState<AssetHolding[]>([]);
  const [cashBalance, setCashBalance] = useState<number>(0);
  const [tickers, setTickers] = useState<MarketTicker[]>(INITIAL_MARKET_TICKERS);
  const [bots, setBots] = useState<TradingBot[]>(INITIAL_TRADING_BOTS);
  const [taxLots, setTaxLots] = useState<TaxLot[]>(INITIAL_TAX_LOTS);
  const [orders, setOrders] = useState<TradeOrder[]>([]);
  const [securitySettings, setSecuritySettings] = useState<UserSecuritySettings>(INITIAL_SECURITY_SETTINGS);
  const [auditLogs, setAuditLogs] = useState<SecurityAuditLog[]>(INITIAL_AUDIT_LOGS);
  const [connectedDevices, setConnectedDevices] = useState<ConnectedDevice[]>(INITIAL_CONNECTED_DEVICES);
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);

  const [customerAccounts, setCustomerAccounts] = useState<CustomerAccountAdminView[]>(
    INITIAL_ADMIN_CUSTOMER_ACCOUNTS
  );

  useEffect(() => {
    // Initialize & seed Firestore if needed, then subscribe to real-time updates
    seedFirestoreIfEmpty();

    const unsubAuth = subscribeToAuthState((user) => {
      if (user) {
        setCurrentUser(user);
        setIsAuthenticated(true);
        if (user.id === 'FUdBXxrHtxXwCC7cDTkD9suhlzt2' || user.role === 'admin') {
          setActiveTab('admin');
        } else {
          setActiveTab('portfolio');
        }
      } else {
        setCurrentUser(null);
        setIsAuthenticated(false);
      }
      setAuthLoading(false);
    });

    const unsubCust = subscribeCustomers((data) => {
      const list = data && data.length > 0 ? data : INITIAL_ADMIN_CUSTOMER_ACCOUNTS;
      const zeroedCust = list.map((c) => ({ ...c, aum: 0 }));
      setCustomerAccounts(zeroedCust);
    });
    const unsubHold = subscribeHoldings((data) => {
      const list = data && data.length > 0 ? data : INITIAL_HOLDINGS;
      const zeroedList = list.map((h) => ({
        ...h,
        shares: 0,
        totalValue: 0,
        unrealizedGainLoss: 0,
        unrealizedGainLossPercent: 0,
        allocationPercent: 0,
      }));
      setHoldings(zeroedList);
    });
    const unsubOrders = subscribeTradeOrders((data) => {
      setOrders(data || []);
    });
    const unsubBots = subscribeTradingBots((data) => {
      if (data && data.length > 0) setBots(data);
    });

    return () => {
      unsubAuth();
      unsubCust();
      unsubHold();
      unsubOrders();
      unsubBots();
    };
  }, []);

  const handleRegisterCustomer = (newCustomer: CustomerAccountAdminView) => {
    setCustomerAccounts((prev) => [newCustomer, ...prev]);
    saveCustomerToFirestore(newCustomer).catch((err) =>
      console.error('Failed to save customer to Firestore:', err)
    );
  };

  const handleCancelOrder = (orderId: string) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder) return;

    // Mark as cancelled
    setOrders((prevOrders) =>
      prevOrders.map((o) => (o.id === orderId ? { ...o, status: 'CANCELLED' } : o))
    );

    // Refund cash balance if BUY order
    const orderSide = (targetOrder as any).side || targetOrder.type;
    if (orderSide === 'BUY') {
      const refundAmount =
        targetOrder.totalAmount ||
        (targetOrder as any).totalCost ||
        targetOrder.shares * targetOrder.price ||
        0;
      if (refundAmount > 0) {
        setCashBalance((prev) => prev + refundAmount);
      }
    }

    const updatedOrder: TradeOrder = { ...targetOrder, status: 'CANCELLED' };
    saveTradeOrderToFirestore(updatedOrder).catch((err) =>
      console.error('Failed to update cancelled order in Firestore:', err)
    );
  };

  const handleCancelLastOrder = () => {
    const activeOrders = orders.filter((o) => o.status !== 'CANCELLED');
    if (activeOrders.length === 0) {
      if (orders.length > 0) {
        handleCancelOrder(orders[0].id);
      }
      return;
    }
    handleCancelOrder(activeOrders[0].id);
  };

  const handleZeroAllAssets = () => {
    setCashBalance(0);
    const zeroedHoldings = holdings.map((h) => ({
      ...h,
      shares: 0,
      totalValue: 0,
      unrealizedGainLoss: 0,
      unrealizedGainLossPercent: 0,
      allocationPercent: 0,
    }));
    setHoldings(zeroedHoldings);
    zeroedHoldings.forEach((h) => {
      saveHoldingToFirestore(h).catch((err) =>
        console.error('Failed to save zeroed holding to Firestore:', err)
      );
    });
    setCustomerAccounts((prev) =>
      prev.map((c) => ({ ...c, aum: 0, activeBotsCount: 0 }))
    );
  };
  const [vaultLocked, setVaultLocked] = useState<boolean>(false);
  const [paperTrading, setPaperTrading] = useState<boolean>(false);
  const [systemMaintenance, setSystemMaintenance] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Modals & Drawers
  const [tradeModalOpen, setTradeModalOpen] = useState<boolean>(false);
  const [depositModalOpen, setDepositModalOpen] = useState<boolean>(false);
  const [selectedTradeAsset, setSelectedTradeAsset] = useState<AssetHolding | undefined>(undefined);
  const [selectedAnalyticsSymbol, setSelectedAnalyticsSymbol] = useState<string>('NVDA');
  const [aiDrawerOpen, setAiDrawerOpen] = useState<boolean>(false);

  // Real-time market tick generator simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setTickers((prevTickers) =>
        prevTickers.map((t) => {
          const deltaPercent = (Math.random() - 0.49) * 0.4; // slight fluctuation
          const newPrice = Math.max(1, t.price * (1 + deltaPercent / 100));
          const newChange = t.change24h + deltaPercent * 0.1;
          return {
            ...t,
            price: parseFloat(newPrice.toFixed(2)),
            change24h: parseFloat(newChange.toFixed(2)),
          };
        })
      );
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  // Update holdings current price when tickers update
  useEffect(() => {
    setHoldings((prevHoldings) =>
      prevHoldings.map((h) => {
        const matchingTicker = tickers.find((t) => t.symbol === h.symbol);
        if (matchingTicker) {
          const costBasis = h.shares * h.avgBuyPrice;
          const newTotal = h.shares * matchingTicker.price;
          const unrealized = newTotal - costBasis;
          const unrealizedPct = costBasis > 0 ? (unrealized / costBasis) * 100 : 0;
          return {
            ...h,
            currentPrice: matchingTicker.price,
            change24h: matchingTicker.change24h,
            totalValue: isNaN(newTotal) ? 0 : parseFloat(newTotal.toFixed(2)),
            unrealizedGainLoss: isNaN(unrealized) ? 0 : parseFloat(unrealized.toFixed(2)),
            unrealizedGainLossPercent: isNaN(unrealizedPct) ? 0 : parseFloat(unrealizedPct.toFixed(2)),
          };
        }
        return h;
      })
    );
  }, [tickers]);

  useEffect(() => {
    if (currentUser) {
      setUserProfile((prev) => ({
        ...prev,
        id: currentUser.id || prev.id,
        name: currentUser.name || prev.name || 'Valued Investor',
        email: currentUser.email || prev.email,
        investorStatus: currentUser.role === 'admin' ? 'ACCREDITED INSTITUTIONAL' : 'ACCREDITED INVESTOR',
      }));
    }
  }, [currentUser]);

  const triggerManualSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setConnectedDevices((prev) =>
        prev.map((d) => ({
          ...d,
          lastSync: 'Just now',
          syncStatus: 'SYNCED',
        }))
      );
    }, 1200);
  };

  const handleOpenTradeModal = (holding?: AssetHolding) => {
    setSelectedTradeAsset(holding);
    setTradeModalOpen(true);
  };

  const handleOpenTradeModalSymbol = (symbol: string) => {
    const matchingHolding = holdings.find((h) => h.symbol === symbol);
    setSelectedTradeAsset(matchingHolding);
    setTradeModalOpen(true);
  };

  const handleUserLogin = (newUser: AuthUser) => {
    setCurrentUser(newUser);
    setIsAuthenticated(true);
    if (activeTab === 'admin' && newUser.role !== 'admin') {
      setActiveTab('portfolio');
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.warn('Logout error:', err);
    }
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  const holdingsValue = holdings.reduce((sum, h) => sum + h.totalValue, 0);
  const totalPortfolioValue = holdingsValue + cashBalance;
  const dayChangeAmount = holdings.reduce((sum, h) => sum + (h.totalValue * (h.change24h / 100)), 0);
  const dayChangePercent = holdingsValue > 0 ? (dayChangeAmount / holdingsValue) * 100 : 0;

  const renderAppTabContent = () => {
    if (vaultLocked) {
      return (
        <div className="bg-white border border-rose-200 rounded-2xl p-8 sm:p-12 text-center max-w-lg mx-auto my-8 space-y-4 shadow-lg">
          <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto border border-rose-200">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 002-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-slate-900">Client Storage Vault Locked</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Your portfolio balances, trading keys, and tax records are encrypted with AES-256-GCM zero-knowledge client keys. Unlock your vault from the top bar to resume.
          </p>
          <button
            id="unlock-vault-center-btn"
            onClick={() => setVaultLocked(false)}
            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow-md shadow-emerald-600/20 transition-all"
          >
            Unlock Encrypted Vault
          </button>
        </div>
      );
    }

    return (
      <>
        {activeTab === 'portfolio' && (
          <PortfolioDashboard
            holdings={holdings}
            cashBalance={cashBalance}
            userProfile={userProfile}
            orders={orders}
            onOpenTradeModal={handleOpenTradeModal}
            onOpenAiAdvisor={() => setAiDrawerOpen(true)}
            onOpenDepositModal={() => setDepositModalOpen(true)}
            onCancelOrder={handleCancelOrder}
            onCancelLastOrder={handleCancelLastOrder}
            onZeroAllAssets={handleZeroAllAssets}
          />
        )}

        {activeTab === 'analytics' && (
          <RealTimeAnalytics
            tickers={tickers}
            selectedSymbol={selectedAnalyticsSymbol}
            setSelectedSymbol={setSelectedAnalyticsSymbol}
            onOpenTradeModalSymbol={handleOpenTradeModalSymbol}
          />
        )}

        {activeTab === 'tax' && (
          <TaxReporting
            taxLots={taxLots}
            userProfile={userProfile}
            onOpenAiTaxAdvisor={() => setAiDrawerOpen(true)}
          />
        )}

        {activeTab === 'security' && (
          <UserSecurity
            securitySettings={securitySettings}
            setSecuritySettings={setSecuritySettings}
            auditLogs={auditLogs}
            connectedDevices={connectedDevices}
            setConnectedDevices={setConnectedDevices}
            vaultLocked={vaultLocked}
            setVaultLocked={setVaultLocked}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileManagement
            userProfile={userProfile}
            setUserProfile={setUserProfile}
          />
        )}

        {activeTab === 'sync' && (
          <CrossPlatformSync
            connectedDevices={connectedDevices}
            isSyncing={isSyncing}
            triggerManualSync={triggerManualSync}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboard
            currentUser={currentUser}
            onSwitchToClientView={() => setActiveTab('portfolio')}
          />
        )}
      </>
    );
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-[#2BB3A3] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-bold text-slate-600 tracking-wide uppercase">Initializing Secure Session...</p>
      </div>
    );
  }

  if (!isAuthenticated || !currentUser) {
    return (
      <LoginPage
        onLogin={handleUserLogin}
        onRegisterCustomer={handleRegisterCustomer}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF8F3] via-[#F3F7FE] to-[#E4F0FF] text-slate-900 font-sans antialiased selection:bg-blue-600 selection:text-white">
      {/* Top Main Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        vaultLocked={vaultLocked}
        setVaultLocked={setVaultLocked}
        isSyncing={isSyncing}
        triggerManualSync={triggerManualSync}
        onOpenAiAdvisor={() => setAiDrawerOpen(true)}
        paperTrading={paperTrading}
        setPaperTrading={setPaperTrading}
        currentUser={currentUser}
        onOpenAuthModal={handleOpenAuthModal}
        onLogout={handleLogout}
        systemMaintenance={systemMaintenance}
      />

      {/* Main Container */}
      <main className="w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <ProtectedRoute
            currentUser={currentUser}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          >
            {renderAppTabContent()}
          </ProtectedRoute>
        </div>
      </main>

      {/* Instant Trade Order Modal */}
      <TradeModal
        isOpen={tradeModalOpen}
        onClose={() => setTradeModalOpen(false)}
        selectedAsset={selectedTradeAsset}
        tickers={tickers}
        cashBalance={cashBalance}
        setCashBalance={setCashBalance}
        holdings={holdings}
        setHoldings={setHoldings}
        orders={orders}
        setOrders={setOrders}
        paperTrading={paperTrading}
      />

      {/* AI Advisor Slide-Over Drawer */}
      <AiAdvisorDrawer
        isOpen={aiDrawerOpen}
        onClose={() => setAiDrawerOpen(false)}
        holdings={holdings}
        userProfile={userProfile}
      />

      {/* Deposit & Withdrawal Modal */}
      <DepositModal
        isOpen={depositModalOpen}
        onClose={() => setDepositModalOpen(false)}
        cashBalance={cashBalance}
        onUpdateCashBalance={setCashBalance}
      />

      {/* User Auth & Portal Switching Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        currentUser={currentUser}
        onLogin={handleUserLogin}
        onRegisterCustomer={handleRegisterCustomer}
      />
    </div>
  );
}
