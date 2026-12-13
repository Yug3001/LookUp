/**
 * hooks/useFetch.js
 * Generic data-fetching hook used across pages.
 * Handles loading/error state consistently.
 */

import { useState, useEffect, useCallback } from 'react'

/**
 * @param {Function} fetchFn - async function that returns data
 * @param {Array} deps - dependency array (re-fetches when these change)
 */
export function useFetch(fetchFn, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const run = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchFn()
      setData(result)
    } catch (err) {
      setError(err.message || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, deps) // eslint-disable-line

  useEffect(() => { run() }, [run])

  return { data, loading, error, refetch: run }
}
