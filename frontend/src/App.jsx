
import { useEffect, useState } from 'react';
import api from './services/api';

function App() {
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const result = await api.get('/', {
          timeout: 10000
        });

        setResponse(result.data);
        setError('');

      } catch (err) {
        console.error('Backend connection error:', err);

        setError(
          err.response?.data?.message ||
          err.message ||
          'Unable to connect to PHP backend'
        );

      } finally {
        setLoading(false);
      }
    };

    checkBackend();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl">

        <h1 className="text-3xl font-bold text-slate-900">
          KaryaPrabandhak
        </h1>

        <p className="mt-2 text-slate-500">
          Frontend and Backend Connectivity Test
        </p>

        {loading && (
          <p className="mt-6 text-blue-500">
            Connecting to PHP backend...
          </p>
        )}

        {error && (
          <div className="mt-6 rounded-lg bg-red-50 p-4 text-red-700">
            <strong>Connection failed</strong>
            <p className="mt-1">{error}</p>
          </div>
        )}

        {response && (
          <div className="mt-6 rounded-lg bg-green-50 p-5">

            <p className="font-semibold text-green-700">
              Backend Connected Successfully!
            </p>

            <p className="mt-3 text-sm text-slate-700">
              {response.message}
            </p>

            <p className="mt-2 text-sm text-slate-600">
              Environment: {response.environment}
            </p>

            <p className="mt-2 text-sm text-slate-600">
              Database: {response.database}
            </p>

          </div>
        )}

      </div>
    </div>
  );
}

export default App;
