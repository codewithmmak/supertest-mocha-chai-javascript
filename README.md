# JavaScript API Automation with SuperTest, Mocha and Chai

A learning-focused API automation project demonstrating JavaScript API testing against the [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html) practice API.

## Technology stack

- [Node.js](https://nodejs.org/) (use an active or maintenance LTS release)
- [SuperTest](https://github.com/ladjs/supertest) for HTTP requests
- [Mocha](https://mochajs.org/) as the test runner
- [Chai](https://www.chaijs.com/) for assertions
- [Faker](https://fakerjs.dev/) for generated test data
- [Mochawesome](https://github.com/adamgruber/mochawesome) for HTML reports

## Prerequisites

- Node.js and npm
- Git

## Setup

```bash
git clone https://github.com/codewithmmak/supertest-mocha-chai-javascript.git
cd supertest-mocha-chai-javascript
npm ci
```

## Configuration

The default target is the public Restful Booker practice API:

`https://restful-booker.herokuapp.com`

Override it when needed:

```bash
RESTFUL_BOOKER_BASE_URL=https://restful-booker.herokuapp.com npm test
```

The demo API provides public practice credentials (`admin` / `password123`). They are defaults for this public training service, not credentials for a production system. You can override them with `RESTFUL_BOOKER_USERNAME` and `RESTFUL_BOOKER_PASSWORD`.

## Run tests

Run the complete suite and generate an HTML report:

```bash
npm test
```

Run suites individually:

```bash
npm run test:auth
npm run test:bookings
```

The Mochawesome report is generated at `mochawesome-report/mochawesome.html`.

## Current coverage

- API health check
- Authentication with valid and invalid credentials
- Create and retrieve bookings
- Full and partial booking updates
- Authorization checks for protected update operations
- Retrieval of an unknown booking
- Booking deletion and cleanup

The booking scenarios create their own test data and attempt cleanup, rather than depending on fixed booking IDs or shared server state.

## Important notes

Restful Booker is a shared public demo service. It can be reset, rate-limited, or temporarily unavailable. A failure caused by an external service outage should be distinguished from a test assertion failure. This API is intended for functional practice, not load or performance testing.

The current test specs intentionally keep request logic close to the scenarios. The next architecture increment will extract reusable API clients and Service Object Model classes.

## License

See [LICENSE](LICENSE).
