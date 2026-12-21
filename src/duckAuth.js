export const BASE_URL = 'https://api.nomoreparties.co';
async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, { ...options, headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...options.headers } });
  if (!response.ok) throw new Error(`Ошибка сервера: ${response.status}`);
  return response.json();
}
export function register(username, password, email) { return request('/auth/local/register', { method: 'POST', body: JSON.stringify({ username, password, email }) }); }
export async function authorize(identifier, password) {
  const data = await request('/auth/local', { method: 'POST', body: JSON.stringify({ identifier, password }) });
  if (!data.jwt) throw new Error('Не удалось получить токен.');
  localStorage.setItem('jwt', data.jwt);
  return data;
}
export function getContent(token) { return request('/users/me', { headers: { Authorization: `Bearer ${token}` } }); }
