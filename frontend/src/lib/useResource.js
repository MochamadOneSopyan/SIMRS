import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';

/** Ambil daftar dari API, lengkap dengan status memuat, galat, dan muat ulang. */
export function useResource(url) {
  const [state, setState] = useState({ url: null, data: [], error: false });

  const reload = useCallback(
    () =>
      api
        .get(url)
        .then((res) => setState({ url, data: res.data, error: false }))
        .catch(() => setState({ url, data: [], error: true })),
    [url]
  );

  useEffect(() => {
    reload();
  }, [reload]);

  return { data: state.data, error: state.error, loading: state.url !== url, reload };
}
