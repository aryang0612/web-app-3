import type { Metadata } from 'next'
import './globals.css'
import AccruedAssistant from '../components/AccruedAssistant'
import ClientLayout from '../components/ClientLayout'
import StorageIndicator from '../components/StorageIndicator'
import NetworkStatusBar from '../components/NetworkStatusBar'
import SessionRouter from '../components/SessionRouter'
import { FinancialDataProvider } from '../context/FinancialDataContext'
import { AuthProvider } from '../context/AuthContext'
import { ThemeProvider } from '../context/ThemeContext'
import { NetworkErrorProvider } from '../context/NetworkErrorContext'
import { ClientProvider } from '../context/ClientContext'
import { TransactionProvider } from '../context/TransactionContext'
import GlobalKeyboardShortcuts from '../components/GlobalKeyboardShortcuts'

export const metadata: Metadata = {
  title: 'Accrued - Canadian Bookkeeping Automation',
  description: 'AI-powered bank statement processing and categorization for Canadian businesses. Automate your bookkeeping with CRA-compliant export formats.',
  keywords: 'bookkeeping, accounting, AI, Canada, CRA, bank statements, Xero, QuickBooks',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning={true}>
        <ThemeProvider>
          <AuthProvider>
            <NetworkErrorProvider>
              <ClientProvider>
                <TransactionProvider>
                  <FinancialDataProvider>
                  <ClientLayout>
                    <SessionRouter>
                      {children}
                    </SessionRouter>
                    <AccruedAssistant />
                    <StorageIndicator />
                    <NetworkStatusBar />
                    <GlobalKeyboardShortcuts />
                  </ClientLayout>
                  </FinancialDataProvider>
                </TransactionProvider>
              </ClientProvider>
            </NetworkErrorProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
} 