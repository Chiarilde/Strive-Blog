// Layer API centralizzato: tutte le chiamate al backend passano da qui.
// L'URL base arriva dalla env REACT_APP_API_URL (vedi .env / Vercel).

const BASE_URL = (
	process.env.REACT_APP_API_URL || "http://localhost:3001"
).replace(/\/$/, "");

const TOKEN_KEY = "accessToken";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);
export const isLoggedIn = () => Boolean(getToken());

// Wrapper fetch: aggiunge JSON headers + Authorization, gestisce errori e parsing.
const request = async (path, { method = "GET", body, auth = false } = {}) => {
	const headers = { "Content-Type": "application/json" };
	if (auth) {
		const token = getToken();
		if (token) headers.Authorization = `Bearer ${token}`;
	}

	const res = await fetch(`${BASE_URL}${path}`, {
		method,
		headers,
		body: body ? JSON.stringify(body) : undefined,
	});

	if (!res.ok) {
		let detail = "";
		try {
			detail = await res.text();
		} catch (e) {
			/* ignore */
		}
		throw new Error(`Errore ${res.status} su ${method} ${path}: ${detail}`);
	}

	// Alcune risposte (es. 204) non hanno corpo JSON.
	const text = await res.text();
	return text ? JSON.parse(text) : null;
};

// --- Blog ---
export const getBlogs = () => request("/blogs");
export const getBlog = (id) => request(`/blogs/${id}`);
export const createBlog = (body) =>
	request("/blogs", { method: "POST", body, auth: true });
export const deleteBlog = (id) =>
	request(`/blogs/${id}`, { method: "DELETE", auth: true });

// --- Auth ---
export const login = (email, password) =>
	request("/login", { method: "POST", body: { email, password } });
export const register = (body) => request("/authors", { method: "POST", body });
export const getMe = () => request("/login/me", { auth: true });
