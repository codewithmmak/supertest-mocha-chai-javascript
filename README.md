# JavaScript API Automation with SuperTest, Mocha and Chai

A learning-focused API automation project demonstrating maintainable JavaScript API testing against the [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html) practice API.

## Technology stack

- [Node.js](https://nodejs.org/) (use an active or maintenance LTS release)
- [SuperTest](https://github.com/ladjs/supertest) for HTTP requests
- [Mocha](https://mochajs.org/) as the test runner
- [Chai](https://www.chaijs.com/) for assertions
- [Faker](https://fakerjs.dev/) for generated test data
- [Mochawesome](https://github.com/adamgruber/mochawesome) for HTML reports

## Architecture: Service Object Model

The tests use a layered Service Object Model:

- **Test specifications** describe API behavior and business scenarios.
- **Service objects** (`AuthService`, `BookingService`) expose operations using domain language and own endpoint paths.
- **API client** centralizes SuperTest transport, request timeouts and HTTP verbs.
- **Configuration** centralizes the base URL, credentials and request timeout.
- **Factories** generate isolated test data.

Tests should not duplicate endpoint construction or authentication headers. Add new API capabilities through service methods and keep scenario assertions in the test layer.

```text
tests/
  ├── authentication specs
  ├── booking specs
  └── unit specs
          |
          v
src/services/
  ├── auth.service.js
  └── booking.service.js
          |
          v
src/clients/api-client.js
          |
          v
Restful Booker API

src/config/       Environment configuration
src/factories/    Generated test data
```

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

Supported environment variables:

| Variable | Purpose | Default |
|---|---|---|
| `RESTFUL_BOOKER_BASE_URL` | API base URL | Public Restful Booker URL |
| `RESTFUL_BOOKER_USERNAME` | Demo username | `admin` |
| `RESTFUL_BOOKER_PASSWORD` | Demo password | `password123` |
| `API_REQUEST_TIMEOUT` | Request timeout in milliseconds | `10000` |

The demo credentials are defaults for this public training service, not credentials for a production system. Override them using environment variables when necessary. Do not commit real credentials.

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

## API contract validation

Reusable schemas live in `src/schemas/` and the validator/assertion helpers live in `src/validation/`. Booking creation and retrieval responses are checked against their contracts so missing fields, incorrect types, nested shape changes and unexpected properties are caught close to the API boundary.

The included validator deliberately supports a documented subset of JSON Schema keywords (`type`, `required`, `properties`, `additionalProperties`, `items`, `enum`, `minLength`, `minimum` and `maximum`). It is not a complete Draft-07 implementation. If the project later needs broader schema features or external schema interoperability, replace this focused helper with a standards-compliant validator such as Ajv.

## Current coverage

- Authentication with valid and invalid credentials
- Create and retrieve bookings
- Full and partial booking updates
- Authorization checks for protected update operations
- Retrieval of an unknown booking
- Booking deletion and cleanup
- JSON Schema-style response contracts for booking creation and retrieval
- Isolated unit tests for service routing, authentication headers and contract validation

Booking scenarios generate their own data and clean up created records. The public demo API is shared, however, so test data and availability can be affected by external users or service resets.

## Continuous integration

GitHub Actions runs unit tests on Node.js 22 and 24 and the live API suite on Node.js 22. The public Restful Booker service can reject hosted CI traffic with HTTP 418 or rate-limit it with HTTP 429. In those two explicit upstream cases, the booking suite is reported as skipped with the HTTP status and reason; other unexpected statuses and test assertion failures still fail the job. A skipped booking suite is not evidence that the live booking scenarios passed.

## Important notes

Restful Booker is a shared public demo service. It can be reset, rate-limited, or temporarily unavailable. A failure caused by an external service outage should be distinguished from a test assertion failure. This API is intended for functional practice, not load or performance testing.

## License

See [LICENSE](LICENSE).
