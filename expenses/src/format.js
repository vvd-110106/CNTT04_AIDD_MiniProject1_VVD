// Tiện ích định dạng tiền tệ, ngày tháng và chuẩn hóa mã nhập từ dòng lệnh.

function formatAmount(n) {
  return String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatVnd(n) {
  return `${formatAmount(n)} đ`;
}

function normalizeCode(s) {
  return String(s || '').trim().toLowerCase();
}

function isValidMonth(s) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(s || ''));
}

function formatMonth(ym) {
  const [year, month] = String(ym).split('-');
  return `${month}/${year}`;
}

function formatDayMonth(dateStr) {
  const [, month, day] = String(dateStr).split('-');
  return `${day}/${month}`;
}

module.exports = {
  formatAmount,
  formatVnd,
  normalizeCode,
  isValidMonth,
  formatMonth,
  formatDayMonth,
};
