/**
 * Booking service: exposes business-oriented operations, not raw HTTP details.
 */
export class BookingService {
  constructor(apiClient) {
    this.apiClient = apiClient;
  }

  getBooking(id) {
    return this.apiClient.get(`/booking/${encodeURIComponent(id)}`);
  }

  createBooking(booking) {
    return this.apiClient.post('/booking', booking);
  }

  getBookings(filters = {}) {
    const query = new URLSearchParams(filters).toString();
    return this.apiClient.get(query ? `/booking?${query}` : '/booking');
  }

  updateBooking(id, booking, token) {
    return this.apiClient.put(`/booking/${encodeURIComponent(id)}`, booking, this.authHeaders(token));
  }

  partiallyUpdateBooking(id, changes, token) {
    return this.apiClient.patch(`/booking/${encodeURIComponent(id)}`, changes, this.authHeaders(token));
  }

  deleteBooking(id, token) {
    return this.apiClient.delete(`/booking/${encodeURIComponent(id)}`, this.authHeaders(token));
  }

  authHeaders(token) {
    if (!token) throw new Error('A valid authentication token is required for this operation.');
    return { Cookie: `token=${token}` };
  }
}
