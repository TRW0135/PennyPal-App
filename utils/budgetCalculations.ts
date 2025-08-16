export const calculateBudgetStatus = (budgetData: any, expenses: any[]) => {
  if (!budgetData || !budgetData.categories) return [];

  // Get current month's expenses
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const monthlyExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate.getMonth() === currentMonth && 
           expenseDate.getFullYear() === currentYear;
  });

  return budgetData.categories.map((category: any) => {
    const categoryExpenses = monthlyExpenses.filter(
      expense => expense.categoryId === category.id
    );
    
    const spent = categoryExpenses.reduce(
      (sum, expense) => sum + expense.amount, 
      0
    );
    
    const budget = category.budget || 0;
    const remaining = Math.max(0, budget - spent);
    const percentage = budget > 0 ? (spent / budget) * 100 : 0;
    
    return {
      ...category,
      budget,
      spent,
      remaining,
      percentage,
    };
  });
};

export const calculateMonthlyProgress = (budgetData: any, expenses: any[]) => {
  if (!budgetData) return { totalSpent: 0, totalBudget: 0, percentage: 0 };

  const status = calculateBudgetStatus(budgetData, expenses);
  const totalSpent = status.reduce((sum, cat) => sum + cat.spent, 0);
  const totalBudget = status.reduce((sum, cat) => sum + cat.budget, 0);
  const percentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  return {
    totalSpent,
    totalBudget,
    percentage,
  };
};

export const calculateIncomeProgress = (budgetData: any, income: any[]) => {
  if (!budgetData || !budgetData.monthlyIncome) return { totalEarned: 0, targetIncome: 0, percentage: 0 };

  // Get current month's income
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const monthlyIncome = income.filter(inc => {
    const incomeDate = new Date(inc.date);
    return incomeDate.getMonth() === currentMonth && 
           incomeDate.getFullYear() === currentYear;
  });

  const totalEarned = monthlyIncome.reduce((sum, inc) => sum + inc.amount, 0);
  const targetIncome = budgetData.monthlyIncome;
  const percentage = targetIncome > 0 ? (totalEarned / targetIncome) * 100 : 0;

  return {
    totalEarned,
    targetIncome,
    percentage,
  };
};

export const getSavingsProgress = (budgetData: any, expenses: any[]) => {
  if (!budgetData) return 0;

  const totalIncome = budgetData.monthlyIncome;
  const totalSpent = calculateMonthlyProgress(budgetData, expenses).totalSpent;
  const actualSavings = Math.max(0, totalIncome - totalSpent);
  const targetSavings = totalIncome * 0.2; // 20% savings target

  return targetSavings > 0 ? (actualSavings / targetSavings) * 100 : 0;
};