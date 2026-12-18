const { readData, writeData } = require('./store');
const { today, isDate, formatDate } = require('./dates');
const { formatAmount, formatVnd, normalizeCode, isValidMonth, formatMonth, formatDayMonth } = require('./format');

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

function calcPercent(spent, limit) {
  if (limit <= 0) return 0;
  return Math.floor((spent * 200 + limit) / (2 * limit));
}

function totalExpenses(args) {
  const month = args[0] !== undefined ? args[0] : today().slice(0, 7);
  if (!isValidMonth(month)) {
    return { code: 1, errors: [`Tháng không hợp lệ: ${month}`] };
  }

  const categories = readData('categories');
  const transactions = readData('transactions');
  const spentByCategory = new Map();

  for (const tx of transactions) {
    if (tx.date.slice(0, 7) !== month) continue;
    spentByCategory.set(tx.category, (spentByCategory.get(tx.category) || 0) + tx.amount);
  }

  let grandTotal = 0;
  const lines = categories.map(cat => {
    const spent = spentByCategory.get(cat.code) || 0;
    grandTotal += spent;
    const pct = calcPercent(spent, cat.limit);
    const over = spent > cat.limit ? ' vượt hạn mức' : '';
    return `${cat.name}: ${formatAmount(spent)} / ${formatVnd(cat.limit)} (${pct}%)${over}`;
  });
  lines.push(`Tổng: ${formatVnd(grandTotal)}`);
  return { code: 0, lines };
}

function nextTransactionCode(transactions) {
  let maxNum = 0;
  for (const tx of transactions) {
    const match = String(tx.code || '').match(/(\d+)$/);
    if (match) {
      const num = Number(match[1]);
      if (num > maxNum) maxNum = num;
    }
  }
  return 'GD' + String(maxNum + 1).padStart(3, '0');
}

function addExpense(args) {
  const [dateRaw, amountRaw, catRaw, ...noteParts] = args;
  if (!dateRaw || !amountRaw || !catRaw || !catRaw.trim()) {
    return { code: 1, errors: ['Cách dùng: node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]'] };
  }
  if (!isDate(dateRaw)) {
    return { code: 1, errors: [`Ngày không hợp lệ: ${dateRaw}`] };
  }
  if (dateRaw > today()) {
    return { code: 1, errors: [`Không ghi khoản chi cho ngày sau hôm nay: ${formatDate(dateRaw)}`] };
  }
  if (!/^\d+$/.test(amountRaw) || Number(amountRaw) <= 0 || !Number.isSafeInteger(Number(amountRaw))) {
    return { code: 1, errors: [`Số tiền không hợp lệ: ${amountRaw}`] };
  }

  const trimmedCat = catRaw.trim();
  const categories = readData('categories');
  const category = findCategory(categories, trimmedCat);
  if (!category) {
    return { code: 1, errors: [`Không có danh mục ${trimmedCat}`] };
  }

  const transactions = readData('transactions');
  const amount = Number(amountRaw);
  const code = nextTransactionCode(transactions);
  const note = noteParts.join(' ');
  transactions.push({ code, date: dateRaw, amount, category: category.code, note });
  writeData('transactions', transactions);

  return {
    code: 0,
    lines: [`Đã thêm ${code}: ${formatDate(dateRaw)}, ${category.name}, ${formatVnd(amount)}`],
  };
}

function deleteExpense(args) {
  const rawCode = args[0];
  if (!rawCode || !rawCode.trim()) {
    return { code: 1, errors: ['Cách dùng: node src/app.js delete <mã khoản chi>'] };
  }

  const trimmed = rawCode.trim();
  const target = normalizeCode(trimmed);
  const transactions = readData('transactions');
  const index = transactions.findIndex(tx => normalizeCode(tx.code) === target);
  if (index < 0) {
    return { code: 1, errors: [`Không có khoản chi ${trimmed}`] };
  }

  const tx = transactions[index];
  const txMonth = tx.date.slice(0, 7);
  if (txMonth !== today().slice(0, 7)) {
    return {
      code: 1,
      errors: [`Không xóa được ${tx.code}: khoản chi tháng ${formatMonth(txMonth)} đã chốt`],
    };
  }

  const updated = transactions.filter((_, i) => i !== index);
  writeData('transactions', updated);
  return { code: 0, lines: [`Đã xóa ${tx.code}`] };
}

module.exports = {
  findCategory,
  listExpenses,
  calcPercent,
  totalExpenses,
  nextTransactionCode,
  addExpense,
  deleteExpense,
};
