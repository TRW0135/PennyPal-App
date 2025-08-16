export const EXPENSE_CATEGORIES = [
  {
    id: 'needs',
    name: 'Needs',
    icon: '🏠',
    type: 'Needs',
    color: '#3B82F6',
    percentage: 50,
    defaultPercentage: 50,
  },
  {
    id: 'wants',
    name: 'Wants',
    icon: '🍽️',
    type: 'Wants',
    color: '#F59E0B',
    percentage: 30,
    defaultPercentage: 30,
  },
  {
    id: 'savings',
    name: 'Savings',
    icon: '💰',
    type: 'Savings',
    color: '#7C3AED',
    percentage: 20,
    defaultPercentage: 20,
  },
];

export const COLORS = {
  primary: '#10B981',
  secondary: '#F59E0B',
  accent: '#8B5CF6',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  neutral: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
};

export const BUDGET_RULES = {
  NEEDS_PERCENTAGE: 50,
  WANTS_PERCENTAGE: 30,
  SAVINGS_PERCENTAGE: 20,
};