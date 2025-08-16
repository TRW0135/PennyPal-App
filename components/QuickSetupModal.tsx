import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
} from 'react-native';
import { EXPENSE_CATEGORIES } from '@/utils/constants';
import { DollarSign, X } from 'lucide-react-native';

interface QuickSetupModalProps {
  visible: boolean;
  onComplete: (budgetData: any) => void;
  onClose: () => void;
}

export function QuickSetupModal({ visible, onComplete, onClose }: QuickSetupModalProps) {
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [useCustomBudget, setUseCustomBudget] = useState(false);
  const [categories, setCategories] = useState(
    EXPENSE_CATEGORIES.map(cat => ({
      ...cat,
      budget: 0,
      percentage: cat.defaultPercentage || 0,
    }))
  );

  const handleIncomeChange = (income: string) => {
    setMonthlyIncome(income);
    if (!useCustomBudget && income) {
      const incomeValue = parseFloat(income);
      const updatedCategories = categories.map(cat => ({
        ...cat,
        budget: (incomeValue * cat.percentage) / 100,
      }));
      setCategories(updatedCategories);
    }
  };

  const handleCategoryBudgetChange = (categoryId: string, budget: string) => {
    const updatedCategories = categories.map(cat => 
      cat.id === categoryId 
        ? { ...cat, budget: parseFloat(budget) || 0 }
        : cat
    );
    setCategories(updatedCategories);
  };

  const handleComplete = () => {
    if (!monthlyIncome) {
      Alert.alert('Error', 'Please enter your monthly income');
      return;
    }

    const budgetData = {
      monthlyIncome: parseFloat(monthlyIncome),
      categories: categories.filter(cat => cat.budget > 0),
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
    };

    onComplete(budgetData);
  };

  const totalBudget = categories.reduce((sum, cat) => sum + cat.budget, 0);
  const incomeValue = parseFloat(monthlyIncome) || 0;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Budget Setup</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <X size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Welcome Message */}
          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeEmoji}>💰</Text>
            <Text style={styles.welcomeTitle}>Welcome to Penny Pal!</Text>
            <Text style={styles.welcomeText}>
              Let's set up your budget using the 50/30/20 rule to help you manage your finances effectively.
            </Text>
          </View>

          {/* Income Input */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Monthly After-Tax Income</Text>
            <View style={styles.incomeContainer}>
              <DollarSign size={24} color="#6B7280" />
              <TextInput
                style={styles.incomeInput}
                value={monthlyIncome}
                onChangeText={handleIncomeChange}
                placeholder="Enter your monthly income"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          </View>

          {/* Budget Method */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Budget Method</Text>
            <View style={styles.methodButtons}>
              <TouchableOpacity
                style={[
                  styles.methodButton,
                  !useCustomBudget && styles.methodButtonActive
                ]}
                onPress={() => {
                  setUseCustomBudget(false);
                  handleIncomeChange(monthlyIncome);
                }}
              >
                <Text style={[
                  styles.methodButtonText,
                  !useCustomBudget && styles.methodButtonTextActive
                ]}>
                  50/30/20 Rule
                </Text>
                <Text style={styles.methodDescription}>
                  Automatically allocate your budget
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.methodButton,
                  useCustomBudget && styles.methodButtonActive
                ]}
                onPress={() => setUseCustomBudget(true)}
              >
                <Text style={[
                  styles.methodButtonText,
                  useCustomBudget && styles.methodButtonTextActive
                ]}>
                  Custom Budget
                </Text>
                <Text style={styles.methodDescription}>
                  Set your own amounts
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Categories */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Budget Categories</Text>
            <View style={styles.categoriesList}>
              {categories.map((category) => (
                <View key={category.id} style={styles.categoryItem}>
                  <View style={styles.categoryHeader}>
                    <Text style={styles.categoryIcon}>{category.icon}</Text>
                    <View style={styles.categoryInfo}>
                      <Text style={styles.categoryName}>{category.name}</Text>
                      <Text style={styles.categoryType}>{category.type}</Text>
                    </View>
                    {!useCustomBudget && (
                      <Text style={styles.categoryPercentage}>
                        {category.percentage}%
                      </Text>
                    )}
                  </View>
                  
                  {useCustomBudget ? (
                    <View style={styles.customBudgetInput}>
                      <DollarSign size={16} color="#6B7280" />
                      <TextInput
                        style={styles.budgetInput}
                        value={category.budget.toString()}
                        onChangeText={(value) => handleCategoryBudgetChange(category.id, value)}
                        placeholder="0.00"
                        keyboardType="numeric"
                        placeholderTextColor="#9CA3AF"
                      />
                    </View>
                  ) : (
                    <Text style={styles.budgetAmount}>
                      ${category.budget.toFixed(2)}
                    </Text>
                  )}
                </View>
              ))}
            </View>

            {/* Budget Summary */}
            {incomeValue > 0 && (
              <View style={styles.budgetSummary}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Total Allocated:</Text>
                  <Text style={styles.summaryAmount}>
                    ${totalBudget.toFixed(2)}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Unallocated:</Text>
                  <Text style={[
                    styles.summaryAmount,
                    { color: incomeValue - totalBudget < 0 ? '#EF4444' : '#10B981' }
                  ]}>
                    ${(incomeValue - totalBudget).toFixed(2)}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Complete Button */}
          <TouchableOpacity
            style={[
              styles.completeButton,
              !monthlyIncome && styles.completeButtonDisabled
            ]}
            onPress={handleComplete}
            disabled={!monthlyIncome}
          >
            <Text style={styles.completeButtonText}>Complete Setup</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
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
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  closeButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  welcomeSection: {
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  welcomeEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
  },
  section: {
    backgroundColor: '#FFFFFF',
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
  incomeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  incomeInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    paddingVertical: 16,
    marginLeft: 8,
    color: '#111827',
  },
  methodButtons: {
    gap: 12,
  },
  methodButton: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  methodButtonActive: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
  },
  methodButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  methodButtonTextActive: {
    color: '#10B981',
  },
  methodDescription: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
  categoriesList: {
    gap: 12,
  },
  categoryItem: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  categoryType: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  categoryPercentage: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
  },
  customBudgetInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  budgetInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
    marginLeft: 8,
    color: '#111827',
  },
  budgetAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#10B981',
    textAlign: 'right',
  },
  budgetSummary: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  summaryAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  completeButton: {
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 32,
  },
  completeButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  completeButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});