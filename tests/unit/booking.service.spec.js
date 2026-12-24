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

  it('should route booking retrieval through the API client', async function () {
    await service.getBooking(42);
    expect(calls[0]).to.deep.equal({ method: 'get', args: ['/booking/42'] });
  });

  it('should route booking creation through the API client', async function () {
    const payload = { firstname: 'Ada' };
    await service.createBooking(payload);
    expect(calls[0]).to.deep.equal({ method: 'post', args: ['/booking', payload] });
  });

  it('should attach the token cookie to protected operations', async function () {
    await service.updateBooking(42, { firstname: 'Ada' }, 'token-value');
    expect(calls[0].args[2]).to.deep.equal({ Cookie: 'token=token-value' });
  });

  it('should reject protected operations when the token is missing', function () {
    expect(() => service.authHeaders()).to.throw('A valid authentication token is required');
  });

  it('should encode booking identifiers in endpoint paths', async function () {
    await service.getBooking('booking id');
    expect(calls[0].args[0]).to.equal('/booking/booking%20id');
  });
});
