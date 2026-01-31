# 🚀 **Ledgrly - Hyper-Detailed Project Instructions**

## 🎯 **Project Overview**

This document provides **hyper-detailed instructions** for building components that will be integrated into the **Ledgrly** accounting SaaS platform. Each component should follow our established patterns, architecture, and design philosophy.

## 🏗️ **Technical Architecture Requirements**

### **Frontend Stack (MANDATORY)**
```typescript
// Required imports for ALL components
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { [ICON_NAME] } from 'lucide-react';
```

### **Styling Requirements**
- **Tailwind CSS**: Use utility classes, NO custom CSS
- **Dark Mode**: ALL components must support dark mode
- **Responsive**: Mobile-first design approach
- **Accessibility**: ARIA labels, keyboard navigation, screen reader support

### **Component Structure Pattern**
```typescript
interface ComponentProps {
  // Props interface
}

export default function ComponentName({ props }: ComponentProps) {
  // State management
  const [state, setState] = useState();
  
  // Event handlers
  const handleAction = () => {
    // Implementation
  };
  
  // Render with proper error boundaries
  return (
    <div className="component-wrapper">
      {/* Component content */}
    </div>
  );
}
```

## 🎨 **Design System Requirements**

### **Color Palette (MANDATORY)**
```css
/* Primary Colors */
--primary-blue: #3B82F6
--primary-green: #10B981
--primary-purple: #8B5CF6

/* Neutral Colors */
--gray-50: #F9FAFB
--gray-100: #F3F4F6
--gray-200: #E5E7EB
--gray-300: #D1D5DB
--gray-400: #9CA3AF
--gray-500: #6B7280
--gray-600: #4B5563
--gray-700: #374151
--gray-800: #1F2937
--gray-900: #111827

/* Dark Mode Colors */
--dark-bg: #111827
--dark-surface: #1F2937
--dark-border: #374151
```

### **Typography Scale**
```css
/* Font Sizes */
text-xs: 0.75rem (12px)
text-sm: 0.875rem (14px)
text-base: 1rem (16px)
text-lg: 1.125rem (18px)
text-xl: 1.25rem (20px)
text-2xl: 1.5rem (24px)
text-3xl: 1.875rem (30px)

/* Font Weights */
font-light: 300
font-normal: 400
font-medium: 500
font-semibold: 600
font-bold: 700
```

### **Spacing System**
```css
/* Spacing Scale */
space-1: 0.25rem (4px)
space-2: 0.5rem (8px)
space-3: 0.75rem (12px)
space-4: 1rem (16px)
space-6: 1.5rem (24px)
space-8: 2rem (32px)
space-12: 3rem (48px)
space-16: 4rem (64px)
```

## 📱 **Component Categories & Requirements**

### **1. Data Display Components**

#### **Tables (TransactionTable, AccountTable, etc.)**
```typescript
// REQUIRED FEATURES:
- Sortable columns (click headers to sort)
- Pagination (10-50 items per page)
- Search/filter functionality
- Bulk actions (select multiple rows)
- Responsive design (horizontal scroll on mobile)
- Loading states with skeletons
- Empty states with helpful messaging
- Export functionality (CSV, PDF)

// REQUIRED PROPS:
interface TableProps {
  data: any[];
  columns: Column[];
  loading?: boolean;
  onSort?: (column: string, direction: 'asc' | 'desc') => void;
  onSearch?: (query: string) => void;
  onBulkAction?: (action: string, selectedIds: string[]) => void;
  pagination?: {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
  };
}

// REQUIRED STYLING:
className="w-full bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
```

#### **Cards (ClientCard, AccountCard, etc.)**
```typescript
// REQUIRED FEATURES:
- Hover effects with subtle animations
- Click handlers for navigation
- Status indicators (active/inactive, pending, etc.)
- Action buttons (edit, delete, view)
- Responsive grid layout
- Loading skeletons
- Error states

// REQUIRED PROPS:
interface CardProps {
  title: string;
  subtitle?: string;
  status?: 'active' | 'inactive' | 'pending' | 'error';
  actions?: Action[];
  onClick?: () => void;
  loading?: boolean;
}

// REQUIRED STYLING:
className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-200"
```

### **2. Form Components**

#### **Input Fields**
```typescript
// REQUIRED FEATURES:
- Floating labels (like Material Design)
- Real-time validation
- Error messaging
- Success states
- Loading states
- Auto-complete suggestions
- Input masks for special formats (phone, currency, etc.)

// REQUIRED PROPS:
interface InputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  success?: boolean;
  loading?: boolean;
  placeholder?: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url';
  required?: boolean;
  disabled?: boolean;
  autoComplete?: string;
}

// REQUIRED STYLING:
className="relative"
inputClassName="w-full px-4 py-3 rounded-xl border transition-colors peer focus:ring-2 focus:ring-blue-500 focus:border-transparent"
```

#### **Dropdowns/Selects**
```typescript
// REQUIRED FEATURES:
- Custom dropdown with animations
- Search functionality
- Multi-select support
- Grouped options
- Icons for options
- Keyboard navigation
- Loading states

// REQUIRED PROPS:
interface DropdownProps {
  options: Option[];
  value: string | string[];
  onChange: (value: string | string[]) => void;
  placeholder?: string;
  searchable?: boolean;
  multiSelect?: boolean;
  loading?: boolean;
  disabled?: boolean;
}

// REQUIRED STYLING:
className="relative"
dropdownClassName="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg max-h-60 overflow-y-auto"
```

#### **Modals/Dialogs**
```typescript
// REQUIRED FEATURES:
- Backdrop blur effect
- Smooth enter/exit animations
- Close on backdrop click
- Close on Escape key
- Focus trap for accessibility
- Responsive design
- Loading states

// REQUIRED PROPS:
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
}

// REQUIRED STYLING:
className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4"
modalClassName="bg-white dark:bg-gray-900 rounded-2xl drop-shadow-xl w-full max-w-[620px] max-h-[90vh] overflow-y-auto"
```

### **3. Navigation Components**

#### **Navigation Bar**
```typescript
// REQUIRED FEATURES:
- Responsive design (mobile hamburger menu)
- Active state indicators
- User profile dropdown
- Notifications bell
- Search functionality
- Breadcrumb navigation
- Dark mode toggle

// REQUIRED PROPS:
interface NavbarProps {
  user?: User;
  notifications?: Notification[];
  onSearch?: (query: string) => void;
  onLogout?: () => void;
}

// REQUIRED STYLING:
className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700"
```

#### **Sidebar**
```typescript
// REQUIRED FEATURES:
- Collapsible design
- Nested navigation
- Icon + text labels
- Active state highlighting
- Hover effects
- Mobile responsive

// REQUIRED PROPS:
interface SidebarProps {
  items: NavItem[];
  activeItem?: string;
  collapsed?: boolean;
  onItemClick?: (item: NavItem) => void;
}

// REQUIRED STYLING:
className="bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-full"
```

### **4. Data Visualization Components**

#### **Charts (MonthlyBarChart, etc.)**
```typescript
// REQUIRED FEATURES:
- Responsive design
- Interactive tooltips
- Zoom and pan capabilities
- Export functionality
- Loading states
- Empty states
- Color-coded data

// REQUIRED PROPS:
interface ChartProps {
  data: ChartData[];
  type: 'bar' | 'line' | 'pie' | 'doughnut';
  title?: string;
  loading?: boolean;
  onDataPointClick?: (point: ChartDataPoint) => void;
}

// REQUIRED STYLING:
className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6"
```

#### **Progress Indicators**
```typescript
// REQUIRED FEATURES:
- Animated progress bars
- Multiple types (linear, circular, steps)
- Color-coded states
- Loading animations
- Success/error states

// REQUIRED PROPS:
interface ProgressProps {
  value: number;
  max: number;
  type?: 'linear' | 'circular' | 'steps';
  color?: 'blue' | 'green' | 'red' | 'yellow';
  showLabel?: boolean;
  animated?: boolean;
}

// REQUIRED STYLING:
className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2"
```

### **5. Feedback Components**

#### **Notifications/Toasts**
```typescript
// REQUIRED FEATURES:
- Auto-dismiss after 5 seconds
- Manual dismiss button
- Multiple types (success, error, warning, info)
- Stack multiple notifications
- Smooth animations
- Accessible announcements

// REQUIRED PROPS:
interface ToastProps {
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  onDismiss?: () => void;
}

// REQUIRED STYLING:
className="fixed top-4 right-4 z-50 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg p-4"
```

#### **Loading States**
```typescript
// REQUIRED FEATURES:
- Skeleton loaders
- Spinner animations
- Progress indicators
- Loading text
- Different sizes

// REQUIRED PROPS:
interface LoadingProps {
  type?: 'spinner' | 'skeleton' | 'progress';
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  progress?: number;
}

// REQUIRED STYLING:
className="flex items-center justify-center"
spinnerClassName="animate-spin rounded-full border-2 border-gray-300 border-t-blue-600"
```

## 🔧 **Integration Requirements**

### **State Management**
```typescript
// Use React hooks for local state
const [state, setState] = useState();

// Use context for global state
const { user, client, accounts } = useAuth();

// Use custom hooks for complex logic
const { data, loading, error, refetch } = useQuery();
```

### **API Integration**
```typescript
// All API calls must use fetch with proper error handling
const response = await fetch('/api/endpoint', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  },
  body: JSON.stringify(data),
});

if (!response.ok) {
  throw new Error(`HTTP error! status: ${response.status}`);
}

const result = await response.json();
```

### **Error Handling**
```typescript
// All components must handle errors gracefully
try {
  // API call or complex operation
} catch (error) {
  console.error('Error:', error);
  // Show user-friendly error message
  setError('Something went wrong. Please try again.');
}
```

### **Performance Optimization**
```typescript
// Use React.memo for expensive components
export default React.memo(ComponentName);

// Use useMemo for expensive calculations
const expensiveValue = useMemo(() => {
  return calculateExpensiveValue(data);
}, [data]);

// Use useCallback for event handlers
const handleClick = useCallback(() => {
  // Handler logic
}, [dependencies]);
```

## 🎯 **Component-Specific Instructions**

### **For Data Tables**
1. **Implement sorting**: Click column headers to sort
2. **Add pagination**: Show 10-50 items per page with navigation
3. **Include search**: Real-time search across all columns
4. **Bulk actions**: Checkbox selection with action buttons
5. **Responsive design**: Horizontal scroll on mobile
6. **Loading states**: Skeleton rows while loading
7. **Empty states**: Helpful message when no data
8. **Export options**: CSV and PDF export buttons

### **For Forms**
1. **Real-time validation**: Show errors as user types
2. **Success feedback**: Green checkmarks for valid fields
3. **Loading states**: Disable form during submission
4. **Auto-save**: Save draft data periodically
5. **Keyboard shortcuts**: Enter to submit, Esc to cancel
6. **Accessibility**: Proper labels and ARIA attributes
7. **Mobile optimization**: Touch-friendly inputs

### **For Modals**
1. **Backdrop blur**: Modern glass effect
2. **Smooth animations**: Enter/exit with Framer Motion
3. **Focus management**: Trap focus within modal
4. **Keyboard support**: Escape to close
5. **Responsive sizing**: Adapt to screen size
6. **Loading states**: Show spinner during operations
7. **Error handling**: Display errors within modal

### **For Charts**
1. **Responsive design**: Adapt to container size
2. **Interactive tooltips**: Show data on hover
3. **Color coding**: Consistent color scheme
4. **Loading states**: Skeleton or spinner
5. **Empty states**: Message when no data
6. **Export options**: PNG, SVG, PDF export
7. **Accessibility**: Screen reader support

## 🚀 **Quality Assurance Checklist**

### **Before Integration**
- [ ] **TypeScript**: All props properly typed
- [ ] **Responsive**: Tested on mobile, tablet, desktop
- [ ] **Dark Mode**: Works in both light and dark themes
- [ ] **Accessibility**: Screen reader compatible
- [ ] **Performance**: No memory leaks or slow renders
- [ ] **Error Handling**: Graceful error states
- [ ] **Loading States**: Proper loading indicators
- [ ] **Animations**: Smooth and purposeful
- [ ] **Keyboard Navigation**: Full keyboard support
- [ ] **Mobile Touch**: Touch-friendly interactions

### **Testing Requirements**
```typescript
// Each component should have:
- Unit tests for core functionality
- Integration tests for API calls
- Visual regression tests for UI changes
- Accessibility tests for screen readers
- Performance tests for render times
```

## 📋 **File Structure Requirements**

```
src/
├── components/
│   ├── ui/                    # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   └── ...
│   ├── data/                  # Data display components
│   │   ├── TransactionTable.tsx
│   │   ├── AccountCard.tsx
│   │   └── ...
│   ├── forms/                 # Form components
│   │   ├── AddAccountModal.tsx
│   │   ├── ClientForm.tsx
│   │   └── ...
│   ├── navigation/            # Navigation components
│   │   ├── NavigationBar.tsx
│   │   ├── Sidebar.tsx
│   │   └── ...
│   └── charts/               # Data visualization
│       ├── MonthlyBarChart.tsx
│       ├── ProgressChart.tsx
│       └── ...
├── hooks/                    # Custom React hooks
│   ├── useAuth.ts
│   ├── useClient.ts
│   └── ...
├── lib/                      # Utility functions
│   ├── api.ts
│   ├── utils.ts
│   └── ...
└── types/                    # TypeScript definitions
    ├── index.ts
    └── ...
```

## 🎨 **Design System Integration**

### **Component Naming Convention**
```typescript
// Use PascalCase for component names
export default function TransactionTable() {}
export default function AddAccountModal() {}
export default function ClientCard() {}

// Use camelCase for props and variables
const [isLoading, setIsLoading] = useState(false);
const handleSubmit = () => {};
```

### **CSS Class Naming**
```css
/* Use Tailwind utility classes */
className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700"

/* For complex components, use BEM-like structure */
className="transaction-table"
className="transaction-table__header"
className="transaction-table__row"
className="transaction-table__cell"
```

## 🔄 **Version Control Requirements**

### **Commit Message Format**
```
feat(component): add new TransactionTable component
fix(modal): resolve backdrop click issue
style(button): update hover animations
docs(readme): add component documentation
test(table): add unit tests for sorting
```

### **Branch Naming**
```
feature/add-transaction-table
fix/modal-accessibility-issues
style/update-button-designs
docs/add-component-documentation
```

## 🚀 **Deployment Checklist**

### **Before Production**
- [ ] **Performance**: Lighthouse score > 90
- [ ] **Accessibility**: WCAG 2.1 AA compliance
- [ ] **SEO**: Meta tags and structured data
- [ ] **Security**: No sensitive data in client code
- [ ] **Error Monitoring**: Sentry or similar integration
- [ ] **Analytics**: User behavior tracking
- [ ] **Testing**: All tests passing
- [ ] **Documentation**: README and API docs updated

---

## 🎯 **Final Notes**

**Remember**: Every component should feel like it belongs in a **professional accounting SaaS platform**. Think **Apple-level polish** with **enterprise-grade functionality**. 

**Quality over quantity**: It's better to build one excellent component than ten mediocre ones.

**User-first design**: Every interaction should feel intuitive and delightful.

**Performance matters**: Fast, smooth, and responsive experiences build trust.

**Accessibility is not optional**: Everyone should be able to use our platform.

---

*Build components that would make Steve Jobs proud! 🚀* 