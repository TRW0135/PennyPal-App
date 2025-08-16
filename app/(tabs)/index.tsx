import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { PennyPalMascot } from '@/components/PennyPalMascot';
import { BudgetProgressBar } from '@/components/BudgetProgressBar';
import { QuickSetupModal } from '@/components/QuickSetupModal';
import { getBudgetData, saveBudgetData, getExpenses, getIncome, deleteExpense, deleteIncome } from '@/utils/storage';
import { calculateBudgetStatus, calculateIncomeProgress } from '@/utils/budgetCalculations';
import { Settings, Plus, TrendingUp, Trash2, ChevronLeft, ChevronRight, Eye } from 'lucide-react-native';

export default function Dashboard() {
  const [budgetData, setBudgetData] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [income, setIncome] = useState([]);
  const [showSetup, setShowSetup] = useState(false);
  const [budgetStatus, setBudgetStatus] = useState([]);
  const [incomeProgress, setIncomeProgress] = useState({ totalEarned: 0, targetIncome: 0, percentage: 0 });
  const [showAllExpenses, setShowAllExpenses] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const ITEMS_PER_PAGE = 8;

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // Reload data when the tab is focused to ensure fresh expense data
    const unsubscribe = () => {
      loadData();
    };
    return unsubscribe;
  }, []);

  const loadData = async () => {
    const budget = await getBudgetData();
    const expenseList = await getExpenses();
    const incomeList = await getIncome();
    
    if (!budget || !budget.monthlyIncome) {
      setShowSetup(true);
    } else {
      setBudgetData(budget);
      setExpenses(expenseList);
      setIncome(incomeList);
      setBudgetStatus(calculateBudgetStatus(budget, expenseList));
      setIncomeProgress(calculateIncomeProgress(budget, incomeList));
    }
  };

  const handleSetupComplete = async (newBudgetData) => {
    await saveBudgetData(newBudgetData);
    setBudgetData(newBudgetData);
    setShowSetup(false);
    setBudgetStatus(calculateBudgetStatus(newBudgetData, expenses));
    setIncomeProgress(calculateIncomeProgress(newBudgetData, income));
  };

  const getMascotMessage = () => {
    if (!budgetStatus.length) return "Let's set up your budget!";
    
    const overBudgetCategories = budgetStatus.filter(cat => cat.percentage > 100);
    const nearLimitCategories = budgetStatus.filter(cat => cat.percentage > 80 && cat.percentage <= 100);
    
    if (overBudgetCategories.length > 0) {
      return `Oops! You're over budget in ${overBudgetCategories[0].name}. Let's get back on track! 💪`;
    } else if (nearLimitCategories.length > 0) {
      return `You're at ${Math.round(nearLimitCategories[0].percentage)}% of your ${nearLimitCategories[0].name} budget. Almost there! 🎯`;
    } else {
      return "You're doing great with your budget! Keep up the awesome work! 🌟";
    }
  };

  if (showSetup) {
    return (
      <QuickSetupModal
        visible={showSetup}
        onComplete={handleSetupComplete}
        onClose={() => setShowSetup(false)}
      />
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello there! 👋</Text>
          <Text style={styles.subtitle}>Let's check your budget</Text>
        </View>
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={() => setShowSetup(true)}
        >
          <Settings size={24} color="#6B7280" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Mascot Section */}
        <View style={styles.mascotSection}>
          <PennyPalMascot 
            message={getMascotMessage()}
            mood={budgetStatus.some(cat => cat.percentage > 100) ? 'worried' : 'happy'}
          />
        </View>

        {/* Budget Overview */}
        {budgetData && (
          <View style={styles.budgetOverview}>
            <Text style={styles.sectionTitle}>Monthly Budget</Text>
            <Text style={styles.incomeAmount}>
              ${budgetData.monthlyIncome?.toLocaleString()}
            </Text>
            
            {/* Income Progress */}
            <View style={styles.incomeProgressSection}>
              <View style={styles.incomeProgressHeader}>
                <TrendingUp size={20} color="#10B981" />
                <Text style={styles.incomeProgressTitle}>Income Progress</Text>
              </View>
              <View style={styles.incomeProgressBar}>
                <View 
                  style={[
                    styles.incomeProgressFill,
                    { width: `${Math.min(incomeProgress.percentage, 100)}%` }
                  ]}
                />
              </View>
              <View style={styles.incomeProgressText}>
                <Text style={styles.incomeEarned}>
                  ${incomeProgress.totalEarned.toLocaleString()} earned
                </Text>
                <Text style={styles.incomePercentage}>
                  {Math.round(incomeProgress.percentage)}%
                </Text>
              </View>
            </View>

            {/* Budget Categories */}
            <View style={styles.progressContainer}>
              {budgetStatus.map((category, index) => (
                <BudgetProgressBar
                  key={index}
                  category={category.name}
                  spent={category.spent}
                  budget={category.budget}
                  percentage={category.percentage}
                />
              ))}
            </View>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <TouchableOpacity
            style={styles.addTransactionButton}
            onPress={() => router.push('/add-transaction')}
          >
            <Plus size={24} color="#FFFFFF" />
            <Text style={styles.addTransactionButtonText}>Add Transaction</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Expenses */}
        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {(() => {
            // Combine and sort expenses and income by date
            const allActivity = [
              ...expenses.map(expense => ({ ...expense, type: 'expense' })),
              ...income.map(inc => ({ ...inc, type: 'income' }))
            ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            
            const recentActivity = allActivity.slice(0, 5);
            
            if (recentActivity.length === 0) {
              return <Text style={styles.emptyText}>No activity yet. Add your first expense or income!</Text>;
            }
            
            return recentActivity.map((item, index) => (
              <View key={`${item.type}-${item.id}-${index}`} style={styles.expenseItem}>
                <View style={styles.expenseInfo}>
                  <Text style={styles.expenseCategory}>
                    {item.type === 'expense' ? item.category : 'Income'}
                  </Text>
                  <Text style={styles.expenseNote}>
                    {item.notes || new Date(item.date).toLocaleDateString()}
                  </Text>
                </View>
                <Text style={item.type === 'expense' ? styles.expenseAmount : styles.incomeAmountPositive}>
                  {item.type === 'expense' ? '-' : '+'}${item.amount.toFixed(2)}
                </Text>
              </View>
            ));
          })()}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  settingsButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  mascotSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  budgetOverview: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  incomeAmount: {
    fontSize: 32,
    fontWeight: '700',
    color: '#10B981',
    textAlign: 'center',
    marginBottom: 24,
  },
  incomeProgressSection: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  incomeProgressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  incomeProgressTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  incomeProgressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  incomeProgressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  incomeProgressText: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  incomeEarned: {
    fontSize: 14,
    color: '#6B7280',
  },
  incomePercentage: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
  },
  progressContainer: {
    gap: 16,
  },
  quickActions: {
    marginHorizontal: 16,
    marginTop: 16,
  },
  addTransactionButton: {
    backgroundColor: '#10B981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  addTransactionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  recentSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 32,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
  },
  expenseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  expenseInfo: {
    flex: 1,
  },
  expenseActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  expenseCategory: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  expenseNote: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  expenseAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
  },
  incomeAmountPositive: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10B981',
  },
  deleteButton: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: '#FEE2E2',
  },
  emptyText: {
    textAlign: 'center',
    color: '#6B7280',
    fontSize: 16,
    padding: 20,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 16,
  },
  activityCount: {
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  countText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  activityList: {
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    maxHeight: 400,
  },
  modalExpenseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalExpenseInfo: {
    flex: 1,
  },
  modalExpenseActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modalExpenseCategory: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  modalExpenseNote: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  modalExpenseDate: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  modalExpenseAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
  },
  modalIncomeAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10B981',
  },
  modalDeleteButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    marginBottom: 32,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  paginationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
  },
  paginationButtonDisabled: {
    backgroundColor: '#F3F4F6',
  },
  paginationText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  paginationTextDisabled: {
    color: '#D1D5DB',
  },
  pageIndicator: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  pageText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  overlayContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  confirmModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    maxWidth: 320,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  confirmMessage: {
    fontSize: 16,
    color: '#374151',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 22,
  },
  confirmWarning: {
    fontSize: 14,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 24,
  },
  confirmButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  deleteConfirmButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    alignItems: 'center',
  },
  deleteConfirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  successToast: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  successText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10B981',
    textAlign: 'center',
  },
});