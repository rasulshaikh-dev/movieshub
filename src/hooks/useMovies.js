import { useEffect, useState } from 'react';

export function useMovies(fetchFunction, dependencyKey) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    async function loadData() {
      setLoading(true);
      setError(null);

      try {
        const result = await fetchFunction(controller.signal);
        if (isMounted) {
          setData(result);
        }
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return;
        }
        if (isMounted) {
          setError(err);
          setData(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [dependencyKey, reloadCount]);

  function retry() {
    setReloadCount((count) => count + 1);
  }

  return { data, loading, error, retry };
}
