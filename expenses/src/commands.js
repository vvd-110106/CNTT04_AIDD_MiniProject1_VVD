const { readData } = require('./store');
const { today } = require('./dates');
const { formatVnd, normalizeCode, isValidMonth, formatMonth, formatDayMonth } = require('./format');

function findCategory(categories, rawCode) {
  const target = normalizeCode(rawCode);
  return categories.find(cat => normalizeCode(cat.code) === target) || null;
}

function listExpenses(args) {
  const month = args[0] !== undefined ? args[0] : today().slice(0, 7);
  if (!isValidMonth(month)) {
    return { code: 1, errors: [`Tháng không hợp lệ: ${month}`] };
  }

  const categories = readData('categories');
  const transactions = readData('transactions');
  const catNames = new Map(categories.map(cat => [cat.code, cat.name]));

  const items = transactions
    .filter(tx => tx.date.slice(0, 7) === month)
    .sort((a, b) => a.date.localeCompare(b.date) || a.code.localeCompare(b.code));

  if (!items.length) {
    return { code: 0, lines: [`Tháng ${formatMonth(month)} chưa có khoản chi nào`] };
  }

  let total = 0;
  const lines = items.map(tx => {
    total += tx.amount;
    const catName = catNames.get(tx.category) || tx.category;
    const note = tx.note && tx.note.trim() ? tx.note : '-';
    return `${tx.code} | ${formatDayMonth(tx.date)} | ${catName} | ${formatVnd(tx.amount)} | ${note}`;
  });
  lines.push(`Tổng: ${formatVnd(total)} (${items.length} khoản)`);
  return { code: 0, lines };
}

module.exports = { findCategory, listExpenses };
