import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { getExpenses, getBudgetData } from '@/utils/storage';
import { generateWeeklySummary, generateCategoryTotals } from '@/utils/reportCalculations';
import { PieChartComponent } from '@/components/PieChartComponent';
import { TrendingUp, TrendingDown, Calendar } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function Reports() {
  const [expenses, setExpenses] = useState([]);
  const [budgetData, setBudgetData] = useState(null);
  const [weeklySummary, setWeeklySummary] = useState(null);
  const [categoryTotals, setCategoryTotals] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('thisWeek');

  useEffect(() => {
    loadData();
  }, [selectedPeriod]);

  const loadData = async () => {
    const expenseList = await getExpenses();
    const budget = await getBudgetData();
    
    setExpenses(expenseList);
    setBudgetData(budget);
    
    const summary = generateWeeklySummary(expenseList, selectedPeriod);
    const totals = generateCategoryTotals(expenseList, selectedPeriod);
    
    setWeeklySummary(summary);
    setCategoryTotals(totals);
  };

  const periodOptions = [
    { id: 'thisWeek', label: 'This Week' },
    { id: 'lastWeek', label: 'Last Week' },
    { id: 'thisMonth', label: 'This Month' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Reports</Text>
        <Text style={styles.subtitle}>Your spending insights</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {periodOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.periodButton,
                selectedPeriod === option.id && styles.periodButtonActive
              ]}
              onPress={() => setSelectedPeriod(option.id)}
            >
              <Text style={[
                styles.periodButtonText,
                selectedPeriod === option.id && styles.periodButtonTextActive
              ]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Summary Cards */}
        {weeklySummary && (
          <View style={styles.summaryCards}>
            <View style={styles.summaryCard}>
              <View style={styles.summaryHeader}>
                <TrendingUp size={24} color="#10B981" />
                <Text style={styles.summaryTitle}>Total Spent</Text>
              </View>
              <Text style={styles.summaryAmount}>
                ${weeklySummary.totalSpent.toFixed(2)}
              </Text>
              <Text style={styles.summarySubtext}>
                {weeklySummary.transactionCount} transactions
              </Text>
            </View>

            <View style={styles.summaryCard}>
              <View style={styles.summaryHeader}>
                <Calendar size={24} color="#F59E0B" />
                <Text style={styles.summaryTitle}>Daily Average</Text>
              </View>
              <Text style={styles.summaryAmount}>
                ${weeklySummary.dailyAverage.toFixed(2)}
              </Text>
              <Text style={styles.summarySubtext}>
                {selectedPeriod === 'thisWeek' ? '7 days' : '30 days'}
              </Text>
            </View>
          </View>
        )}

        {/* Spending by Category */}
        {categoryTotals.length > 0 && (
          <View style={styles.chartSection}>
            <Text style={styles.sectionTitle}>Spending by Category</Text>
            <PieChartComponent data={categoryTotals} />
          </View>
        )}

        {/* Week Over Week Comparison */}
        {weeklySummary && weeklySummary.previousPeriodSpent && (
          <View style={styles.comparisonSection}>
            <Text style={styles.sectionTitle}>Comparison</Text>
            <View style={styles.comparisonCard}>
              <View style={styles.comparisonRow}>
                <Text style={styles.comparisonLabel}>Current Period</Text>
                <Text style={styles.comparisonAmount}>
                  ${weeklySummary.totalSpent.toFixed(2)}
                </Text>
              </View>
              <View style={styles.comparisonRow}>
                <Text style={styles.comparisonLabel}>Previous Period</Text>
                <Text style={styles.comparisonAmount}>
                  ${weeklySummary.previousPeriodSpent.toFixed(2)}
                </Text>
              </View>
              <View style={styles.comparisonDivider} />
              <View style={styles.comparisonRow}>
                <Text style={styles.comparisonLabel}>Difference</Text>
                <View style={styles.differenceContainer}>
                  {weeklySummary.difference > 0 ? (
                    <TrendingUp size={16} color="#EF4444" />
                  ) : (
                    <TrendingDown size={16} color="#10B981" />
                  )}
                  <Text style={[
                    styles.differenceAmount,
                    { color: weeklySummary.difference > 0 ? '#EF4444' : '#10B981' }
                  ]}>
                    ${Math.abs(weeklySummary.difference).toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {expenses.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No Data Yet</Text>
            <Text style={styles.emptyDescription}>
              Start adding expenses to see your spending reports!
            </Text>
          </View>
        )}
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
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#10B981',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  periodButtonTextActive: {
    color: '#FFFFFF',
  },
  summaryCards: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  summaryAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  summarySubtext: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  chartSection: {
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
  categoryList: {
    marginTop: 16,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  categoryRowName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  categoryAmounts: {
    alignItems: 'flex-end',
  },
  categoryAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  categoryPercentage: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  comparisonSection: {
    backgroundColor: '#FFFFFF',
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
  comparisonCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
  },
  comparisonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  comparisonLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  comparisonAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  comparisonDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 8,
  },
  differenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  differenceAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
});