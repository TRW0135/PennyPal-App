import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface BudgetProgressBarProps {
  category: {
    id: string;
    name: string;
    icon: string;
    budget: number;
    spent: number;
    remaining: number;
    percentage: number;
    color: string;
  };
  onPress?: () => void;
}

export function BudgetProgressBar({ category, onPress }: BudgetProgressBarProps) {
  const getProgressColor = () => {
    if ((category.percentage ?? 0) > 100) return '#EF4444'; // Red
    if ((category.percentage ?? 0) > 80) return '#F59E0B'; // Yellow
    return '#10B981'; // Green
  };

  const getBackgroundColor = () => {
    if ((category.percentage ?? 0) > 100) return '#FEE2E2'; // Light red
    if ((category.percentage ?? 0) > 80) return '#FEF3C7'; // Light yellow
    return '#ECFDF5'; // Light green
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.categoryInfo}>
          <Text style={styles.categoryIcon}>{category.icon}</Text>
          <View style={styles.categoryDetails}>
            <Text style={styles.categoryName}>{category.name}</Text>
            <Text style={styles.categoryBudget}>
              Budget: ${(category.budget ?? 0).toFixed(2)}
            </Text>
          </View>
        </View>
        <View style={styles.amountInfo}>
          <Text style={styles.spentAmount}>
            ${(category.spent ?? 0).toFixed(2)}
          </Text>
          <Text style={styles.remainingAmount}>
            ${(category.remaining ?? 0).toFixed(2)} left
          </Text>
        </View>
      </View>
      
      <View style={[styles.progressBarBackground, { backgroundColor: getBackgroundColor() }]}>
        <View 
          style={[
            styles.progressBarFill,
            { 
              width: `${Math.min(category.percentage ?? 0, 100)}%`,
              backgroundColor: getProgressColor()
            }
          ]}
        />
        {(category.percentage ?? 0) > 100 && (
          <View style={styles.overBudgetIndicator} />
        )}
      </View>
      
      <View style={styles.footer}>
        <Text style={[styles.percentageText, { color: getProgressColor() }]}>
          {(category.percentage ?? 0).toFixed(1)}% used
        </Text>
        {(category.percentage ?? 0) > 100 && (
          <Text style={styles.overBudgetText}>
            Over by ${((category.spent ?? 0) - (category.budget ?? 0)).toFixed(2)}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  categoryDetails: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  categoryBudget: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  amountInfo: {
    alignItems: 'flex-end',
  },
  spentAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  remainingAmount: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  progressBarBackground: {
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  overBudgetIndicator: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: '#EF4444',
    borderRadius: 2,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  percentageText: {
    fontSize: 14,
    fontWeight: '600',
  },
  overBudgetText: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '600',
  },
});