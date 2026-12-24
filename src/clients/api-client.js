import request from 'supertest';
import { environment } from '../config/environment.js';

/**
 * Thin HTTP client shared by API service objects.
 * Service classes own endpoint paths; this class owns HTTP transport.
 */
export class ApiClient {
  constructor(baseUrl = environment.baseUrl) {
    this.baseUrl = baseUrl;
  }

  get(path, headers = {}) {
    return request(this.baseUrl)
      .get(path)
      .set(headers)
      .timeout({ response: environment.requestTimeout, deadline: environment.requestTimeout });
  }

  post(path, body, headers = {}) {
    return request(this.baseUrl)
      .post(path)
      .set(headers)
      .send(body)
      .timeout({ response: environment.requestTimeout, deadline: environment.requestTimeout });
  }

  put(path, body, headers = {}) {
    return request(this.baseUrl)
      .put(path)
      .set(headers)
      .send(body)
      .timeout({ response: environment.requestTimeout, deadline: environment.requestTimeout });
  }

  patch(path, body, headers = {}) {
    return request(this.baseUrl)
      .patch(path)
      .set(headers)
      .send(body)
      .timeout({ response: environment.requestTimeout, deadline: environment.requestTimeout });
  }

  delete(path, headers = {}) {
    return request(this.baseUrl)
      .delete(path)
      .set(headers)
      .timeout({ response: environment.requestTimeout, deadline: environment.requestTimeout });
  }
}
