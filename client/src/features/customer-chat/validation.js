export function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}
// The pinned M02 handler counts UTF-16 code units, unlike auth's code-point limit.
export const validateText = (value) =>
  typeof value !== 'string' || !value.trim() || value.trim().length > 3000
    ? 'Nhập nội dung từ 1 đến 3.000 ký tự.'
    : null;
export const preselectedPackage = (id, catalogue) =>
  catalogue?.services.flatMap((service) => service.packages).some((item) => item.id === id) ? id : '';
// The ID comes from the address bar, so only a booking ID may enter the message.
export const bookingHelpText = (id) =>
  /^GS-(?:\d+|[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12})$/u.test(id ?? '')
    ? `Chào studio, lịch ${id} chưa thể cọc vì trùng giờ. Studio giúp mình kiểm tra khung giờ khác nhé.`
    : '';
export function validateOpening(mode, draft, catalogue) {
  const errors = {};
  if (
    draft.packageId &&
    !catalogue?.services.flatMap((item) => item.packages).some((item) => item.id === draft.packageId)
  )
    errors.packageId = 'Chọn gói có trong danh mục.';
  if (mode === 'text') {
    const error = validateText(draft.text);
    if (error) errors['message.text'] = error;
  } else {
    if (!catalogue?.shootTypes.some((item) => item.id === draft.shootTypeId))
      errors['message.request.shootTypeId'] = 'Chọn loại buổi chụp.';
    if (!validDate(draft.preferredDate)) errors['message.request.preferredDate'] = 'Chọn ngày hợp lệ.';
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(draft.preferredTime))
      errors['message.request.preferredTime'] = 'Nhập giờ theo HH:mm.';
    if (
      !Array.isArray(draft.extraIds) ||
      new Set(draft.extraIds).size !== draft.extraIds.length ||
      !draft.extraIds.every((id) => catalogue?.extras.some((item) => item.id === id))
    )
      errors['message.request.extraIds'] = 'Chọn dịch vụ thêm có trong danh mục, mỗi dịch vụ một lần.';
  }
  return errors;
}
export function openingBody(mode, draft) {
  return {
    packageId: draft.packageId || null,
    message:
      mode === 'text'
        ? { type: 'text', text: draft.text.trim() }
        : {
            type: 'booking_request',
            request: {
              shootTypeId: draft.shootTypeId,
              preferredDate: draft.preferredDate,
              preferredTime: draft.preferredTime,
              extraIds: draft.extraIds,
            },
          },
  };
}
