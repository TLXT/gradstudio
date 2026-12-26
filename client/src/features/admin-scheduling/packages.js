// Same rule as the API (docs/api/03-chat.md): only these packages give a booking total.
export const hasFixedPrice = (item) =>
  item.priceUnit === 'booking' && !item.isStartingPrice && item.priceVnd >= 2 && item.photoQuota >= 1;

// The package Admin must replace before sending a proposal, or null when the current one works.
// While the catalogue is loading `packages` is null: say nothing and let the API decide.
export function packageProblem(packageId, packages) {
  if (!packageId) return 'Chọn gói dịch vụ trước khi gửi.';
  if (!packages) return null;
  const current = packages.find((item) => item.id === packageId);
  if (current && hasFixedPrice(current)) return null;
  return `Gói ${current ? `“${current.name}”` : 'của hội thoại'} chưa có giá cố định. Chọn gói khác để gửi đề xuất.`;
}
