import { upload } from '@vercel/blob/client';
import type { Event, Photo, User, ContactMessage } from '@/types';

// En dev : '/api' (proxy Vite). En prod : URL Railway (ex: https://xxx.railway.app/api)
const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Erreur réseau' }));
    throw new Error(error.error || `Erreur ${res.status}`);
  }
  return res.json();
}

// Events
export async function getEvents(): Promise<Event[]> {
  return fetchJSON<Event[]>('/events');
}

export async function getAllEvents(): Promise<Event[]> {
  return fetchJSON<Event[]>('/events/admin/all');
}

export async function getSpecialEvents(): Promise<Event[]> {
  return fetchJSON<Event[]>('/events/special/all');
}

export async function getEvent(id: number): Promise<Event> {
  return fetchJSON<Event>(`/events/${id}`);
}

export async function createEvent(data: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>): Promise<Event> {
  return fetchJSON<Event>('/events', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateEvent(id: number, data: Partial<Event>): Promise<Event> {
  return fetchJSON<Event>(`/events/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteEvent(id: number): Promise<void> {
  await fetchJSON(`/events/${id}`, { method: 'DELETE' });
}

// Photos
export async function getPhotos(): Promise<Photo[]> {
  return fetchJSON<Photo[]>('/photos');
}

// Envoi direct du fichier vers Vercel Blob (le serveur ne fait que délivrer un jeton),
// puis enregistrement de la photo en base.
export async function uploadPhoto(formData: FormData): Promise<Photo> {
  const file = formData.get('photo');
  if (!(file instanceof File)) {
    throw new Error('Aucun fichier sélectionné');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Fichier trop lourd (10 Mo maximum)');
  }

  const safeName = file.name.normalize('NFD').replace(/[^\w.-]+/g, '-').toLowerCase();
  const blob = await upload(`photos/${safeName}`, file, {
    access: 'public',
    handleUploadUrl: `${API_BASE}/photos/upload`,
  });

  return fetchJSON<Photo>('/photos', {
    method: 'POST',
    body: JSON.stringify({
      url: blob.url,
      alt: formData.get('alt') || '',
      caption: formData.get('caption') || null,
    }),
  });
}

export async function deletePhoto(id: number): Promise<void> {
  await fetchJSON(`/photos/${id}`, { method: 'DELETE' });
}

export async function updatePhoto(id: number, data: Partial<Photo>): Promise<Photo> {
  return fetchJSON<Photo>(`/photos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// Contact Messages
export async function sendContactMessage(data: { name: string; email: string; subject: string; message: string }): Promise<ContactMessage> {
  return fetchJSON<ContactMessage>('/contact', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getContactMessages(): Promise<ContactMessage[]> {
  return fetchJSON<ContactMessage[]>('/contact');
}

export async function getUnreadMessageCount(): Promise<{ count: number }> {
  return fetchJSON<{ count: number }>('/contact/unread-count');
}

export async function markMessageAsRead(id: number): Promise<ContactMessage> {
  return fetchJSON<ContactMessage>(`/contact/${id}/read`, {
    method: 'PATCH',
  });
}

export async function deleteContactMessage(id: number): Promise<void> {
  await fetchJSON(`/contact/${id}`, { method: 'DELETE' });
}

// Auth
export async function login(email: string, password: string): Promise<User> {
  return fetchJSON<User>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function logout(): Promise<void> {
  await fetchJSON('/auth/logout', { method: 'POST' });
}

export async function getUser(): Promise<User> {
  return fetchJSON<User>('/user');
}
