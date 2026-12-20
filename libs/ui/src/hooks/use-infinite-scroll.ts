import { useEffect, useRef } from 'react';

interface UseInfiniteScrollOptions {
  hasNextPage: boolean;
  isFetching: boolean;
  isPlaceholderData: boolean;
  fetchNextPage: () => void;
  root?: Element | null;
}

function useInfiniteScroll({
  hasNextPage,
  isFetching,
  isPlaceholderData,
  fetchNextPage,
  root = null,
}: UseInfiniteScrollOptions) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const target = sentinelRef.current;
    if (!target || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const isVisible = entries[0]?.isIntersecting;
        if (isVisible && hasNextPage && !isFetching && !isPlaceholderData) {
          fetchNextPage();
        }
      },
      {
        root,
        rootMargin: '200px 0px', // Trigger when the sentinel is within 200px of the viewports
      },
    );

    observer.observe(target);
    return () => {
      observer.disconnect();
    };
  }, [root, hasNextPage, isFetching, isPlaceholderData, fetchNextPage]);

  return sentinelRef;
}

export { useInfiniteScroll };
