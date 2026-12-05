'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useSyncExternalStore, type ReactNode } from 'react';

interface AuthLayoutProps {
  children: ReactNode;
}

const subscribe = () => () => {};

export default function AuthLayout({ children }: AuthLayoutProps) {
  const router = useRouter();
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  // Скидаємо клієнтський кеш маршрутів, щоб proxy перевірив актуальні cookies
  useEffect(() => {
    router.refresh();
  }, [router]);

  return isClient ? children : <p>Loading, please wait...</p>;
}
