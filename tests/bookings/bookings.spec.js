import { expect } from 'chai';
import { assertSchema } from '../../src/validation/schema-validator.js';
import { bookingSchema, createBookingResponseSchema } from '../../src/schemas/booking.schema.js';
import {
  ApiClient,
  AuthService,
  BookingService,
  buildBooking,
  environment
} from '../../src/index.js';

describe('Restful Booker - Booking API', function () {
  this.timeout(15000);

  const apiClient = new ApiClient();
  const authService = new AuthService(apiClient);
  const bookingService = new BookingService(apiClient);

  let token;
  let bookingId;
  let bookingData;
  let createdBooking;

  before(async function () {
    const authResponse = await authService.createToken(environment.credentials);

    expect(authResponse.status).to.equal(200);
    expect(authResponse.body.token).to.be.a('string').and.not.empty;
    token = authResponse.body.token;

    bookingData = buildBooking();
    const createResponse = await bookingService.createBooking(bookingData);

    // The public demo service sometimes blocks hosted CI traffic (HTTP 418)
    // or rate-limits it (HTTP 429). Mark only this external dependency as
    // unavailable; do not turn ordinary API errors or assertion failures green.
    if ([418, 429].includes(createResponse.status)) {
      this.skip(`Restful Booker is unavailable to this CI runner (HTTP ${createResponse.status}).`);
    }

    // Capture an ID before assertions so the after hook can clean up even if
    // the response contract or status assertion fails after creation.
    if (Number.isInteger(createResponse.body?.bookingid)) {
      bookingId = createResponse.body.bookingid;
    }

    expect(createResponse.status).to.equal(200);
    assertSchema(createResponse.body, createBookingResponseSchema, 'Create booking response');
    expect(createResponse.body.bookingid).to.be.a('number');
    createdBooking = createResponse.body.booking;
  });

  after(async function () {
    if (!bookingId || !token) return;

    const cleanupResponse = await bookingService.deleteBooking(bookingId, token);
    if (![201, 404].includes(cleanupResponse.status)) {
      throw new Error(`Booking cleanup failed with HTTP ${cleanupResponse.status}`);
    }
    bookingId = null;
  });

  it('should create a booking with generated test data', function () {
    expect(bookingId).to.be.a('number');
    expect(createdBooking).to.include({
      firstname: bookingData.firstname,
      lastname: bookingData.lastname,
      totalprice: bookingData.totalprice,
      depositpaid: bookingData.depositpaid
    });
    expect(createdBooking.bookingdates).to.deep.equal(bookingData.bookingdates);
  });

  it('should retrieve the created booking by ID', async function () {
    const response = await bookingService.getBooking(bookingId);

    expect(response.status).to.equal(200);
    assertSchema(response.body, bookingSchema, 'Get booking response');
    expect(response.body).to.include({
      firstname: bookingData.firstname,
      lastname: bookingData.lastname,
      totalprice: bookingData.totalprice,
      depositpaid: bookingData.depositpaid
    });
    expect(response.body.bookingdates).to.deep.equal(bookingData.bookingdates);
  });

  it('should reject a protected update when authentication is missing', async function () {
    const response = await apiClient.put(`/booking/${bookingId}`, bookingData);

    expect(response.status).to.equal(403);
  });

  it('should reject a protected update with an invalid authentication token', async function () {
    const response = await bookingService.updateBooking(
      bookingId,
      bookingData,
      'invalid-token'
    );

    expect(response.status).to.equal(403);
  });

  it('should reject retrieval of a non-existent booking', async function () {
    const response = await bookingService.getBooking('999999999');

    expect(response.status).to.equal(404);
  });

  it('should update the complete booking when authenticated', async function () {
    const updatedBooking = buildBooking({
      ...bookingData,
      firstname: 'Updated',
      lastname: 'Guest',
      additionalneeds: 'Breakfast and airport transfer'
    });

    const response = await bookingService.updateBooking(bookingId, updatedBooking, token);

    expect(response.status).to.equal(200);
    expect(response.body).to.include({
      firstname: 'Updated',
      lastname: 'Guest',
      additionalneeds: 'Breakfast and airport transfer'
    });
    bookingData = updatedBooking;
  });

  it('should partially update the booking when authenticated', async function () {
    const response = await bookingService.partiallyUpdateBooking(
      bookingId,
      { additionalneeds: 'Late check-in' },
      token
    );

    expect(response.status).to.equal(200);
    expect(response.body.additionalneeds).to.equal('Late check-in');
    bookingData.additionalneeds = 'Late check-in';
  });

  it('should delete the booking when authenticated', async function () {
    const response = await bookingService.deleteBooking(bookingId, token);

    expect(response.status).to.equal(201);
    bookingId = null;
  });
});
