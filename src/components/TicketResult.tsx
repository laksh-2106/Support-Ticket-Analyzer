import { AlertCircle, Tag, Flag, TrendingUp, CheckCircle } from 'lucide-react';

interface TicketResultProps {
  result: {
    category: string;
    priority: string;
    urgency_detected: boolean;
    confidence_score: number;
    keywords: string[];
  };
}

export function TicketResult({ result }: TicketResultProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'P0':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'P1':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'P2':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'P3':
        return 'bg-green-100 text-green-800 border-green-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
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

  return (
    <div className="bg-white rounded-lg border-2 border-green-200 shadow-sm p-6 space-y-4">
      <div className="flex items-center gap-2 text-green-700 font-semibold">
        <CheckCircle size={24} />
        <h3 className="text-lg">Analysis Complete</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Tag size={16} />
            <span className="font-medium">Category</span>
          </div>
          <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(result.category)}`}>
            {result.category}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Flag size={16} />
            <span className="font-medium">Priority</span>
          </div>
          <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${getPriorityColor(result.priority)}`}>
            {result.priority}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <AlertCircle size={16} />
            <span className="font-medium">Urgency</span>
          </div>
          <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
            result.urgency_detected ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-600'
          }`}>
            {result.urgency_detected ? 'Urgent' : 'Normal'}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <TrendingUp size={16} />
            <span className="font-medium">Confidence</span>
          </div>
          <div className="text-lg font-semibold text-gray-900">
            {(result.confidence_score * 100).toFixed(0)}%
          </div>
        </div>
      </div>

      {result.keywords.length > 0 && (
        <div className="space-y-2 pt-2 border-t">
          <div className="text-sm font-medium text-gray-600">Detected Keywords</div>
          <div className="flex flex-wrap gap-2">
            {result.keywords.map((keyword, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium"
              >
                {keyword}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
