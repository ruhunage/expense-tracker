![Finora Expense Tracker Banner](./public/finora-banner.png)

# 💳 Finora — Personal Finance & Expense Tracker

Finora is a modern, portfolio-grade personal finance and expense intelligence web application built with **React**, **Vite**, **JavaScript**, and **custom CSS**. Designed with a clean light-theme fintech SaaS interface—combining deep navy surfaces, crisp white cards, and subtle indigo/blue accents—Finora turns income, expenses, budgets, and cashflow trends into an interactive, responsive workspace.

---

## 📋 Project Overview

Finora provides a five-view personal treasury and ledger experience (**Overview**, **Transactions**, **Analytics**, **Budgets**, and **Settings**) powered by reactive in-memory state and curated 2026 sample data (`src/data/mockData.js`). Every change—adding, editing, or deleting a transaction, adjusting a category budget, toggling an account, or switching currencies—updates KPI metrics, charts, budget progress bars, and live notifications immediately across the interface.

> **Note:** The application currently runs purely on the frontend with in-memory session state (no backend, database, or `localStorage` persistence). You can reset any session edits back to the default sample dataset at any time from **Settings → Restore Sample Dataset**.

---

## ✨ Key Features

### 1. 📊 Financial Overview Dashboard
- **Real-Time KPI Summary Cards:** Tracks **Total Net Balance**, **Monthly / Total Income**, **Monthly / Total Expenses**, and **Net Savings**, complete with trend sparklines and period-over-period percentage deltas.
- **Period Switcher:** Toggle between **Dec 2026**, **Nov 2026**, and **All Time** to inspect specific monthly activity or combined records.
- **Finora Platinum Card & Budget Watchlist:** Displays available liquidity, monthly savings goal, and top spending category limits at a glance.
- **Quick CSV Export:** Download the active period's transactions directly as a `.csv` file.

### 2. 📈 Interactive Charts & Data Visualizations
- **Income vs. Expenses (`IncomeExpenseChart`):** Grouped bar comparison with a net savings line overlay, **6M / 12M** timeframe toggle, and hover tooltips showing monthly income, expenses, and net saved.
- **Spending by Category (`CategoryDonutChart`):** Interactive SVG donut ring with hover segment highlighting, center total readout, and category percentage share legend.
- **Monthly Spending Analytics (`MonthlyAnalyticsChart`):** Smooth spline area chart with **Cumulative** vs. **Daily** view modes, planned budget pace reference line, and daily hover tooltips.

### 3. 🧾 Transaction Ledger & CRUD Management
- **Full CRUD Workflows:** Add income or expense entries, edit existing records, and delete entries with a confirmation dialog (`ConfirmDeleteModal`).
- **Form Validation:** Validates titles, positive finite amounts, and `YYYY-MM-DD` dates, with support for recurring flags, settlement status (`Completed` / `Pending`), counterparty/merchant names, and notes.
- **Search, Filtering & Sorting:** Global and inline search across titles, merchants, categories, and notes; filter by **Type** (`All`, `Income`, `Expenses`), **Category**, **Account**, and **Date** (`All Dates`, `December 2026`, `November 2026`, `Last 7 Days`, or `Custom Date Range`); and sort by newest/oldest date or highest/lowest amount.
- **Filtered Summary & Export:** Live calculation of filtered inflows, outflows, net cashflow, and one-click CSV export of filtered rows.

### 4. 🔍 Deep-Dive Spending Analytics
- **Cashflow Intelligence Banner:** Compares current savings rate against your 6-month average, shows daily burn rate, fixed recurring spend, and projected month-end spending.
- **Month Comparison:** Switch analytics between **Dec 2026** and **Nov 2026**.
- **Top Merchants & Category Variance:** Ranks top counterparties by spend and displays each category's share, budget ceiling, and remaining headroom.

### 5. 🎯 Budget Tracking & Category Limits
- **Overall Utilization Tracker:** Summarizes total monthly spending against your combined category budgets.
- **Status Indicators & Filters:** Automatically classifies each of the 8 expense categories as **On Track**, **Near Limit**, or **Over Budget** (based on your configurable warning threshold) with quick status filter tabs.
- **Live Limit Editing:** Adjust any category's monthly ceiling via `BudgetEditModal` with quick preset buttons or custom amounts.

### 6. ⚙️ Settings, Profile, Currency & Notifications
- **Profile & Savings Targets:** Edit your name, role, email (with validation), monthly savings goal, and emergency reserve target (reflected in the sidebar vault progress card).
- **Multi-Currency Display:** Switch between **USD (`$`)**, **EUR (`€`)**, **GBP (`£`)**, and **LKR (`Rs`)** with automatic conversion across KPIs, charts, modals, and tables.
- **Notification Center & Preferences:** Live topbar alerts for budget thresholds, large expenses, and cashflow digests with **Mark read** support; plus toggles for **Budget Threshold Alerts**, **Weekly Cashflow Digest**, **Compact Ledger Density**, warning percentage (`70%` / `80%` / `90%`), and large-expense threshold.
- **Connected Accounts:** Include or exclude individual accounts (**Finora Operating**, **Platinum Rewards**, **High-Yield Vault**) from your total net balance.

### 7. 📱 Responsive Desktop, Tablet & Mobile UI
- Adaptive grid breakpoints (`1220px`, `960px`, `640px`, `480px`) with a slide-over navigation drawer on smaller screens.

---

## 🛠️ Technologies Used

| Technology | Purpose |
| :--- | :--- |
| **React (`^19.1.0`)** | Component-based UI architecture and reactive in-memory state (`useState`, `useMemo`, `useEffect`, `useRef`) |
| **Vite (`^6.3.5`)** | Fast local development server with HMR and production bundling |
| **JavaScript (ES Modules / JSX)** | Application logic, state management, formatters, and CSV export |
| **Custom CSS (`tokens.css`, `global.css`)** | Design system tokens, responsive CSS grid, glassmorphic topbar, modals, and smooth transitions |
| **Lucide React (`^0.511.0`)** | Consistent vector iconography across navigation, KPIs, actions, and categories |
| **Custom Inline SVG** | Interactive bar, donut, and spline area charts plus brand and empty-state illustrations |
| **Google Fonts** | `Plus Jakarta Sans`, `Inter`, and `JetBrains Mono` typography with `tabular-nums` alignment |

---

## 📁 Project Structure

```text
expense-tracker/
├── public/
│   ├── favicon.svg                  # Finora app icon
│   └── finora-banner.png            # README showcase banner
├── src/
│   ├── components/
│   │   ├── BudgetEditModal.jsx      # Modal for adjusting category monthly budgets
│   │   ├── CategoryDonutChart.jsx   # Interactive SVG spending allocation donut chart
│   │   ├── CategoryIcon.jsx         # Lucide icon mapper for transaction categories
│   │   ├── ConfirmDeleteModal.jsx   # Confirmation dialog before deleting a transaction
│   │   ├── Illustrations.jsx        # Custom SVG logo mark, vault, banner & empty-state artwork
│   │   ├── IncomeExpenseChart.jsx   # Interactive 6M/12M Income vs. Expenses SVG chart
│   │   ├── KpiCard.jsx              # Reusable summary metric card with delta pill & sparkline
│   │   ├── MonthlyAnalyticsChart.jsx# Cumulative & daily spending burn-rate spline chart
│   │   ├── Sidebar.jsx              # Deep-navy navigation sidebar & Emergency Reserve widget
│   │   ├── Topbar.jsx               # Sticky header with search, notifications, quick add & profile
│   │   ├── TransactionModal.jsx     # Add / Edit transaction modal with form validation
│   │   └── TransactionTable.jsx     # Reusable sortable/filterable transactions table
│   ├── data/
│   │   └── mockData.js              # Curated 2026 sample transactions, categories, accounts & defaults
│   ├── styles/
│   │   ├── global.css               # Layout shell, components, modals, and responsive breakpoints
│   │   └── tokens.css               # Color palette, shadows, typography, radii & spacing variables
│   ├── utils/
│   │   └── formatters.js            # Multi-currency conversion/formatting, date/percent & CSV export
│   ├── views/
│   │   ├── AnalyticsView.jsx        # Burn rate, savings velocity, top merchants & variance table
│   │   ├── BudgetsView.jsx          # Monthly allocation banner & per-category budget cards
│   │   ├── OverviewView.jsx         # Executive dashboard view
│   │   ├── SettingsView.jsx         # Profile, currency, preferences, accounts & dataset reset
│   │   └── TransactionsView.jsx     # Full searchable, filterable & sortable transactions ledger
│   ├── App.jsx                      # Root state orchestration, modals, notifications & view routing
│   └── main.jsx                     # React application entry point
├── .gitignore
├── index.html
├── package.json
└── vite.config.js
```

---

## 📦 Installation Instructions

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **npm** (comes bundled with Node.js)

### Setup
1. **Clone the repository:**
   ```bash
   git clone https://github.com/ruhunage/expense-tracker.git
   ```
2. **Navigate into the project directory:**
   ```bash
   cd expense-tracker
   ```
3. **Install dependencies:**
   ```bash
   npm install
   ```

---

## 🚀 How to Run the Application Locally

Start the Vite development server:
```bash
npm run dev
```
Then open the local URL printed in your terminal (typically `http://localhost:5173/`).

### Additional Scripts
- **Expose dev server on your local network:**
  ```bash
  npm run dev -- --host 0.0.0.0
  ```
- **Create a production build:**
  ```bash
  npm run build
  ```
- **Preview the production build locally:**
  ```bash
  npm run preview
  ```
https://astonishing-malabi-e4f38d.netlify.app
---

## 🔮 Future Improvements

- **Backend & Database Persistence:** Connect to a REST/GraphQL backend and database (e.g., PostgreSQL) so transactions, budgets, and profile settings persist across sessions.
- **Authentication & Multi-User Support:** Add secure user sign-in and personal workspace isolation.
- **Automated Recurring Entries:** Automatically generate scheduled monthly income and subscription transactions.
- **CSV / Bank Statement Import:** Allow importing transactions from bank exports alongside the existing CSV export.
- **Automated Test Suite in CI:** Add unit and end-to-end tests into a continuous integration workflow.
