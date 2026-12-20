import { CURRENCY_CONFIG } from '../data/mockData';

export function fromBaseUsd(amountInUsd, currencyCode = 'USD') {
  const cfg = CURRENCY_CONFIG[currencyCode] || CURRENCY_CONFIG.USD;
  return (Number(amountInUsd) || 0) * cfg.rate;
}

export function toBaseUsd(amountInCurrency, currencyCode = 'USD') {
  const cfg = CURRENCY_CONFIG[currencyCode] || CURRENCY_CONFIG.USD;
  return (Number(amountInCurrency) || 0) / cfg.rate;
}

export function formatCurrency(amountInUsd, currencyCode = 'USD', options = {}) {
  const cfg = CURRENCY_CONFIG[currencyCode] || CURRENCY_CONFIG.USD;
  const converted = (Number(amountInUsd) || 0) * cfg.rate;
  const { compact = false, showSign = false, decimals = currencyCode === 'LKR' ? 0 : 2 } = options;

  const absVal = Math.abs(converted);
  let formatted;

  if (compact && absVal >= 1000) {
    const kVal = absVal / 1000;
    formatted = `${cfg.symbol}${kVal >= 100 ? kVal.toFixed(0) : kVal.toFixed(1)}k`;
  } else {
    formatted = `${cfg.symbol}${absVal.toLocaleString(cfg.locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;
  }

  if (converted < 0) return `-${formatted}`;
  if (showSign && converted > 0) return `+${formatted}`;
  return formatted;
}

export function formatDate(dateStr, format = 'medium') {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  if (format === 'short') {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatPercent(value, decimals = 1) {
  const num = Number(value) || 0;
  return `${num.toFixed(decimals)}%`;
}

export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function exportTransactionsCsv(transactions, categoryMap, accountMap) {
  const headers = ['Date', 'Title', 'Merchant', 'Category', 'Type', 'Amount (USD)', 'Account', 'Status', 'Notes'];
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const rows = transactions.map((tx) => [
    tx.date,
    tx.title,
    tx.merchant,
    categoryMap[tx.categoryId]?.name || tx.categoryId,
    tx.type,
    tx.amount.toFixed(2),
    accountMap[tx.accountId]?.name || tx.accountId,
    tx.status,
    tx.notes || '',
  ]);

  const csvContent = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'finora-transactions-2026.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
