const bookingProperties = {
  firstname: { type: 'string', minLength: 1 },
  lastname: { type: 'string', minLength: 1 },
  totalprice: { type: 'number', minimum: 0 },
  depositpaid: { type: 'boolean' },
  bookingdates: {
    type: 'object',
    required: ['checkin', 'checkout'],
    properties: {
      checkin: { type: 'string', minLength: 1 },
      checkout: { type: 'string', minLength: 1 }
    },
    additionalProperties: false
  },
  additionalneeds: { type: ['string', 'null'] }
};

export const bookingSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  type: 'object',
  required: ['firstname', 'lastname', 'totalprice', 'depositpaid', 'bookingdates'],
  properties: bookingProperties,
  additionalProperties: false
};

export const createBookingResponseSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  type: 'object',
  required: ['bookingid', 'booking'],
  properties: {
    bookingid: { type: 'integer', minimum: 1 },
    booking: bookingSchema
  },
  additionalProperties: false
};
