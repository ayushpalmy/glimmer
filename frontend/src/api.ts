const BASE_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

async function request(path: string, options?: RequestInit) {
  const url = `${BASE_URL}/api${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers as any) },
    ...options,
  });
  return res.json();
}

export const api = {
  googleAuth: (data: { name: string; email: string; avatar: string }) =>
    request('/auth/google', { method: 'POST', body: JSON.stringify(data) }),

  getUser: (userId: string) => request(`/user/${userId}`),

  deleteUser: (userId: string) => request(`/user/${userId}`, { method: 'DELETE' }),

  generateLook: (data: {
    user_id: string;
    style_name: string;
    style_tag?: string;
    photo_base64?: string;
    hex_color?: string;
    reference_photo?: string;
  }) => request('/generate-look', { method: 'POST', body: JSON.stringify(data) }),

  getLooks: (userId: string) => request(`/looks/${userId}`),

  getPlans: () => request('/plans'),

  checkout: (data: { user_id: string; plan: string; currency: string }) =>
    request('/checkout', { method: 'POST', body: JSON.stringify(data) }),
};
