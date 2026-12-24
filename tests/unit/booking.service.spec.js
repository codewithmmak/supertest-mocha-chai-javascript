import { expect } from 'chai';
import { BookingService } from '../../src/services/booking.service.js';

describe('BookingService', function () {
  let calls;
  let client;
  let service;

  beforeEach(function () {
    calls = [];
    client = {
      get: (...args) => { calls.push({ method: 'get', args }); return Promise.resolve({ status: 200 }); },
      post: (...args) => { calls.push({ method: 'post', args }); return Promise.resolve({ status: 200 }); },
      put: (...args) => { calls.push({ method: 'put', args }); return Promise.resolve({ status: 200 }); },
      patch: (...args) => { calls.push({ method: 'patch', args }); return Promise.resolve({ status: 200 }); },
      delete: (...args) => { calls.push({ method: 'delete', args }); return Promise.resolve({ status: 201 }); }
    };
    service = new BookingService(client);
  });

  it('routes booking retrieval through the API client', async function () {
    await service.getBooking(42);
    expect(calls[0]).to.deep.equal({ method: 'get', args: ['/booking/42'] });
  });

  it('encodes booking identifiers in endpoint paths', async function () {
    await service.getBooking('booking id/with spaces');
    expect(calls[0].args[0]).to.equal('/booking/booking%20id%2Fwith%20spaces');
  });

  it('routes booking creation with the supplied payload', async function () {
    const payload = { firstname: 'Ada' };
    await service.createBooking(payload);
    expect(calls[0]).to.deep.equal({ method: 'post', args: ['/booking', payload] });
  });

  it('lists bookings without adding an empty query string when no filters are supplied', async function () {
    await service.getBookings();
    expect(calls[0]).to.deep.equal({ method: 'get', args: ['/booking'] });
  });

  it('serializes booking filters as URL query parameters', async function () {
    await service.getBookings({ firstname: 'Ada Lovelace', lastname: 'Byron' });
    expect(calls[0].args[0]).to.equal('/booking?firstname=Ada+Lovelace&lastname=Byron');
  });

  it('routes full updates with the token cookie', async function () {
    const payload = { firstname: 'Ada' };
    await service.updateBooking(42, payload, 'token-value');
    expect(calls[0]).to.deep.equal({
      method: 'put',
      args: ['/booking/42', payload, { Cookie: 'token=token-value' }]
    });
  });

  it('routes partial updates with the token cookie', async function () {
    const changes = { additionalneeds: 'Late check-in' };
    await service.partiallyUpdateBooking(42, changes, 'token-value');
    expect(calls[0]).to.deep.equal({
      method: 'patch',
      args: ['/booking/42', changes, { Cookie: 'token=token-value' }]
    });
  });

  it('routes deletion with the token cookie', async function () {
    await service.deleteBooking(42, 'token-value');
    expect(calls[0]).to.deep.equal({
      method: 'delete',
      args: ['/booking/42', { Cookie: 'token=token-value' }]
    });
  });

  it('rejects protected operations when the token is missing', function () {
    const missingTokenError = 'A valid authentication token is required for this operation.';

    expect(() => service.updateBooking(42, {}, '')).to.throw(missingTokenError);
    expect(() => service.partiallyUpdateBooking(42, {}, null)).to.throw(missingTokenError);
    expect(() => service.deleteBooking(42, undefined)).to.throw(missingTokenError);
    expect(calls).to.have.lengthOf(0);
  });
});
