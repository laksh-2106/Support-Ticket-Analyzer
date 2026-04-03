import { useState } from 'react';
import { TicketForm } from './components/TicketForm';
import { TicketResult } from './components/TicketResult';
import { TicketsList } from './components/TicketsList';
import { Headphones, AlertCircle } from 'lucide-react';

interface AnalysisResult {
  ticket_id: string;
  message: string;
  category: string;
  priority: string;
  urgency_detected: boolean;
  confidence_score: number;
  keywords: string[];
  created_at: string;
}

function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleAnalyze = async (message: string) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-ticket`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || 'Failed to analyze ticket');
      }

      const data = await response.json();
      setResult(data);
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Headphones size={40} className="text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">Support Ticket Analyzer</h1>
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            AI-powered ticket classification using local keyword analysis and priority detection
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Submit Ticket</h2>
              <TicketForm onAnalyze={handleAnalyze} isLoading={isLoading} />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3 text-red-800">
                <AlertCircle size={20} />
                <span>{error}</span>
              </div>
            )}

            {result && <TicketResult result={result} />}
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <TicketsList refreshTrigger={refreshTrigger} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
