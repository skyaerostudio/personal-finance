import React, { useState } from 'react';
import { FinanceProvider } from './context/FinanceContext';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { AccountManager } from './components/AccountManager';
import { SundayAuditWizard } from './components/SundayAuditWizard';
import { TransactionModal } from './components/TransactionModal';
import { ExcelUploadModal } from './components/ExcelUploadModal';
import { PaydayWizardModal } from './components/PaydayWizardModal';
import { AuthLockScreen } from './components/AuthLockScreen';
import { AccountId } from './types/finance';

export const AppContent: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('wealth_hub_authenticated') === 'true';
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'accounts' | 'audit'>('dashboard');
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState<boolean>(false);
  const [defaultTxType, setDefaultTxType] = useState<string>('expense');
  const [isExcelModalOpen, setIsExcelModalOpen] = useState<boolean>(false);
  const [isPaydayWizardOpen, setIsPaydayWizardOpen] = useState<boolean>(false);
  const [selectedAccountId, setSelectedAccountId] = useState<AccountId | null>(null);

  const handleLock = () => {
    sessionStorage.removeItem('wealth_hub_authenticated');
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <AuthLockScreen onUnlock={() => setIsAuthenticated(true)} />;
  }

  const handleOpenTransactionModal = (type: string = 'expense') => {
    setDefaultTxType(type);
    setIsTransactionModalOpen(true);
  };

  const handleOpenAccountEdit = (accountId: AccountId) => {
    setSelectedAccountId(accountId);
    setActiveTab('accounts');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenTransactionModal={() => handleOpenTransactionModal('expense')}
        onOpenExcelModal={() => setIsExcelModalOpen(true)}
        onLockApp={handleLock}
        onOpenPaydayWizard={() => setIsPaydayWizardOpen(true)}
      />

      <main className="grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <Dashboard
            onOpenTransactionModal={handleOpenTransactionModal}
            onOpenExcelModal={() => setIsExcelModalOpen(true)}
            onOpenAccountEdit={handleOpenAccountEdit}
            onStartSundayAudit={() => setActiveTab('audit')}
            onOpenPaydayWizard={() => setIsPaydayWizardOpen(true)}
          />
        )}

        {activeTab === 'accounts' && (
          <AccountManager
            selectedAccountId={selectedAccountId}
            onCloseSelect={() => setSelectedAccountId(null)}
          />
        )}

        {activeTab === 'audit' && (
          <SundayAuditWizard onComplete={() => setActiveTab('dashboard')} />
        )}
      </main>

      {/* Modals */}
      <TransactionModal
        isOpen={isTransactionModalOpen}
        onClose={() => setIsTransactionModalOpen(false)}
        defaultType={defaultTxType}
      />

      <ExcelUploadModal
        isOpen={isExcelModalOpen}
        onClose={() => setIsExcelModalOpen(false)}
      />

      <PaydayWizardModal
        isOpen={isPaydayWizardOpen}
        onClose={() => setIsPaydayWizardOpen(false)}
      />
    </div>
  );
};

export function App() {
  return (
    <FinanceProvider>
      <AppContent />
    </FinanceProvider>
  );
}

export default App;
