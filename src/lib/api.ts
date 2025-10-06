export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = (window as any).__AUTH_TOKEN__ as string | undefined;
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const res = await fetch(path, { ...options, headers });
  if (!res.ok) {
    let msg = 'Request failed';
    try { const j = await res.json(); msg = j.error || msg; } catch {}
    throw new Error(msg);
  }
  return res;
}

export async function loadConversations() {
  const res = await apiFetch('/api/conversations');
  return res.json();
}

export async function saveConversation(conversationId: string, conversation: any) {
  const res = await apiFetch(`/api/conversations/${conversationId}`, {
    method: 'PUT',
    body: JSON.stringify(conversation),
  });
  return res.json();
}

export async function deleteConversationRemote(conversationId: string) {
  const res = await apiFetch(`/api/conversations/${conversationId}`, { method: 'DELETE' });
  return res.json();
}

