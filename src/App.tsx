import { useState, useEffect } from 'react'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Home from './pages/Home'
import WalletHistory from './pages/WalletHistory'
import Invite from './pages/Invite'
import Support from './pages/Support'
import BankLink from './pages/BankLink'
import Sell from './pages/Sell'
import TradingHall from './pages/TradingHall'
import OrderList from './pages/OrderList'
import Profile from './pages/Profile'
import MyAssets from './pages/MyAssets'
import TeamList from './pages/TeamList'
import AccountDetails from './pages/AccountDetails'
import PlatformIntro from './pages/PlatformIntro'
import InterestProfile from './pages/InterestProfile'
import Deposit from './pages/Deposit'
import UserInfo from './pages/UserInfo'
import ChangePhone from './pages/ChangePhone'
import Withdraw from './pages/Withdraw'
import WithdrawHistory from './pages/WithdrawHistory'
import KYCUpload from './pages/KYCUpload'
import AdminLogin from './pages/AdminLogin'
import AdminLayout from './pages/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import UserManagement from './pages/admin/UserManagement'
import KYCVerification from './pages/admin/KYCVerification'
import FinancialManagement from './pages/admin/FinancialManagement'
import OrderManagement from './pages/admin/OrderManagement'
import AdminSettings from './pages/admin/AdminSettings'
import MarketOffers from './pages/admin/MarketOffers'
import TestPage from './pages/TestPage'
import { usersApi, type AppUser } from './lib/api'
import {
  clearAdminSession,
  clearUserSession,
  getStoredAdminToken,
  getStoredUser,
  getStoredUserToken,
  updateStoredUser,
} from './lib/session'

type Page =
  | 'login'
  | 'register'
  | 'dashboard'
  | 'home'
  | 'wallet'
  | 'invite'
  | 'support'
  | 'bank'
  | 'sell'
  | 'trading_hall'
  | 'order_list'
  | 'profile'
  | 'my_assets'
  | 'team_list'
  | 'account_details'
  | 'platform_intro'
  | 'interest_profile'
  | 'deposit'
  | 'user_info'
  | 'change_phone'
  | 'withdraw'
  | 'withdraw_history'
  | 'kyc_upload'
  | 'admin_login'
  | 'admin_panel'
  | 'test_page'

const ADMIN_PATH = '/admin'
const FRONT_PATH = '/'

const isAdminPath = (pathname: string) => pathname === ADMIN_PATH || pathname.startsWith(`${ADMIN_PATH}/`)

function resolvePageFromPath(pathname: string, hasUserSession: boolean, hasAdminSession: boolean): Page {
  if (isAdminPath(pathname)) {
    return hasAdminSession ? 'admin_panel' : 'admin_login'
  }

  return hasUserSession ? 'home' : 'login'
}

function syncBrowserPath(page: Page, mode: 'push' | 'replace' = 'replace') {
  const targetPath = page === 'admin_login' || page === 'admin_panel' ? ADMIN_PATH : FRONT_PATH

  if (window.location.pathname === targetPath) {
    return
  }

  window.history[mode === 'push' ? 'pushState' : 'replaceState']({}, '', targetPath)
}

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('login');
  const [adminPage, setAdminPage] = useState('dashboard');
  const [bankPrevPage, setBankPrevPage] = useState<'home' | 'profile'>('home');
  const [isInitialized, setIsInitialized] = useState(false);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);

  useEffect(() => {
    // Global keyboard shortcut for test panel: Ctrl+T
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 't') {
        e.preventDefault();
        setCurrentPage('test_page');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      const adminToken = getStoredAdminToken();
      const storedUser = getStoredUser();
      const userToken = getStoredUserToken();
      const hasUserSession = Boolean(storedUser && userToken)
      const hasAdminSession = Boolean(adminToken)
      const initialPage = resolvePageFromPath(window.location.pathname, hasUserSession, hasAdminSession)

      if (initialPage === 'admin_panel' || initialPage === 'admin_login') {
        setCurrentPage(initialPage)
        syncBrowserPath(initialPage, 'replace')
        setIsInitialized(true)
        return
      }

      if (storedUser && userToken) {
        try {
          const response = await usersApi.getById(storedUser.id);
          setCurrentUser(response.user);
          updateStoredUser(response.user);
          setCurrentPage('home');
          syncBrowserPath('home', 'replace')
        } catch {
          clearUserSession();
          setCurrentPage('login')
          syncBrowserPath('login', 'replace')
        }
      } else {
        setCurrentPage('login')
        syncBrowserPath('login', 'replace')
      }

      setIsInitialized(true);
    };

    void bootstrap();
  }, []);

  useEffect(() => {
    const handlePopState = async () => {
      const adminToken = getStoredAdminToken()
      const storedUser = getStoredUser()
      const userToken = getStoredUserToken()
      const nextPage = resolvePageFromPath(window.location.pathname, Boolean(storedUser && userToken), Boolean(adminToken))

      if (nextPage === 'home' && storedUser) {
        try {
          const response = await usersApi.getById(storedUser.id)
          setCurrentUser(response.user)
          updateStoredUser(response.user)
        } catch {
          clearUserSession()
          setCurrentUser(null)
          setCurrentPage('login')
          syncBrowserPath('login', 'replace')
          return
        }
      }

      setCurrentPage(nextPage)
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    if (!isInitialized) {
      return
    }

    syncBrowserPath(currentPage, 'replace')
  }, [currentPage, isInitialized])

  const handleLoginSuccess = (user: AppUser) => {
    setCurrentUser(user);
    setCurrentPage('home');
  };

  const handleLogout = () => {
    clearUserSession();
    setCurrentUser(null);
    setCurrentPage('login');
  };

  if (!isInitialized) return null;

  return (
    <div className="min-h-screen">
      {currentPage === 'login' && (
        <Login 
          onNavigateToRegister={() => setCurrentPage('register')} 
          onLoginSuccess={handleLoginSuccess}
          onNavigateToAdminLogin={() => setCurrentPage('admin_login')}
        />
      )}

      {currentPage === 'register' && (
        <Register
          onNavigateToLogin={() => setCurrentPage('login')}
          onRegisterSuccess={handleLoginSuccess}
        />
      )}

      {currentPage === 'dashboard' && (
        <Dashboard onLogout={handleLogout} />
      )}

      {currentPage === 'home' && (
        <Home 
          onNavigateToWallet={() => setCurrentPage('wallet')} 
          onNavigateToInvite={() => setCurrentPage('invite')}
          onNavigateToSupport={() => setCurrentPage('support')}
          onNavigateToBank={() => { setBankPrevPage('home'); setCurrentPage('bank'); }}
          onNavigateToSell={() => setCurrentPage('sell')}
          onNavigateToTradingHall={() => setCurrentPage('trading_hall')}
          onNavigateToOrderList={() => setCurrentPage('order_list')}
          onNavigateToProfile={() => setCurrentPage('profile')}
          onLogout={handleLogout}
        />
      )}

      {currentPage === 'wallet' && (
        <WalletHistory onBack={() => setCurrentPage('home')} />
      )}

      {currentPage === 'invite' && (
        <Invite onBack={() => setCurrentPage('home')} />
      )}

      {currentPage === 'support' && (
        <Support onBack={() => setCurrentPage('home')} />
      )}

      {currentPage === 'bank' && (
        <BankLink onBack={() => setCurrentPage(bankPrevPage)} />
      )}

      {currentPage === 'sell' && (
        <Sell onBack={() => setCurrentPage('home')} />
      )}

      {currentPage === 'trading_hall' && (
        <TradingHall 
          onNavigateToHome={() => setCurrentPage('home')} 
          onNavigateToOrderList={() => setCurrentPage('order_list')}
          onNavigateToProfile={() => setCurrentPage('profile')}
          onNavigateToDeposit={() => setCurrentPage('deposit')}
          onNavigateToWithdraw={() => setCurrentPage('withdraw')}
          onNavigateToKYCUpload={() => setCurrentPage('kyc_upload')}
          onLogout={handleLogout}
          currentUser={currentUser}
        />
      )}

      {currentPage === 'order_list' && (
        <OrderList 
          onNavigateToHome={() => setCurrentPage('home')}
          onNavigateToTradingHall={() => setCurrentPage('trading_hall')}
          onNavigateToProfile={() => setCurrentPage('profile')}
          onLogout={handleLogout}
        />
      )}

      {currentPage === 'profile' && (
        <Profile 
          onNavigateToHome={() => setCurrentPage('home')}
          onNavigateToTradingHall={() => setCurrentPage('trading_hall')}
          onNavigateToOrderList={() => setCurrentPage('order_list')}
          onNavigateToMyAssets={() => setCurrentPage('my_assets')}
          onNavigateToTeamList={() => setCurrentPage('team_list')}
          onNavigateToBank={() => { setBankPrevPage('profile'); setCurrentPage('bank'); }}
          onNavigateToAccountDetails={() => setCurrentPage('account_details')}
          onNavigateToPlatformIntro={() => setCurrentPage('platform_intro')}
          onNavigateToInterestProfile={() => setCurrentPage('interest_profile')}
          onNavigateToDeposit={() => setCurrentPage('deposit')}
          onNavigateToWithdraw={() => setCurrentPage('withdraw')}
          onNavigateToUserInfo={() => setCurrentPage('user_info')}
          onLogout={handleLogout}
          currentUser={currentUser}
        />
      )}

      {currentPage === 'my_assets' && (
        <MyAssets onBack={() => setCurrentPage('profile')} />
      )}

      {currentPage === 'team_list' && (
        <TeamList onBack={() => setCurrentPage('profile')} onNavigateToInvite={() => setCurrentPage('invite')} />
      )}

      {currentPage === 'account_details' && (
        <AccountDetails onBack={() => setCurrentPage('profile')} />
      )}

      {currentPage === 'platform_intro' && (
        <PlatformIntro onBack={() => setCurrentPage('profile')} />
      )}

      {currentPage === 'interest_profile' && (
        <InterestProfile onBack={() => setCurrentPage('profile')} />
      )}

      {currentPage === 'deposit' && (
        <Deposit onBack={() => setCurrentPage('profile')} />
      )}

      {currentPage === 'user_info' && (
        <UserInfo 
          onBack={() => setCurrentPage('profile')} 
          onNavigateToChangePhone={() => setCurrentPage('change_phone')}
          currentUser={currentUser}
        />
      )}

      {currentPage === 'change_phone' && (
         <ChangePhone 
           onBack={() => setCurrentPage('user_info')} 
           onSuccess={(newPhone) => {
             console.log('Phone changed to:', newPhone);
             // In a real app, update user state here
           }}
         />
       )}

       {currentPage === 'withdraw' && (
         <Withdraw 
           onBack={() => setCurrentPage('profile')} 
           onNavigateToWithdrawHistory={() => setCurrentPage('withdraw_history')}
           vndBalance={(currentUser?.balance ?? 300) * 2700}
         />
       )}

       {currentPage === 'withdraw_history' && (
         <WithdrawHistory onBack={() => setCurrentPage('withdraw')} />
       )}

        {currentPage === 'kyc_upload' && (
          <KYCUpload
            onBack={() => setCurrentPage('trading_hall')}
            onSuccess={(user) => {
              if (user) {
                setCurrentUser(user);
              }
            }}
          />
        )}

        {currentPage === 'admin_login' && (
          <AdminLogin 
            onLoginSuccess={() => setCurrentPage('admin_panel')}
          />
        )}

        {currentPage === 'admin_panel' && (
          <AdminLayout 
            currentPage={adminPage}
            onNavigate={(page) => setAdminPage(page)}
            onLogout={() => {
              clearAdminSession();
              setCurrentPage('admin_login');
            }}
          >
            {adminPage === 'dashboard' && <AdminDashboard />}
            {adminPage === 'users' && <UserManagement />}
            {adminPage === 'kyc' && <KYCVerification />}
            {adminPage === 'wallet' && <FinancialManagement />}
            {adminPage === 'orders' && <OrderManagement />}
            {adminPage === 'market_offers' && <MarketOffers />}
            {adminPage === 'settings' && <AdminSettings />}
          </AdminLayout>
        )}

        {currentPage === 'test_page' && (
          <TestPage onBack={() => setCurrentPage('login')} />
        )}
      </div>
  )
}

export default App
