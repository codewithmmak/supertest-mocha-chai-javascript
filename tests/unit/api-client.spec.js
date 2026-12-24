import { after, before, describe, it } from 'mocha';
import { expect } from 'chai';
import { createServer } from 'node:http';
import { ApiClient } from '../../src/clients/api-client.js';

describe('ApiClient', function () {
  let server;
  let baseUrl;
  let lastRequest;

  before(async function () {
    server = createServer(async (req, res) => {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const body = Buffer.concat(chunks).toString();
      lastRequest = {
        method: req.method,
        url: req.url,
        headers: req.headers,
        body: body ? JSON.parse(body) : undefined
      };
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ received: lastRequest }));
    });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async function () {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  });

  it('sends GET requests with headers', async function () {
    const response = await new ApiClient(baseUrl).get('/health', { 'x-test-token': 'abc' });
    expect(response.status).to.equal(200);
    expect(lastRequest.method).to.equal('GET');
    expect(lastRequest.url).to.equal('/health');
    expect(lastRequest.headers['x-test-token']).to.equal('abc');
  });

  it('sends POST requests with JSON body and headers', async function () {
    const payload = { name: 'Sample booking' };
    await new ApiClient(baseUrl).post('/bookings', payload, { authorization: 'Bearer test' });
    expect(lastRequest.method).to.equal('POST');
    expect(lastRequest.url).to.equal('/bookings');
    expect(lastRequest.body).to.deep.equal(payload);
    expect(lastRequest.headers.authorization).to.equal('Bearer test');
  });

  it('sends PUT requests with JSON body', async function () {
    const payload = { name: 'Updated booking' };
    await new ApiClient(baseUrl).put('/bookings/1', payload);
    expect(lastRequest.method).to.equal('PUT');
    expect(lastRequest.url).to.equal('/bookings/1');
    expect(lastRequest.body).to.deep.equal(payload);
  });

  it('sends PATCH requests with JSON body', async function () {
    const payload = { firstname: 'Updated' };
    await new ApiClient(baseUrl).patch('/bookings/1', payload);
    expect(lastRequest.method).to.equal('PATCH');
    expect(lastRequest.url).to.equal('/bookings/1');
    expect(lastRequest.body).to.deep.equal(payload);
  });

  it('sends DELETE requests with headers', async function () {
    await new ApiClient(baseUrl).delete('/bookings/1', { cookie: 'token=abc' });
    expect(lastRequest.method).to.equal('DELETE');
    expect(lastRequest.url).to.equal('/bookings/1');
    expect(lastRequest.headers.cookie).to.equal('token=abc');
  });
});
