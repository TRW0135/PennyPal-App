import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { getBudgetData, saveExpense, saveIncome } from '@/utils/storage';
import { EXPENSE_CATEGORIES } from '@/utils/constants';
import { ChevronDown, Calendar, DollarSign, Plus, TrendingUp } from 'lucide-react-native';
import { Calendar as CalendarComponent } from 'react-native-calendars';

export default function AddTransaction() {
  const [transactionType, setTransactionType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(new Date());
  const [categories, setCategories] = useState([]);
  const [showCategories, setShowCategories] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const budgetData = await getBudgetData();
    if (budgetData && budgetData.categories) {
      setCategories(budgetData.categories);
    } else {
      setCategories(EXPENSE_CATEGORIES);
    }
  };

  const handleSubmit = async () => {
    if (!amount) {
      Alert.alert('Error', 'Please enter an amount');
      return;
    }

    if (transactionType === 'expense' && !selectedCategory) {
      Alert.alert('Error', 'Please select a category for the expense');
      return;
    }

    const transaction = {
      id: Date.now().toString(),
      amount: parseFloat(amount),
      category: transactionType === 'expense' ? selectedCategory.name : 'Income',
      categoryId: transactionType === 'expense' ? selectedCategory.id : 'income',
      notes: notes.trim(),
      date: date.toISOString(),
      createdAt: new Date().toISOString(),
    };

    try {
      if (transactionType === 'expense') {
        await saveExpense(transaction);
      } else {
        await saveIncome(transaction);
      }
      
      // Reset form
      setAmount('');
      setSelectedCategory(null);
      setNotes('');
      setDate(new Date());
      
      Alert.alert('Success', `${transactionType === 'expense' ? 'Expense' : 'Income'} added successfully!`);
    } catch (error) {
      Alert.alert('Error', `Failed to save ${transactionType}`);
    }
  };

  const formatDateForDisplay = (date) => {
    return date.toLocaleDateString('en-US', { 
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleDateSelect = (selectedDate) => {
    const [year, month, day] = selectedDate.dateString.split('-');
    setDate(new Date(parseInt(year), parseInt(month) - 1, parseInt(day)));
    setShowCalendar(false);
  };

  const getQuickAmounts = () => {
    return transactionType === 'expense' ? [5, 10, 25, 50, 100] : [100, 250, 500, 1000, 2000];
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Add Transaction</Text>
        <Text style={styles.subtitle}>Track your money</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Transaction Type Toggle */}
        <View style={styles.section}>
          <Text style={styles.label}>Transaction Type</Text>
          <View style={styles.toggleContainer}>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                styles.toggleButtonLeft,
                transactionType === 'expense' && styles.toggleButtonActive
              ]}
              onPress={() => {
                setTransactionType('expense');
                setSelectedCategory(null);
              }}
            >
              <Plus size={20} color={transactionType === 'expense' ? '#FFFFFF' : '#6B7280'} />
              <Text style={[
                styles.toggleButtonText,
                transactionType === 'expense' && styles.toggleButtonTextActive
              ]}>
                Expense
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.toggleButton,
                styles.toggleButtonRight,
                transactionType === 'income' && styles.toggleButtonActive
              ]}
              onPress={() => {
                setTransactionType('income');
                setSelectedCategory(null);
              }}
            >
              <TrendingUp size={20} color={transactionType === 'income' ? '#FFFFFF' : '#6B7280'} />
              <Text style={[
                styles.toggleButtonText,
                transactionType === 'income' && styles.toggleButtonTextActive
              ]}>
                Income
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Amount Input */}
        <View style={styles.section}>
          <Text style={styles.label}>Amount</Text>
          <View style={styles.amountContainer}>
            <DollarSign size={24} color="#6B7280" style={styles.dollarIcon} />
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={setAmount}
              placeholder="0.00"
              keyboardType="numeric"
              placeholderTextColor="#9CA3AF"
            />
          </View>
          
          {/* Quick Amount Buttons */}
          <View style={styles.quickAmounts}>
            {getQuickAmounts().map((quickAmount) => (
              <TouchableOpacity
                key={quickAmount}
                style={styles.quickAmountButton}
                onPress={() => setAmount(quickAmount.toString())}
              >
                <Text style={styles.quickAmountText}>${quickAmount}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Category Selection - Only for Expenses - Moved directly under amount */}
          {transactionType === 'expense' && (
            <View style={styles.categorySection}>
              <Text style={styles.label}>Category</Text>
              <TouchableOpacity
                style={styles.categorySelector}
                onPress={() => setShowCategories(!showCategories)}
              >
                <View style={styles.categoryContent}>
                  {selectedCategory ? (
                    <View style={styles.selectedCategory}>
                      <Text style={styles.categoryIcon}>{selectedCategory.icon}</Text>
                      <Text style={styles.categoryName}>{selectedCategory.name}</Text>
                    </View>
                  ) : (
                    <Text style={styles.placeholderText}>Select a category</Text>
                  )}
                </View>
                <ChevronDown size={20} color="#6B7280" />
              </TouchableOpacity>
              
              {showCategories && (
                <View style={styles.categoryList}>
                  {categories.map((category) => (
                    <TouchableOpacity
                      key={category.id}
                      style={styles.categoryItem}
                      onPress={() => {
                        setSelectedCategory(category);
                        setShowCategories(false);
                      }}
                    >
                      <Text style={styles.categoryIcon}>{category.icon}</Text>
                      <Text style={styles.categoryItemName}>{category.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          )}
        </View>

        {/* Date - Moved above Notes */}
        <View style={styles.section}>
          <Text style={styles.label}>Date</Text>
          <TouchableOpacity
            style={styles.dateContainer}
            onPress={() => setShowCalendar(!showCalendar)}
          >
            <Calendar size={20} color="#6B7280" />
            <Text style={styles.dateText}>
              {formatDateForDisplay(date)}
            </Text>
            <ChevronDown size={20} color="#6B7280" />
          </TouchableOpacity>
          
          {showCalendar && (
            <View style={styles.calendarContainer}>
              <CalendarComponent
                onDayPress={handleDateSelect}
                selected={date.toISOString().split('T')[0]}
                maxDate={new Date().toISOString().split('T')[0]}
                theme={{
                  backgroundColor: '#FFFFFF',
                  calendarBackground: '#FFFFFF',
                  textSectionTitleColor: '#6B7280',
                  selectedDayBackgroundColor: '#10B981',
                  selectedDayTextColor: '#FFFFFF',
                  todayTextColor: '#10B981',
                  dayTextColor: '#111827',
                  textDisabledColor: '#D1D5DB',
                  arrowColor: '#10B981',
                  monthTextColor: '#111827',
                  indicatorColor: '#10B981',
                  textDayFontWeight: '500',
                  textMonthFontWeight: '600',
                  textDayHeaderFontWeight: '600',
                }}
              />
            </View>
          )}
        </View>

        {/* Notes - Moved below Date */}
        <View style={styles.section}>
          <Text style={styles.label}>Notes (Optional)</Text>
          <TextInput
            style={styles.notesInput}
            value={notes}
            onChangeText={setNotes}
            placeholder={transactionType === 'expense' ? "What did you buy?" : "Add a note about this income..."}
            maxLength={100}
            multiline
            placeholderTextColor="#9CA3AF"
          />
          <Text style={styles.characterCount}>{notes.length}/100</Text>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            { backgroundColor: transactionType === 'expense' ? '#EF4444' : '#10B981' },
            (!amount || (transactionType === 'expense' && !selectedCategory)) && styles.submitButtonDisabled
          ]}
          onPress={handleSubmit}
          disabled={!amount || (transactionType === 'expense' && !selectedCategory)}
        >
          <Text style={styles.submitButtonText}>
            Add {transactionType === 'expense' ? 'Expense' : 'Income'}
          </Text>
        </TouchableOpacity>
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
    paddingTop: 50,
    paddingBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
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
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 4,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
  },
  toggleButtonLeft: {
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
  },
  toggleButtonRight: {
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
  },
  toggleButtonActive: {
    backgroundColor: '#10B981',
  },
  toggleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  toggleButtonTextActive: {
    color: '#FFFFFF',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  dollarIcon: {
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '600',
    paddingVertical: 16,
    color: '#111827',
  },
  quickAmounts: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  quickAmountButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  quickAmountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  categorySection: {
    marginTop: 20,
  },
  categorySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  categoryContent: {
    flex: 1,
  },
  selectedCategory: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryIcon: {
    fontSize: 20,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  placeholderText: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  categoryList: {
    marginTop: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    overflow: 'hidden',
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  categoryItemName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  notesInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: '#111827',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  characterCount: {
    textAlign: 'right',
    fontSize: 12,
    color: '#6B7280',
    marginTop: 8,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  dateText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    flex: 1,
    marginLeft: 12,
  },
  calendarContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  submitButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 32,
  },
  submitButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});