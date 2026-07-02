import conf from '../conf/conf.js';
import { Client, Account, ID } from 'appwrite';

class AuthService {
  constructor() {
    this.client = new Client()
      .setEndpoint(conf.appwriteUrl)
      .setProject(conf.appwriteProjectId);

    this.account = new Account(this.client);
  }

  /** 
   * 1) SIGN UP: create a real UUID 
   * 2) then log in 
   */
  async createAccount({ email, password, name }) {
    try {
      const userId = ID.unique();              // ← always a valid 36-char ID
      console.log('Generated userId:', userId);

      const userAccount = await this.account.create(
        userId,     // must be a valid ID (no “@” or “.”)
        email,      // your user’s email
        password,   // their password (≥8 chars)
        name        // display name
      );

      // now immediately log them in
      return this.login({ email, password });
    } catch (error) {
      console.error('createAccount error:', error);
      throw error;
    }
  }

  /**
   * LOGIN: use createEmailPasswordSession,
   * which correctly handles email/password logins
   */
  async login({ email, password }) {
    try {
      if (typeof this.account.createEmailPasswordSession === 'function') {
        // new v1.5+ method
        return await this.account.createEmailPasswordSession(email, password);
      }
      // fallback for slightly older v1.4 SDKs
      return await this.account.createEmailSession(email, password);
    } catch (error) {
      console.error('login error:', error);
      throw error;
    }
  }

  async getCurrentUser() {
    try {
      return await this.account.get();
    } catch (error) {
      console.error('getCurrentUser error:', error);
      return null;
    }
  }

  async logout() {
    try {
      await this.account.deleteSessions();
    } catch (error) {
      console.error('logout error:', error);
    }
  }
}

export default new AuthService();
