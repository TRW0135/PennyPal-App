export const generateWeeklySummary = (expenses: any[], period: string) => {
  const now = new Date();
  let startDate: Date;
  let endDate: Date;
  let previousStartDate: Date;
  let previousEndDate: Date;

  switch (period) {
    case 'thisWeek':
      const dayOfWeek = now.getDay();
      startDate = new Date(now);
      startDate.setDate(now.getDate() - dayOfWeek);
      startDate.setHours(0, 0, 0, 0);
      
      endDate = new Date(now);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
      
      previousStartDate = new Date(startDate);
      previousStartDate.setDate(startDate.getDate() - 7);
      
      previousEndDate = new Date(endDate);
      previousEndDate.setDate(endDate.getDate() - 7);
      break;

    case 'lastWeek':
      const lastWeekStart = new Date(now);
      lastWeekStart.setDate(now.getDate() - now.getDay() - 7);
      lastWeekStart.setHours(0, 0, 0, 0);
      
      startDate = lastWeekStart;
      endDate = new Date(lastWeekStart);
      endDate.setDate(lastWeekStart.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
      
      previousStartDate = new Date(startDate);
      previousStartDate.setDate(startDate.getDate() - 7);
      
      previousEndDate = new Date(endDate);
      previousEndDate.setDate(endDate.getDate() - 7);
      break;

    case 'thisMonth':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      endDate.setHours(23, 59, 59, 999);
      
      previousStartDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      previousEndDate = new Date(now.getFullYear(), now.getMonth(), 0);
      previousEndDate.setHours(23, 59, 59, 999);
      break;

    default:
      return null;
  }

  // Filter expenses for current period
  const currentPeriodExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate >= startDate && expenseDate <= endDate;
  });

  // Filter expenses for previous period
  const previousPeriodExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate >= previousStartDate && expenseDate <= previousEndDate;
  });

  const totalSpent = currentPeriodExpenses.reduce(
    (sum, expense) => sum + expense.amount, 
    0
  );
  
  const previousPeriodSpent = previousPeriodExpenses.reduce(
    (sum, expense) => sum + expense.amount, 
    0
  );

  const difference = totalSpent - previousPeriodSpent;
  const daysInPeriod = period === 'thisMonth' ? now.getDate() : 7;
  const dailyAverage = totalSpent / Math.max(daysInPeriod, 1);

  return {
    totalSpent,
    previousPeriodSpent,
    difference,
    dailyAverage,
    transactionCount: currentPeriodExpenses.length,
    period,
  };
};

export const generateCategoryTotals = (expenses: any[], period: string) => {
  const now = new Date();
  let startDate: Date;
  let endDate: Date;

  switch (period) {
    case 'thisWeek':
      const dayOfWeek = now.getDay();
      startDate = new Date(now);
      startDate.setDate(now.getDate() - dayOfWeek);
      startDate.setHours(0, 0, 0, 0);
      
      endDate = new Date(now);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
      break;

    case 'lastWeek':
      const lastWeekStart = new Date(now);
      lastWeekStart.setDate(now.getDate() - now.getDay() - 7);
      lastWeekStart.setHours(0, 0, 0, 0);
      
      startDate = lastWeekStart;
      endDate = new Date(lastWeekStart);
      endDate.setDate(lastWeekStart.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
      break;

    case 'thisMonth':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      endDate.setHours(23, 59, 59, 999);
      break;

    default:
      return [];
  }

  // Filter expenses for the period
  const periodExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate >= startDate && expenseDate <= endDate;
  });

  // Group by category
  const categoryTotals = new Map();
  
  periodExpenses.forEach(expense => {
    const existing = categoryTotals.get(expense.category) || 0;
    categoryTotals.set(expense.category, existing + expense.amount);
  });

  // Convert to array and calculate percentages
  const totalSpent = Array.from(categoryTotals.values()).reduce((sum, amount) => sum + amount, 0);
  
  const categoryColors = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444', 
    '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'
  ];

  return Array.from(categoryTotals.entries()).map(([name, total], index) => ({
    name,
    total,
    percentage: totalSpent > 0 ? (total / totalSpent) * 100 : 0,
    color: categoryColors[index % categoryColors.length],
  })).sort((a, b) => b.total - a.total);
};

export const getTopSpendingCategories = (expenses: any[], limit = 5) => {
  const categoryTotals = generateCategoryTotals(expenses, 'thisMonth');
  return categoryTotals.slice(0, limit);
};