import { faker } from '@faker-js/faker';

/**
 * Creates isolated booking data for a test. Dates are deliberately stable
 * so generated data remains valid regardless of the current calendar date.
 */
export function buildBooking(overrides = {}) {
  const booking = {
    firstname: faker.person.firstName(),
    lastname: faker.person.lastName(),
    totalprice: faker.number.int({ min: 100, max: 1500 }),
    depositpaid: faker.datatype.boolean(),
    bookingdates: {
      checkin: '2030-06-01',
      checkout: '2030-06-07'
    },
    additionalneeds: 'Breakfast'
  };

  return {
    ...booking,
    ...overrides,
    bookingdates: {
      ...booking.bookingdates,
      ...(overrides.bookingdates || {})
    }
  };
}
