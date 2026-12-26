/**
 * Returns the array of selected service packages for a booking,
 * supporting both `serviceTypes` (multi-service) and legacy `serviceType`.
 */
export const getBookingServices = (booking) => {
  if (!booking) return [];
  if (Array.isArray(booking.serviceTypes) && booking.serviceTypes.length > 0) {
    return booking.serviceTypes;
  }
  return booking.serviceType ? [booking.serviceType] : [];
};

export const getBookingServicesLabel = (booking) => {
  const services = getBookingServices(booking);
  return services.length > 0 ? services.map((s) => s.name).join(', ') : '—';
};

export const getBookingBaseTotal = (booking) =>
  getBookingServices(booking).reduce((sum, s) => sum + Number(s.basePrice || 0), 0);
