import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  BUDGET_DATA: '@penny_pal_budget_data',
  EXPENSES: '@penny_pal_expenses',
  INCOME: '@penny_pal_income',
  SAVINGS_GOAL: '@penny_pal_savings_goal',
};

// Budget Data Management
export const getBudgetData = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.BUDGET_DATA);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error loading budget data:', error);
    return null;
  }
};

export const saveBudgetData = async (budgetData: any) => {
  try {
    await AsyncStorage.setItem(KEYS.BUDGET_DATA, JSON.stringify(budgetData));
  } catch (error) {
    console.error('Error saving budget data:', error);
    throw error;
  }
};

// Expenses Management
export const getExpenses = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.EXPENSES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading expenses:', error);
    return [];
  }
};

export const saveExpense = async (expense: any) => {
  try {
    const expenses = await getExpenses();
    expenses.push(expense);
    await AsyncStorage.setItem(KEYS.EXPENSES, JSON.stringify(expenses));
  } catch (error) {
    console.error('Error saving expense:', error);
    throw error;
  }
};

export const updateExpense = async (expenseId: string, updatedExpense: any) => {
  try {
    const expenses = await getExpenses();
    const index = expenses.findIndex((exp: any) => exp.id === expenseId);
    if (index !== -1) {
      expenses[index] = updatedExpense;
      await AsyncStorage.setItem(KEYS.EXPENSES, JSON.stringify(expenses));
    }
  } catch (error) {
    console.error('Error updating expense:', error);
    throw error;
  }
};

export const deleteExpense = async (expenseId: string) => {
  try {
    const expenses = await getExpenses();
    const filteredExpenses = expenses.filter((exp: any) => exp.id !== expenseId);
    await AsyncStorage.setItem(KEYS.EXPENSES, JSON.stringify(filteredExpenses));
  } catch (error) {
    console.error('Error deleting expense:', error);
    throw error;
  }
};

// Income Management
export const getIncome = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.INCOME);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading income:', error);
    return [];
  }
};

export const saveIncome = async (income: any) => {
  try {
    const incomeList = await getIncome();
    incomeList.push(income);
    await AsyncStorage.setItem(KEYS.INCOME, JSON.stringify(incomeList));
  } catch (error) {
    console.error('Error saving income:', error);
    throw error;
  }
};

export const updateIncome = async (incomeId: string, updatedIncome: any) => {
  try {
    const incomeList = await getIncome();
    const index = incomeList.findIndex((inc: any) => inc.id === incomeId);
    if (index !== -1) {
      incomeList[index] = updatedIncome;
      await AsyncStorage.setItem(KEYS.INCOME, JSON.stringify(incomeList));
    }
  } catch (error) {
    console.error('Error updating income:', error);
    throw error;
  }
};

export const deleteIncome = async (incomeId: string) => {
  try {
    const incomeList = await getIncome();
    const filteredIncome = incomeList.filter((inc: any) => inc.id !== incomeId);
    await AsyncStorage.setItem(KEYS.INCOME, JSON.stringify(filteredIncome));
  } catch (error) {
    console.error('Error deleting income:', error);
    throw error;
  }
};

// Savings Goal Management
export const getSavingsGoal = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.SAVINGS_GOAL);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error loading savings goal:', error);
    return null;
  }
};

export const saveSavingsGoal = async (savingsData: any) => {
  try {
    await AsyncStorage.setItem(KEYS.SAVINGS_GOAL, JSON.stringify(savingsData));
  } catch (error) {
    console.error('Error saving savings data:', error);
    throw error;
  }
};

// Clear All Data (for testing/reset)
export const clearAllData = async () => {
  try {
    await AsyncStorage.multiRemove([
      KEYS.BUDGET_DATA,
      KEYS.EXPENSES,
      KEYS.INCOME,
      KEYS.SAVINGS_GOAL,
    ]);
  } catch (error) {
    console.error('Error clearing data:', error);
    throw error;
  }
};