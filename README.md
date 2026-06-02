# Modern Admin Dashboard

A fully-featured, enterprise-level admin dashboard built with React.js, Vite, and Tailwind CSS with multi-language support and dark/light mode theme switching.

## 🎯 Features

### Core Functionality
- ✅ **Authentication System** - Login page with mock authentication
- ✅ **Protected Routes** - Automatic redirect to login for unauthenticated users
- ✅ **Responsive Design** - Mobile-friendly layout with collapsible sidebar
- ✅ **Light/Dark Mode** - Theme toggle with localStorage persistence
- ✅ **Multi-language Support** - 4 languages: English, Russian, Uzbek (Latin & Cyrillic)
- ✅ **localStorage Persistence** - Auth token and theme preference are saved

### Dashboard Components
- **KPI Cards** - 6 summary cards with key metrics and trend indicators
- **Combo Chart** - Interactive stacked bar chart + line chart showing monthly dynamics
- **Data Tables** - Two searchable, sortable tables with mock data:
  - Top 10 organizations by USD sum
  - Top 10 goods by TIF TH code
- **Filter Bar** - Date range, grouping, regime, and TIF code filters
- **Header** - Search bar, notifications, theme toggle, language switcher, profile dropdown
- **Sidebar** - Collapsible navigation menu with responsive behavior

### Design & Architecture
- **Modern UI/UX** - Enterprise-grade design with Tailwind CSS
- **Component-Based** - Reusable components (KPICard, ComboChart, DataTable, FilterBar)
- **Clean Folder Structure** - Organized by concerns (components, pages, store, i18n, hooks)
- **State Management** - Redux Toolkit for auth and theme management
- **Type Safety** - JavaScript with prop validation
- **Accessibility** - ARIA attributes, keyboard navigation support

## 📁 Project Structure

```
src/
├── components/
│   ├── Sidebar.jsx          # Responsive sidebar navigation
│   ├── Header.jsx           # Header with search, notifications, theme toggle
│   ├── KPICard.jsx          # Reusable metric card component
│   ├── ComboChart.jsx       # Stacked bar + line chart
│   ├── DataTable.jsx        # Sortable, searchable data table
│   ├── FilterBar.jsx        # Filter controls
│   └── ProtectedRoute.jsx   # Route protection wrapper
├── pages/
│   ├── LoginPage.jsx        # Login with language and theme controls
│   └── DashboardPage.jsx    # Main dashboard
├── store/
│   ├── index.js             # Redux store configuration
│   ├── authSlice.js         # Authentication state
│   └── themeSlice.js        # Theme state management
├── hooks/
│   ├── useAuth.js           # Auth context hook
│   └── useTheme.js          # Theme context hook
├── i18n/
│   ├── index.js             # i18next configuration
│   └── locales/
│       ├── en.json          # English translations
│       ├── ru.json          # Russian translations
│       ├── uz.json          # Uzbek (Latin) translations
│       └── uz-Cyrillic.json # Uzbek (Cyrillic) translations
├── styles/
│   └── globals.css          # Global Tailwind styles
├── App.jsx                  # Root component with auth protection
└── main.jsx                 # Application entry point
```

## 🚀 Getting Started

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```
The app will be available at `http://localhost:5173`

### Build
```bash
npm run build
```

## 🔑 Login Credentials

The app uses mock authentication - you can use any email and password to login:
- **Email:** `test@example.com`
- **Password:** `password123`

Or any other email/password combination.

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Frontend Framework** | React 18.3.1 |
| **Build Tool** | Vite 5.0.8 |
| **Styling** | Tailwind CSS 3.4.1 |
| **State Management** | Redux Toolkit 1.9.7 |
| **Data Fetching** | TanStack Query 5.45.0 |
| **Charting** | Recharts 2.10.3 |
| **Localization** | react-i18next 13.5.0 |
| **Icons** | Lucide React 0.294.0 |
| **UI Components** | Custom components + Tailwind utilities |

## 🌍 Language Support

The dashboard supports 4 languages with instant switching:
- **English** - Default language
- **Russian** (Русский)
- **Uzbek (Latin)** - O'zbek
- **Uzbek (Cyrillic)** - Ўзбек

Language preference is saved to localStorage and persists across sessions.

## 🎨 Theme Support

- **Light Mode** - Clean, bright interface for daytime usage
- **Dark Mode** - Easy on the eyes for nighttime usage
- Theme preference is saved to localStorage

## 📊 Mock Data

The dashboard includes comprehensive mock data:
- **Chart Data:** 12 months of import/export/USD data
- **Organizations Table:** 5 sample organizations with metrics
- **Goods Table:** 5 sample goods with TIF codes

All data is easily customizable by editing the mock data in `DashboardPage.jsx`.

## 🔐 Authentication & Security

- Authentication state is managed via Redux
- User token and user data are stored in localStorage
- Protected routes automatically redirect unauthenticated users to login
- Logout clears user session and redirects to login page

## 📱 Responsive Design

The dashboard is fully responsive:
- **Desktop:** Full layout with sidebar always visible
- **Tablet:** Responsive grid layout
- **Mobile:** Collapsible sidebar, stacked layouts

## 🎯 Key Components Explained

### KPICard
Displays a metric with value, trend indicator, and optional subtitle:
```jsx
<KPICard
  title="Total Declarations"
  value="15 420"
  change="8.4"
  subtitle="vs previous period"
  icon="📊"
/>
```

### ComboChart
Displays a chart with stacked bars and line overlay:
- Left Y-axis: Import/Export quantities (bars)
- Right Y-axis: USD amounts (line)

### DataTable
Sortable, searchable table component:
- Click column headers to sort
- Customizable columns and data
- Responsive overflow handling

### FilterBar
Multi-control filter interface:
- Date range picker
- Dropdown selectors
- Text input filters
- Export functionality

## 💾 State Management

### Redux Store Structure
```javascript
{
  auth: {
    user: { id, email, name },
    token: "jwt-token",
    isAuthenticated: boolean
  },
  theme: {
    mode: "light" | "dark"
  }
}
```

## 🌐 Localization System

Uses `react-i18next` with namespace-based translations:
```javascript
const { t } = useTranslation();
<h1>{t('dashboard')}</h1>
```

Each language has complete translations for all UI elements.

## 📈 Performance Optimizations

- Code splitting with dynamic imports
- Memoized components to prevent unnecessary re-renders
- Efficient chart rendering with Recharts
- Lazy loading of images and assets
- LocalStorage caching for user preferences

## 🔧 Customization

### Adding New Languages
1. Create a new JSON file in `src/i18n/locales/`
2. Add the language config in `src/i18n/index.js`
3. Add option in language selector

### Adding New Dashboard Metrics
1. Create new mock data in `DashboardPage.jsx`
2. Add new KPICard component
3. Add corresponding translation keys

### Styling Customization
- Edit `tailwind.config.js` to customize color palette
- Modify `src/styles/globals.css` for global styles
- Override Tailwind classes in component files

## 📝 Notes

- This is a demonstration project with mock data
- For production use, integrate with actual APIs
- Implement proper authentication with JWT tokens
- Add form validation and error handling
- Implement proper routing with React Router
- Add unit and integration tests

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Support

For issues or questions, please open an issue in the repository.

---

**Built with ❤️ using React + Vite + Tailwind CSS**
