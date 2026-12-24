const baseUrl = process.env.RESTFUL_BOOKER_BASE_URL || 'https://restful-booker.herokuapp.com';

export const environment = Object.freeze({
  baseUrl,
  credentials: Object.freeze({
    username: process.env.RESTFUL_BOOKER_USERNAME || 'admin',
    password: process.env.RESTFUL_BOOKER_PASSWORD || 'password123'
  }),
  requestTimeout: Number(process.env.API_REQUEST_TIMEOUT || 10000)
});

if (!Number.isFinite(environment.requestTimeout) || environment.requestTimeout <= 0) {
  throw new Error('API_REQUEST_TIMEOUT must be a positive number.');
}
