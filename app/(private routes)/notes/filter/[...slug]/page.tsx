import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchNotes } from '@/lib/api/serverApi';
import { tags } from '@/lib/tags';
import NotesClient from './Notes.client';

export const dynamic = 'force-dynamic';

interface NotesProps {
  params: Promise<{ slug: string[] }>;
}

export async function generateMetadata({
  params,
}: NotesProps): Promise<Metadata> {
  const { slug } = await params;
  const filter = slug.join('/');
  const title = `${filter === 'all' ? 'All notes' : `${filter} notes`} | NoteHub`;
  const description =
    filter === 'all'
      ? 'Browse all your notes in NoteHub.'
      : `Browse your notes filtered by the ${filter} tag in NoteHub.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${process.env.NEXT_PUBLIC_API_URL}/notes/filter/${filter}`,
      images: [
        {
          url: 'https://ac.goit.global/fullstack/react/notehub-og-meta.jpg',
          width: 1200,
          height: 630,
          alt: 'NoteHub',
        },
      ],
    },
  };
}

export default async function Notes({ params }: NotesProps) {
  const { slug } = await params;
  const [value] = slug;
  const tag = tags.find((item) => item === value);

  if (slug.length > 1 || (!tag && value !== 'all')) notFound();

  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ['notes', '', 1, tag ?? 'all'],
    queryFn: () => fetchNotes({ page: 1, search: '', tag }),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotesClient key={tag ?? 'all'} tag={tag} />
    </HydrationBoundary>
  );
}
