import { faker } from '@faker-js/faker';
import { expect } from 'chai';
import request from 'supertest';

const baseUrl = process.env.RESTFUL_BOOKER_BASE_URL || 'https://restful-booker.herokuapp.com';
const username = process.env.RESTFUL_BOOKER_USERNAME || 'admin';
const password = process.env.RESTFUL_BOOKER_PASSWORD || 'password123';

describe('Restful Booker - Booking API', function () {
  this.timeout(15000);

  let token;
  let bookingId;
  let bookingData;
  let createdBooking;

  before(async function () {
    const authResponse = await request(baseUrl)
      .post('/auth')
      .send({ username, password });

    expect(authResponse.status).to.equal(200);
    expect(authResponse.body.token).to.be.a('string').and.not.empty;
    token = authResponse.body.token;

    bookingData = {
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

    const createResponse = await request(baseUrl)
      .post('/booking')
      .send(bookingData);

    expect(createResponse.status).to.equal(200);
    expect(createResponse.body.bookingid).to.be.a('number');
    bookingId = createResponse.body.bookingid;
    createdBooking = createResponse.body.booking;
  });

  after(async function () {
    if (!bookingId || !token) return;

    await request(baseUrl)
      .delete(`/booking/${bookingId}`)
      .set('Cookie', `token=${token}`);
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
    const response = await request(baseUrl).get(`/booking/${bookingId}`);

    expect(response.status).to.equal(200);
    expect(response.body).to.include({
      firstname: bookingData.firstname,
      lastname: bookingData.lastname,
      totalprice: bookingData.totalprice,
      depositpaid: bookingData.depositpaid
    });
    expect(response.body.bookingdates).to.deep.equal(bookingData.bookingdates);
  });

  it('should reject a protected update when authentication is missing', async function () {
    const response = await request(baseUrl)
      .put(`/booking/${bookingId}`)
      .send(bookingData);

    expect(response.status).to.equal(403);
  });

  it('should reject retrieval of a non-existent booking', async function () {
    const response = await request(baseUrl).get('/booking/999999999');

    expect(response.status).to.equal(404);
  });

  it('should update the complete booking when authenticated', async function () {
    const updatedBooking = {
      ...bookingData,
      firstname: 'Updated',
      lastname: 'Guest',
      additionalneeds: 'Breakfast and airport transfer'
    };

    const response = await request(baseUrl)
      .put(`/booking/${bookingId}`)
      .set('Cookie', `token=${token}`)
      .send(updatedBooking);

    expect(response.status).to.equal(200);
    expect(response.body).to.include({
      firstname: 'Updated',
      lastname: 'Guest',
      additionalneeds: 'Breakfast and airport transfer'
    });
    bookingData = updatedBooking;
  });

  it('should partially update the booking when authenticated', async function () {
    const response = await request(baseUrl)
      .patch(`/booking/${bookingId}`)
      .set('Cookie', `token=${token}`)
      .send({ additionalneeds: 'Late check-in' });

    expect(response.status).to.equal(200);
    expect(response.body.additionalneeds).to.equal('Late check-in');
    bookingData.additionalneeds = 'Late check-in';
  });

  it('should delete the booking when authenticated', async function () {
    const response = await request(baseUrl)
      .delete(`/booking/${bookingId}`)
      .set('Cookie', `token=${token}`);

    expect(response.status).to.equal(201);
    bookingId = null;
  });
});
