// ═══════════════════════════════════════════════
//  Shared API helper — include on every page
// ═══════════════════════════════════════════════
const API_BASE = 'http://localhost:3000';

const api = {
  token()      { return localStorage.getItem('authToken') || ''; },
  setToken(t)  { localStorage.setItem('authToken', t); },
  clearToken() { localStorage.removeItem('authToken'); },
  getUser()    { try { return JSON.parse(localStorage.getItem('currentUser') || 'null'); } catch(e) { return null; } },
  setUser(u)   { localStorage.setItem('currentUser', JSON.stringify(u)); },
  clearUser()  { localStorage.removeItem('currentUser'); },
  isLoggedIn() { return !!(this.token() && this.getUser()); },

  async req(method, path, body) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };
    const t = this.token();
    if (t) opts.headers['Authorization'] = 'Bearer ' + t;
    if (body !== undefined) opts.body = JSON.stringify(body);

    let res;
    try {
      res = await fetch(API_BASE + path, opts);
    } catch(e) {
      throw new Error('Cannot connect to server. Make sure node server.js is running.');
    }

    // If server returns HTML instead of JSON (e.g. crashed), give a clear message
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (res.status === 401) {
        // Session expired — clear and redirect to login
        this.clearToken();
        this.clearUser();
        window.location.href = '../Login page/index.html';
        return;
      }
      throw new Error('Server error (status ' + res.status + '). Check that node server.js is running.');
    }

    const data = await res.json();

    if (res.status === 401) {
      // Token expired or invalid — force re-login
      this.clearToken();
      this.clearUser();
      window.location.href = '../Login page/index.html';
      return;
    }

    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  },

  get(path)        { return this.req('GET', path); },
  post(path, body) { return this.req('POST', path, body); },
  put(path, body)  { return this.req('PUT', path, body); },
  del(path)        { return this.req('DELETE', path); },

  async logout() {
    try { await this.post('/api/logout'); } catch(e) {}
    this.clearToken();
    this.clearUser();
  }
};