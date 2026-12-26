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

  it('matches enum objects regardless of property order', function () {
    const schema = { enum: [{ code: 'OK', details: { active: true, count: 2 } }] };
    expect(validateSchema({ details: { count: 2, active: true }, code: 'OK' }, schema)).to.deep.equal([]);
  });

  it('matches enum arrays by value and order', function () {
    const schema = { enum: [['read', 'write'], ['read']] };
    expect(validateSchema(['read', 'write'], schema)).to.deep.equal([]);
    expect(validateSchema(['write', 'read'], schema)).to.deep.equal(['$ must be one of: ["read","write"], ["read"]']);
  });

  it('reports readable JSON values when an enum does not match', function () {
    const errors = validateSchema({ code: 'NO' }, { enum: [{ code: 'OK' }] });
    expect(errors).to.deep.equal(['$ must be one of: {"code":"OK"}']);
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

  it('validates every array item and reports its nested index', function () {
    const errors = validateSchema(
      [{ id: 1 }, { id: 'invalid' }, {}],
      { type: 'array', items: { type: 'object', required: ['id'], properties: { id: { type: 'integer' } } } }
    );

    expect(errors).to.deep.equal([
      '$[1].id must be integer',
      '$[2].id is required'
    ]);
  });

  it('accepts values exactly on numeric minimum and maximum boundaries', function () {
    const schema = { type: 'number', minimum: 10, maximum: 20 };

    expect(validateSchema(10, schema)).to.deep.equal([]);
    expect(validateSchema(20, schema)).to.deep.equal([]);
  });

  it('reports values below minimum and above maximum', function () {
    const schema = { type: 'number', minimum: 10, maximum: 20 };

    expect(validateSchema(9, schema)).to.deep.equal(['$ must be >= 10']);
    expect(validateSchema(21, schema)).to.deep.equal(['$ must be <= 20']);
  });

  it('supports a list of allowed types including null', function () {
    const schema = { type: ['string', 'null'] };

    expect(validateSchema('optional text', schema)).to.deep.equal([]);
    expect(validateSchema(null, schema)).to.deep.equal([]);
    expect(validateSchema(false, schema)).to.deep.equal(['$ must be string or null']);
  });

  it('rejects non-finite numbers for number schemas', function () {
    expect(validateSchema(Number.NaN, { type: 'number' })).to.deep.equal(['$ must be number']);
    expect(validateSchema(Number.POSITIVE_INFINITY, { type: 'number' })).to.deep.equal(['$ must be number']);
  });

  it('distinguishes object, array and null types', function () {
    expect(validateSchema({}, { type: 'object' })).to.deep.equal([]);
    expect(validateSchema([], { type: 'array' })).to.deep.equal([]);
    expect(validateSchema(null, { type: 'null' })).to.deep.equal([]);
    expect(validateSchema([], { type: 'object' })).to.deep.equal(['$ must be object']);
    expect(validateSchema(null, { type: 'object' })).to.deep.equal(['$ must be object']);
  });

  it('validates boolean and integer types without coercion', function () {
    expect(validateSchema(true, { type: 'boolean' })).to.deep.equal([]);
    expect(validateSchema(0, { type: 'boolean' })).to.deep.equal(['$ must be boolean']);
    expect(validateSchema(12, { type: 'integer' })).to.deep.equal([]);
    expect(validateSchema(12.5, { type: 'integer' })).to.deep.equal(['$ must be integer']);
    expect(validateSchema('12', { type: 'integer' })).to.deep.equal(['$ must be integer']);
  });

  it('accepts strings exactly at the minimum length boundary', function () {
    const schema = { type: 'string', minLength: 3 };

    expect(validateSchema('abc', schema)).to.deep.equal([]);
    expect(validateSchema('abcd', schema)).to.deep.equal([]);
    expect(validateSchema('ab', schema)).to.deep.equal(['$ must contain at least 3 characters']);
  });

  it('compares primitive enum values strictly without type coercion', function () {
    const schema = { enum: [1, '1', true, null] };

    expect(validateSchema(1, schema)).to.deep.equal([]);
    expect(validateSchema('1', schema)).to.deep.equal([]);
    expect(validateSchema(true, schema)).to.deep.equal([]);
    expect(validateSchema(null, schema)).to.deep.equal([]);
    expect(validateSchema(false, schema)).to.deep.equal(['$ must be one of: 1, "1", true, null']);
  });
});
