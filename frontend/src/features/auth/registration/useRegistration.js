import { useState } from 'react';

export const phoneDigits = value => value.replace(/\D/g, '').slice(-10);

export function useRegistration(initial, submit) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  function field(name) {
    return { name, value: data[name], onChange: event => setData(previous => ({ ...previous, [name]: event.target.value })) };
  }
  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    try { await submit(data); }
    catch (reason) { setError(reason.response?.data?.error || reason.message || 'Registration could not be completed.'); }
    finally { setLoading(false); }
  }
  return { data, setData, field, loading, error, handleSubmit };
}
