'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, X, ArrowLeftRight } from 'lucide-react';
import { useTransactions, transactionAnimations } from '../context/TransactionContext';
import { toast } from '../hooks/useToast';

export default function TransactionPanelDemo() {
  const {
    state: { approvedTransactions, unapprovedTransactions },
    moveToUnapproved,
    moveToApproved,
    getTotalAmount
  } = useTransactions();

  const handleUnapprove = (transaction: any) => {
    moveToUnapproved(transaction);
    toast.success('Transaction moved to Client Query');
  };

  const handleApprove = (transaction: any) => {
    moveToApproved(transaction);
    toast.success('Transaction approved');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6">
      {/* Approved Transactions Panel */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden"
      >
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Approved Transactions
            </h3>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <motion.div 
                  key={approvedTransactions.length}
                  initial={{ scale: 1.2, color: '#10B981' }}
                  animate={{ scale: 1, color: '#10B981' }}
                  transition={{ duration: 0.3 }}
                  className="text-lg font-bold text-green-500"
                >
                  {approvedTransactions.length}
                </motion.div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Count</div>
              </div>
              <div className="text-center">
                <motion.div
                  key={getTotalAmount(approvedTransactions)}
                  initial={{ scale: 1.1 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="text-lg font-bold text-green-600 dark:text-green-400"
                >
                  {formatCurrency(getTotalAmount(approvedTransactions))}
                </motion.div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Total</div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto">
          <AnimatePresence mode="popLayout">
            {approvedTransactions.map((transaction) => (
              <motion.div
                key={transaction.id}
                variants={transactionAnimations}
                initial="initial"
                animate="animate"
                exit="exit"
                layout
                className="p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {transaction.description}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {transaction.date} • {transaction.charter}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                      {formatCurrency(transaction.amount)}
                    </span>
                    <motion.button
                      onClick={() => handleUnapprove(transaction)}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200"
                      title="Unapprove Transaction"
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {approvedTransactions.length === 0 && (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No approved transactions
              </p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Unapproved Transactions Panel */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden"
      >
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Client Query Table
            </h3>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <motion.div 
                  key={unapprovedTransactions.length}
                  initial={{ scale: 1.2, color: '#F59E0B' }}
                  animate={{ scale: 1, color: '#F59E0B' }}
                  transition={{ duration: 0.3 }}
                  className="text-lg font-bold text-orange-500"
                >
                  {unapprovedTransactions.length}
                </motion.div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Pending</div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto">
          <AnimatePresence mode="popLayout">
            {unapprovedTransactions.map((transaction) => (
              <motion.div
                key={`unapproved-${transaction.id}`}
                variants={transactionAnimations}
                initial="moveToUnapproved.initial"
                animate="moveToUnapproved.animate"
                exit="exit"
                layout
                className="p-4 border-b border-gray-100 dark:border-gray-700 bg-orange-50/30 dark:bg-orange-900/10 hover:bg-orange-100/50 dark:hover:bg-orange-800/20 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {transaction.description}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {transaction.date} • {transaction.charter}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                      {formatCurrency(transaction.amount)}
                    </span>
                    <motion.button
                      onClick={() => handleApprove(transaction)}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className="p-1.5 rounded-lg text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 transition-all duration-200"
                      title="Approve Transaction"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {unapprovedTransactions.length === 0 && (
            <div className="text-center py-8">
              <ArrowLeftRight className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No transactions pending review
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}