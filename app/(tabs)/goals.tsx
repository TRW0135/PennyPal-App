import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { getSavingsGoal, saveSavingsGoal, getBudgetData, getExpenses, getIncome } from '@/utils/storage';
import { PennyPalMascot } from '@/components/PennyPalMascot';
import { Target, Plus, Calendar, DollarSign, CreditCard as Edit3, Trash2, PartyPopper, Heart } from 'lucide-react-native';

interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  allocatedAmount: number;
  targetDate: string;
  createdAt: string;
}

interface SavingsData {
  totalSavings: number;
  goals: Goal[];
  lastUpdated: string;
}

export default function Goals() {
  const [savingsData, setSavingsData] = useState<SavingsData | null>(null);
  const [availableSavings, setAvailableSavings] = useState(0);
  const [showCreateGoal, setShowCreateGoal] = useState(false);
  const [showAllocateModal, setShowAllocateModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showInsufficientFundsModal, setShowInsufficientFundsModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [allocationAmount, setAllocationAmount] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [availableFundsMessage, setAvailableFundsMessage] = useState('');
  
  // Create goal form state
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  // Auto-refresh when tab is focused to catch new savings expenses
  useEffect(() => {
    const interval = setInterval(() => {
      loadData();
    }, 2000); // Check every 2 seconds for new savings

    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    await refreshSavingsData();
  };

  const refreshSavingsData = async () => {
    // Always recalculate total savings from current expenses
    const totalSavings = await calculateTotalSavings();
    
    // Get existing goals data
    const savedData = await getSavingsGoal();
    
    const updatedData: SavingsData = {
      totalSavings,
      goals: savedData?.goals || [],
      lastUpdated: new Date().toISOString(),
    };
    
    // Save the updated data
    await saveSavingsGoal(updatedData);
    setSavingsData(updatedData);
  };

  const calculateTotalSavings = async () => {
    const expenses = await getExpenses();
    
    // Calculate total savings from expenses categorized as "Savings"
    const savingsExpenses = expenses.filter(expense => 
      expense.category === 'Savings' || expense.categoryId === 'savings'
    );
    const totalSavings = savingsExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    
    return totalSavings;
  };

  const calculateAvailableSavings = () => {
    if (!savingsData) return 0;
    const totalAllocated = savingsData.goals.reduce((sum, goal) => sum + goal.allocatedAmount, 0);
    return Math.max(0, savingsData.totalSavings - totalAllocated);
  };

  useEffect(() => {
    setAvailableSavings(calculateAvailableSavings());
  }, [savingsData]);

  const handleCreateGoal = async () => {
    if (!goalName || !targetAmount || !targetDate) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const newGoal: Goal = {
      id: Date.now().toString(),
      name: goalName.trim(),
      targetAmount: parseFloat(targetAmount),
      allocatedAmount: 0,
      targetDate: targetDate,
      createdAt: new Date().toISOString(),
    };

    const updatedData = {
      ...savingsData!,
      goals: [...(savingsData?.goals || []), newGoal],
      lastUpdated: new Date().toISOString(),
    };

    try {
      await saveSavingsGoal(updatedData);
      setSavingsData(updatedData);
      setShowCreateGoal(false);
      setGoalName('');
      setTargetAmount('');
      setTargetDate('');
      
      // Trigger immediate recalculation
      await refreshSavingsData();
      
      Alert.alert('Success', 'Goal created successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to create goal');
    }
  };

  const handleAllocateFunds = async () => {
    if (!selectedGoal || !allocationAmount) {
      return;
    }

    const amount = parseFloat(allocationAmount);
    const available = calculateAvailableSavings();

    if (amount > available) {
      // Show encouraging insufficient funds message
      setAvailableFundsMessage(`You can allocate up to $${available.toFixed(2)} toward this goal right now. Every step counts!`);
      setShowInsufficientFundsModal(true);
      return;
    }

    if (amount <= 0) {
      return;
    }

    const newAllocatedAmount = selectedGoal.allocatedAmount + amount;
    const progressPercentage = Math.round((newAllocatedAmount / selectedGoal.targetAmount) * 100);

    const updatedGoals = savingsData!.goals.map(goal =>
      goal.id === selectedGoal.id
        ? { ...goal, allocatedAmount: newAllocatedAmount }
        : goal
    );

    const updatedData = {
      ...savingsData!,
      goals: updatedGoals,
      lastUpdated: new Date().toISOString(),
    };

    try {
      await saveSavingsGoal(updatedData);
      setSavingsData(updatedData);
      
      // Trigger immediate recalculation of available savings
      await refreshSavingsData();
      
      setShowAllocateModal(false);
      setSelectedGoal(null);
      setAllocationAmount('');
      
      // Show success message with progress percentage
      setSuccessMessage(`Congrats! You are now ${progressPercentage}% closer to your ${selectedGoal.name} goal`);
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Failed to allocate funds:', error);
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    try {
      console.log('Delete function called for goal:', goalId);
      if (!savingsData) {
        console.log('No savings data available');
        return;
      }
      
      console.log('Current goals:', savingsData.goals);
      const updatedGoals = savingsData.goals.filter(goal => goal.id !== goalId);
      console.log('Updated goals after filter:', updatedGoals);
      
      const updatedData = {
        ...savingsData,
        goals: updatedGoals,
        lastUpdated: new Date().toISOString(),
      };
      
      console.log('Saving updated data:', updatedData);
      await saveSavingsGoal(updatedData);
      setSavingsData(updatedData);
      
      // Trigger immediate recalculation
      await refreshSavingsData();
      
      console.log('Goal deleted successfully');
    } catch (error) {
      console.error('Error deleting goal:', error);
    }
  };

  const getMascotMessage = () => {
    if (!savingsData || savingsData.goals.length === 0) {
      return "Ready to start saving? Create your first goal and watch your progress grow! 🎯";
    }
    
    const totalAllocated = savingsData.goals.reduce((sum, goal) => sum + goal.allocatedAmount, 0);
    const available = calculateAvailableSavings();
    
    if (available === 0 && totalAllocated > 0) {
      return "Excellent! You've allocated all your savings to goals. Keep up the great work! 💪";
    } else if (available > 0) {
      return `You have $${available.toFixed(2)} available to allocate to your goals. Every dollar counts! 💚`;
    } else {
      return "Start by adding some income and controlling expenses to build your savings! 📈";
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Compact Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Goals</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Savings Overview */}
        <View style={styles.savingsOverview}>
          <View style={styles.savingsHeader}>
            <Text style={styles.savingsTitle}>Available Savings</Text>
            <Text style={styles.savingsAmount}>
              ${availableSavings.toFixed(2)}
            </Text>
          </View>
          <View style={styles.savingsBreakdown}>
            <View style={styles.breakdownItem}>
              <Text style={styles.breakdownLabel}>Total Savings</Text>
              <Text style={styles.breakdownValue}>
                ${savingsData?.totalSavings.toFixed(2) || '0.00'}
              </Text>
            </View>
            <View style={styles.breakdownItem}>
              <Text style={styles.breakdownLabel}>Allocated</Text>
              <Text style={styles.breakdownValue}>
                ${savingsData?.goals.reduce((sum, goal) => sum + goal.allocatedAmount, 0).toFixed(2) || '0.00'}
              </Text>
            </View>
          </View>
        </View>

        {/* Mascot Section */}
        <View style={styles.mascotSection}>
          <PennyPalMascot 
            message={getMascotMessage()}
            mood={availableSavings > 0 ? 'happy' : 'worried'}
          />
        </View>

        {/* Goals List */}
        <View style={styles.goalsSection}>
          <View style={styles.goalsSectionHeader}>
            <Text style={styles.sectionTitle}>Your Goals</Text>
            <TouchableOpacity
              style={styles.addGoalButton}
              onPress={() => setShowCreateGoal(true)}
            >
              <Plus size={20} color="#FFFFFF" />
              <Text style={styles.addGoalText}>Add Goal</Text>
            </TouchableOpacity>
          </View>

          {savingsData?.goals.map((goal) => (
            <View key={goal.id} style={styles.goalCard}>
              <View style={styles.goalHeader}>
                <Target size={20} color="#10B981" />
                <View style={styles.goalInfo}>
                  <Text style={styles.goalName}>{goal.name}</Text>
                  <Text style={styles.goalTarget}>
                    Target: ${goal.targetAmount.toLocaleString()}
                  </Text>
                </View>
                <View style={styles.goalActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => {
                      setSelectedGoal(goal);
                      setShowAllocateModal(true);
                    }}
                  >
                    <DollarSign size={16} color="#10B981" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={async () => {
                      console.log('Delete button pressed for goal:', goal.id);
                      const confirmed = confirm(`Are you sure you want to delete "${goal.name}"?`);
                      if (confirmed) {
                        console.log('User confirmed deletion');
                        try {
                          if (!savingsData) return;
                          
                          const updatedGoals = savingsData.goals.filter(g => g.id !== goal.id);
                          const updatedData = {
                            ...savingsData,
                            goals: updatedGoals,
                            lastUpdated: new Date().toISOString(),
                          };
                          
                          console.log('About to save updated data:', updatedData);
                          await saveSavingsGoal(updatedData);
                          setSavingsData(updatedData);
                          console.log('Goal deleted successfully');
                        } catch (error) {
                          console.error('Error deleting goal:', error);
                        }
                      } else {
                        console.log('User cancelled deletion');
                      }
                    }}
                  >
                    <Trash2 size={16} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Progress Bar */}
              <View style={styles.progressSection}>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill,
                      { width: `${Math.min((goal.allocatedAmount / goal.targetAmount) * 100, 100)}%` }
                    ]}
                  />
                </View>
                <Text style={styles.progressText}>
                  ${goal.allocatedAmount.toLocaleString()} of ${goal.targetAmount.toLocaleString()} 
                  ({((goal.allocatedAmount / goal.targetAmount) * 100).toFixed(1)}%)
                </Text>
              </View>

              <View style={styles.goalFooter}>
                <Text style={styles.goalDate}>
                  Target: {new Date(goal.targetDate).toLocaleDateString()}
                </Text>
                <Text style={styles.remainingAmount}>
                  ${(goal.targetAmount - goal.allocatedAmount).toLocaleString()} remaining
                </Text>
              </View>
            </View>
          ))}

          {(!savingsData?.goals || savingsData.goals.length === 0) && (
            <View style={styles.emptyState}>
              <Target size={48} color="#D1D5DB" />
              <Text style={styles.emptyTitle}>No Goals Yet</Text>
              <Text style={styles.emptyDescription}>
                Create your first savings goal to start building your financial future!
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Create Goal Modal */}
      <Modal visible={showCreateGoal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create New Goal</Text>
            <TouchableOpacity onPress={() => setShowCreateGoal(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Goal Name</Text>
              <TextInput
                style={styles.textInput}
                value={goalName}
                onChangeText={setGoalName}
                placeholder="e.g., Emergency Fund, Vacation"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Target Amount</Text>
              <View style={styles.amountInputContainer}>
                <DollarSign size={20} color="#6B7280" />
                <TextInput
                  style={styles.amountInput}
                  value={targetAmount}
                  onChangeText={setTargetAmount}
                  placeholder="0.00"
                  keyboardType="numeric"
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Target Date</Text>
              <TextInput
                style={styles.textInput}
                value={targetDate}
                onChangeText={setTargetDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <TouchableOpacity
              style={styles.createButton}
              onPress={handleCreateGoal}
            >
              <Text style={styles.createButtonText}>Create Goal</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      {/* Allocate Funds Modal */}
      <Modal visible={showAllocateModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Allocate Funds</Text>
            <TouchableOpacity onPress={() => setShowAllocateModal(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <Text style={styles.allocationInfo}>
              Allocating to: {selectedGoal?.name}
            </Text>
            <Text style={styles.availableInfo}>
              Available: ${availableSavings.toFixed(2)}
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Amount to Allocate</Text>
              <View style={styles.amountInputContainer}>
                <DollarSign size={20} color="#6B7280" />
                <TextInput
                  style={styles.amountInput}
                  value={allocationAmount}
                  onChangeText={setAllocationAmount}
                  placeholder="0.00"
                  keyboardType="numeric"
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            <TouchableOpacity
              style={styles.allocateButton}
              onPress={handleAllocateFunds}
            >
              <Text style={styles.allocateButtonText}>Allocate Funds</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal visible={showSuccessModal} animationType="fade" transparent>
        <View style={styles.overlayContainer}>
          <View style={styles.successModal}>
            <View style={styles.successHeader}>
              <PartyPopper size={48} color="#10B981" />
              <Text style={styles.successTitle}>Amazing Progress!</Text>
            </View>
            <Text style={styles.successMessage}>{successMessage}</Text>
            <View style={styles.celebrationEmojis}>
              <Text style={styles.emoji}>🎉</Text>
              <Text style={styles.emoji}>💰</Text>
              <Text style={styles.emoji}>🎯</Text>
            </View>
            <TouchableOpacity
              style={styles.successButton}
              onPress={() => setShowSuccessModal(false)}
            >
              <Text style={styles.successButtonText}>Keep Going!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Insufficient Funds Modal */}
      <Modal visible={showInsufficientFundsModal} animationType="fade" transparent>
        <View style={styles.overlayContainer}>
          <View style={styles.encouragementModal}>
            <View style={styles.encouragementHeader}>
              <Heart size={48} color="#F59E0B" />
              <Text style={styles.encouragementTitle}>You're Doing Great!</Text>
            </View>
            <Text style={styles.encouragementMessage}>{availableFundsMessage}</Text>
            <View style={styles.encouragementEmojis}>
              <Text style={styles.emoji}>💪</Text>
              <Text style={styles.emoji}>⭐</Text>
              <Text style={styles.emoji}>🌟</Text>
            </View>
            <View style={styles.encouragementButtons}>
              <TouchableOpacity
                style={styles.allocateMaxButton}
                onPress={() => {
                  setAllocationAmount(calculateAvailableSavings().toString());
                  setShowInsufficientFundsModal(false);
                }}
              >
                <Text style={styles.allocateMaxButtonText}>
                  Allocate ${calculateAvailableSavings().toFixed(2)}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.dismissButton}
                onPress={() => setShowInsufficientFundsModal(false)}
              >
                <Text style={styles.dismissButtonText}>Maybe Later</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  savingsOverview: {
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
  savingsHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  savingsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  savingsAmount: {
    fontSize: 36,
    fontWeight: '700',
    color: '#10B981',
  },
  savingsBreakdown: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  breakdownItem: {
    alignItems: 'center',
  },
  breakdownLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  breakdownValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  mascotSection: {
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
  goalsSection: {
    marginTop: 16,
    marginBottom: 32,
  },
  goalsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  addGoalButton: {
    flexDirection: 'row',
    backgroundColor: '#10B981',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    gap: 6,
  },
  addGoalText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  goalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  goalInfo: {
    flex: 1,
    marginLeft: 12,
  },
  goalName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  goalTarget: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  goalActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
  },
  progressSection: {
    marginBottom: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  goalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goalDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  remainingAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F59E0B',
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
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
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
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
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: '#111827',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  amountInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 16,
    marginLeft: 8,
    color: '#111827',
  },
  createButton: {
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  allocationInfo: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  availableInfo: {
    fontSize: 16,
    color: '#10B981',
    marginBottom: 24,
  },
  allocateButton: {
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  allocateButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  deleteButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#FEE2E2',
    minWidth: 32,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  successModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    maxWidth: 320,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  successHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#10B981',
    marginTop: 12,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: 18,
    color: '#374151',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  celebrationEmojis: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  emoji: {
    fontSize: 32,
  },
  successButton: {
    backgroundColor: '#10B981',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 140,
  },
  successButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  encouragementModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    maxWidth: 340,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  encouragementHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  encouragementTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F59E0B',
    marginTop: 12,
    textAlign: 'center',
  },
  encouragementMessage: {
    fontSize: 16,
    color: '#374151',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  encouragementEmojis: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  encouragementButtons: {
    gap: 12,
    width: '100%',
  },
  allocateMaxButton: {
    backgroundColor: '#F59E0B',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  allocateMaxButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  dismissButton: {
    backgroundColor: '#F3F4F6',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  dismissButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
});