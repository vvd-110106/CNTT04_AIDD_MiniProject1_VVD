const { readData } = require('./store');
const { today } = require('./dates');
const { formatVnd, formatMonth } = require('./format');
const { findCategory } = require('./commands');

function daysLeftInMonth(todayStr) {
  const [year, month, day] = String(todayStr).split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return daysInMonth - day + 1;
}

function floorThousand(amount) {
  return Math.floor(amount / 1000) * 1000;
}

function formatBudgetLine(label, spent, limit, daysLeft) {
  if (spent > limit) {
    return `${label}: đã vượt ${formatVnd(spent - limit)}`;
  }
  const remain = limit - spent;
  const perDay = floorThousand(remain / daysLeft);
  return `${label}: còn ${formatVnd(remain)} (${formatVnd(perDay)}/ngày)`;
}

function budgetCommand(args) {
  if (args.length > 1) {
    return { code: 1, errors: ['Cách dùng: node src/app.js budget [mã danh mục]'] };
  }

  const now = today();
  const month = now.slice(0, 7);
  const daysLeft = daysLeftInMonth(now);
  const categories = readData('categories');
  const transactions = readData('transactions');

  const spentByCategory = new Map();
  for (const tx of transactions) {
    if (tx.date.slice(0, 7) !== month) continue;
    spentByCategory.set(tx.category, (spentByCategory.get(tx.category) || 0) + tx.amount);
  }

  const header = `Tháng ${formatMonth(month)} (còn ${daysLeft} ngày):`;

  if (args.length === 1) {
    const trimmed = args[0].trim();
    const category = findCategory(categories, trimmed);
    if (!category) {
      return { code: 1, errors: [`Không có danh mục ${trimmed}`] };
    }
    const spent = spentByCategory.get(category.code) || 0;
    return { code: 0, lines: [header, formatBudgetLine(category.name, spent, category.limit, daysLeft)] };
  }

  let totalSpent = 0;
  let totalLimit = 0;
  const lines = [header];
  for (const cat of categories) {
    const spent = spentByCategory.get(cat.code) || 0;
    totalSpent += spent;
    totalLimit += cat.limit;
    lines.push(formatBudgetLine(cat.name, spent, cat.limit, daysLeft));
  }
  lines.push(formatBudgetLine('Tổng cả tháng', totalSpent, totalLimit, daysLeft));
  return { code: 0, lines };
}

module.exports = { daysLeftInMonth, floorThousand, formatBudgetLine, budgetCommand };
