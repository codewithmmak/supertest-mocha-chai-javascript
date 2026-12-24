import { expect } from 'chai';
import { assertSchema, validateSchema } from '../../src/validation/schema-validator.js';
import { bookingSchema, createBookingResponseSchema } from '../../src/schemas/booking.schema.js';

const validBooking = {
  firstname: 'Ada',
  lastname: 'Lovelace',
  totalprice: 150,
  depositpaid: true,
  bookingdates: { checkin: '2026-12-25', checkout: '2026-12-28' },
  additionalneeds: 'Breakfast'
};

describe('API contract validation', function () {
  it('accepts a valid booking payload', function () {
    expect(validateSchema(validBooking, bookingSchema)).to.deep.equal([]);
  });

  it('reports missing required fields and incorrect nested types', function () {
    const errors = validateSchema({
      firstname: '',
      bookingdates: { checkin: 123 }
    }, bookingSchema);

    expect(errors).to.include('$.lastname is required');
    expect(errors).to.include('$.bookingdates.checkout is required');
    expect(errors).to.include('$.firstname must contain at least 1 characters');
    expect(errors).to.include('$.bookingdates.checkin must be string');
  });

  it('rejects unexpected fields to catch contract drift', function () {
    const errors = validateSchema({ ...validBooking, unexpected: true }, bookingSchema);
    expect(errors).to.include('$.unexpected is not allowed');
  });

  it('validates the booking creation response envelope', function () {
    const response = { bookingid: 123, booking: validBooking };
    expect(() => assertSchema(response, createBookingResponseSchema, 'Create booking response')).not.to.throw();
  });

  it('provides readable failures for invalid response contracts', function () {
    expect(() => assertSchema(
      { bookingid: 'not-a-number', booking: validBooking },
      createBookingResponseSchema,
      'Create booking response'
    )).to.throw('Create booking response does not match its contract');
  });
});
