import { describe, it } from 'mocha';
import { expect } from 'chai';
import { execFileSync } from 'node:child_process';

const environmentModule = new URL('../../src/config/environment.js', import.meta.url).href;

function loadEnvironment(overrides = {}) {
  const env = { ...process.env };
  delete env.RESTFUL_BOOKER_BASE_URL;
  delete env.RESTFUL_BOOKER_USERNAME;
  delete env.RESTFUL_BOOKER_PASSWORD;
  delete env.API_REQUEST_TIMEOUT;
  Object.assign(env, overrides);

  const script = `
    const { environment } = await import(${JSON.stringify(environmentModule)});
    process.stdout.write(JSON.stringify(environment));
  `;
  return execFileSync(process.execPath, ['--input-type=module', '-e', script], {
    env,
    encoding: 'utf8'
  });
}

describe('environment configuration', function () {
  it('uses documented defaults when variables are not set', function () {
    const environment = JSON.parse(loadEnvironment());
    expect(environment.baseUrl).to.equal('https://restful-booker.herokuapp.com');
    expect(environment.credentials).to.deep.equal({ username: 'admin', password: 'password123' });
    expect(environment.requestTimeout).to.equal(10000);
  });

  it('loads base URL, credentials and timeout from environment variables', function () {
    const environment = JSON.parse(loadEnvironment({
      RESTFUL_BOOKER_BASE_URL: 'https://api.example.test',
      RESTFUL_BOOKER_USERNAME: 'test-user',
      RESTFUL_BOOKER_PASSWORD: 'test-password',
      API_REQUEST_TIMEOUT: '2500'
    }));
    expect(environment.baseUrl).to.equal('https://api.example.test');
    expect(environment.credentials).to.deep.equal({ username: 'test-user', password: 'test-password' });
    expect(environment.requestTimeout).to.equal(2500);
  });

  it('rejects a non-positive or non-numeric request timeout', function () {
    for (const timeout of ['0', '-1', 'not-a-number']) {
      let error;
      try {
        loadEnvironment({ API_REQUEST_TIMEOUT: timeout });
      } catch (caught) {
        error = caught;
      }
      expect(error, `expected timeout "${timeout}" to be rejected`).to.exist;
      expect(error.stderr.toString()).to.include('API_REQUEST_TIMEOUT must be a positive number.');
    }
  });
});
