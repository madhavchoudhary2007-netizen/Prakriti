import { useState, useEffect, useCallback } from 'react';
import PlantCard from '../components/PlantCard';
import SearchBar from '../components/SearchBar';
import { api } from '../services/api';

export default function Plants() {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [families, setFamilies] = useState([]);
  const [selectedFamily, setSelectedFamily] = useState('');

  const fetchPlants = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit: 12 };
      if (search) params.q = search;
      if (selectedFamily) params.family = selectedFamily;
      const data = await api.getPlants(params);
      setPlants(data.plants);
      setTotalPages(data.totalPages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, selectedFamily]);

  useEffect(() => {
    fetchPlants();
  }, [fetchPlants]);

  useEffect(() => {
    api.getFamilies().then(setFamilies).catch(() => {});
  }, []);

  function handleSearch(q) {
    setSearch(q);
    setPage(1);
  }

  function handleFamilyFilter(e) {
    setSelectedFamily(e.target.value);
    setPage(1);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold mb-2">Plant Database</h1>
        <p className="text-gray-600">Browse our curated collection of Indian medicinal plants</p>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="flex-1">
          <SearchBar onSearch={handleSearch} placeholder="Search by name, scientific name, or keyword..." />
        </div>
        <select
          value={selectedFamily}
          onChange={handleFamilyFilter}
          className="input-field sm:w-48"
        >
          <option value="">All Families</option>
          {families.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>

      {/* Results */}
      {loading ? (
        <div className="text-center py-12">
          <div className="typing-dot" />
          <div className="typing-dot" />
          <div className="typing-dot" />
          <p className="text-gray-500 mt-4">Loading plants...</p>
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-red-500 mb-2">Failed to load plants</p>
          <p className="text-gray-500 text-sm">{error}</p>
          <button onClick={fetchPlants} className="btn-primary mt-4">Retry</button>
        </div>
      ) : plants.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No plants found matching your search.</p>
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {plants.map((plant) => (
              <PlantCard key={plant.id} plant={plant} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary text-sm disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-gray-600 px-4">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn-secondary text-sm disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
