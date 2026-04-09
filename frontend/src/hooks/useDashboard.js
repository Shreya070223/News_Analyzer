// hooks/useDashboard.js
// Polls /dashboard every 15 seconds and returns live state.
import { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:8000";
const POLL_MS  = 15000;

export function useDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);
  const [lastFetch, setLastFetch] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE}/dashboard`);
      setData(res.data);
      setError(null);
      setLastFetch(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const manualRefresh = useCallback(async () => {
    await axios.post(`${API_BASE}/refresh`);
    setTimeout(fetchData, 3000); // wait 3s then re-fetch
  }, [fetchData]);

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, POLL_MS);
    return () => clearInterval(id);
  }, [fetchData]);

  return { data, loading, error, lastFetch, manualRefresh };
}
