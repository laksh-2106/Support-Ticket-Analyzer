import { useEffect, useState } from 'react';
import { History, AlertCircle } from 'lucide-react';

interface Ticket {
  id: string;
  message: string;
  category: string;
  priority: string;
  urgency_detected: boolean;
  confidence_score: number;
  keywords: string[];
  created_at: string;
}

interface TicketsListProps {
  refreshTrigger: number;
}

export function TicketsList({ refreshTrigger }: TicketsListProps) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTickets();
  }, [refreshTrigger]);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError(null);
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/list-tickets`;
      const response = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch tickets');
      }

      const data = await response.json();
      setTickets(data.tickets || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'P0':
        return 'bg-red-100 text-red-800';
      case 'P1':
        return 'bg-orange-100 text-orange-800';
      case 'P2':
        return 'bg-yellow-100 text-yellow-800';
      case 'P3':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Billing':
        return 'bg-blue-100 text-blue-800';
      case 'Technical':
        return 'bg-purple-100 text-purple-800';
      case 'Account':
        return 'bg-teal-100 text-teal-800';
      case 'Feature Request':
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3 text-red-800">
        <AlertCircle size={20} />
        <span>{error}</span>
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <History size={48} className="mx-auto mb-3 opacity-50" />
        <p>No tickets analyzed yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-gray-700 font-semibold mb-4">
        <History size={20} />
        <h3 className="text-lg">Recent Tickets ({tickets.length})</h3>
      </div>

      <div className="space-y-3">
        {tickets.map((ticket) => (
          <div
            key={ticket.id}
            className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <p className="text-gray-800 flex-1 line-clamp-2">{ticket.message}</p>
              <span className="text-xs text-gray-500 whitespace-nowrap">
                {formatDate(ticket.created_at)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2 py-1 rounded text-xs font-medium ${getCategoryColor(ticket.category)}`}>
                {ticket.category}
              </span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                {ticket.priority}
              </span>
              {ticket.urgency_detected && (
                <span className="px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-800">
                  Urgent
                </span>
              )}
              <span className="text-xs text-gray-600 ml-auto">
                {(ticket.confidence_score * 100).toFixed(0)}% confidence
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
