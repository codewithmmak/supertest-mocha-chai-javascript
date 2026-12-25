import { expect } from 'chai';
import { buildBooking } from '../../src/factories/booking.factory.js';

describe('Booking factory', function () {
  it('creates a booking with the expected default shape and valid generated values', function () {
    const booking = buildBooking();

    expect(booking).to.have.all.keys(
      'firstname',
      'lastname',
      'totalprice',
      'depositpaid',
      'bookingdates',
      'additionalneeds'
    );
    expect(booking.firstname).to.be.a('string').and.not.be.empty;
    expect(booking.lastname).to.be.a('string').and.not.be.empty;
    expect(booking.totalprice).to.be.within(100, 1500);
    expect(booking.depositpaid).to.be.a('boolean');
    expect(booking.bookingdates).to.deep.equal({
      checkin: '2030-06-01',
      checkout: '2030-06-07'
    });
    expect(booking.additionalneeds).to.equal('Breakfast');
  });

  it('applies top-level overrides', function () {
    const booking = buildBooking({
      firstname: 'Grace',
      lastname: 'Hopper',
      totalprice: 750,
      depositpaid: true,
      additionalneeds: 'Airport shuttle'
    });

    expect(booking).to.include({
      firstname: 'Grace',
      lastname: 'Hopper',
      totalprice: 750,
      depositpaid: true,
      additionalneeds: 'Airport shuttle'
    });
  });

  it('merges booking date overrides without discarding unspecified defaults', function () {
    const booking = buildBooking({
      bookingdates: { checkin: '2031-01-10' }
    });

    expect(booking.bookingdates).to.deep.equal({
      checkin: '2031-01-10',
      checkout: '2030-06-07'
    });
  });

  it('allows both booking dates to be overridden', function () {
    const booking = buildBooking({
      bookingdates: {
        checkin: '2031-02-01',
        checkout: '2031-02-08'
      }
    });

    expect(booking.bookingdates).to.deep.equal({
      checkin: '2031-02-01',
      checkout: '2031-02-08'
    });
  });

  it('does not mutate the supplied overrides', function () {
    const overrides = {
      firstname: 'Katherine',
      bookingdates: { checkout: '2032-03-15' }
    };
    const originalOverrides = structuredClone(overrides);

    buildBooking(overrides);

    expect(overrides).to.deep.equal(originalOverrides);
  });
});
