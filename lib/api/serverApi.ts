import type { AxiosResponse } from 'axios';
import { cookies } from 'next/headers';
import type { Note } from '@/types/note';
import type { User } from '@/types/user';
import { api } from './api';
import type { FetchNotesParams, FetchNotesResponse } from './clientApi';

interface SessionResponse {
  success: boolean;
}

async function getCookieHeaders() {
  const cookieStore = await cookies();
  return { Cookie: cookieStore.toString() };
}

export async function fetchNotes({
  page,
  perPage = 12,
  search,
  tag,
}: FetchNotesParams): Promise<FetchNotesResponse> {
  const { data } = await api.get<FetchNotesResponse>('/notes', {
    params: { page, perPage, search: search || undefined, tag },
    headers: await getCookieHeaders(),
  });
  return data;
}

export async function fetchNoteById(id: string): Promise<Note> {
  const { data } = await api.get<Note>(`/notes/${id}`, {
    headers: await getCookieHeaders(),
  });
  return data;
}

export async function getMe(): Promise<User> {
  const { data } = await api.get<User>('/users/me', {
    headers: await getCookieHeaders(),
  });
  return data;
}

// Повертає всю відповідь: proxy потрібні заголовки set-cookie
export async function checkSession(): Promise<AxiosResponse<SessionResponse>> {
  return api.get<SessionResponse>('/auth/session', {
    headers: await getCookieHeaders(),
  });
}
