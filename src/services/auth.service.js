/**
 * Authentication service for Restful Booker.
 */
export class AuthService {
  constructor(apiClient) {
    this.apiClient = apiClient;
  }

  createToken(credentials) {
    return this.apiClient.post('/auth', credentials);
  }
}
