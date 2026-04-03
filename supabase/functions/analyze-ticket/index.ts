import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface AnalysisResult {
  category: string;
  priority: string;
  urgency_detected: boolean;
  confidence_score: number;
  keywords: string[];
}

const KEYWORD_RULES = {
  billing: {
    keywords: ['bill', 'billing', 'charge', 'payment', 'invoice', 'refund', 'subscription', 'cancel', 'price', 'cost', 'fee', 'paid', 'transaction'],
    weight: 1.0,
  },
  technical: {
    keywords: ['error', 'bug', 'crash', 'not working', 'broken', 'issue', 'problem', 'fail', 'down', 'outage', 'server', 'api', 'code', 'technical', 'malfunction'],
    weight: 1.0,
  },
  account: {
    keywords: ['account', 'login', 'password', 'reset', 'access', 'username', 'email', 'profile', 'settings', 'locked', 'verify', 'authentication'],
    weight: 1.0,
  },
  feature: {
    keywords: ['feature', 'request', 'add', 'new', 'want', 'need', 'suggest', 'improve', 'enhancement', 'would like', 'can you', 'wishlist'],
    weight: 1.0,
  },
};

const URGENCY_KEYWORDS = [
  'urgent', 'asap', 'emergency', 'critical', 'immediately', 'now', 'down', 'outage', 'broken', 'failing', 'stopped working'
];

const PRIORITY_KEYWORDS = {
  p0: ['down', 'outage', 'critical', 'emergency', 'all users', 'production', 'data loss', 'security breach'],
  p1: ['urgent', 'asap', 'not working', 'broken', 'blocking', 'cannot', 'unable to'],
  p2: ['issue', 'problem', 'bug', 'error', 'help'],
  p3: ['question', 'feature', 'request', 'how to', 'wondering', 'suggest'],
};

function analyzeTicket(message: string): AnalysisResult {
  const lowerMessage = message.toLowerCase();
  const words = lowerMessage.split(/\s+/);

  const categoryScores: Record<string, number> = {
    billing: 0,
    technical: 0,
    account: 0,
    feature: 0,
    other: 0,
  };

  const matchedKeywords: string[] = [];

  for (const [category, config] of Object.entries(KEYWORD_RULES)) {
    for (const keyword of config.keywords) {
      if (lowerMessage.includes(keyword)) {
        categoryScores[category] += config.weight;
        if (!matchedKeywords.includes(keyword)) {
          matchedKeywords.push(keyword);
        }
      }
    }
  }

  const maxScore = Math.max(...Object.values(categoryScores));
  let finalCategory = 'Other';

  if (maxScore > 0) {
    const topCategory = Object.entries(categoryScores).find(([, score]) => score === maxScore);
    if (topCategory) {
      finalCategory = topCategory[0].charAt(0).toUpperCase() + topCategory[0].slice(1);
      if (finalCategory === 'Feature') finalCategory = 'Feature Request';
    }
  }

  const urgencyDetected = URGENCY_KEYWORDS.some(keyword => lowerMessage.includes(keyword));

  let priority = 'P3';
  for (const [p, keywords] of Object.entries(PRIORITY_KEYWORDS)) {
    if (keywords.some(keyword => lowerMessage.includes(keyword))) {
      priority = p.toUpperCase();
      break;
    }
  }

  const totalPossibleMatches = Object.values(KEYWORD_RULES).reduce((sum, config) => sum + config.keywords.length, 0);
  const confidence = matchedKeywords.length > 0
    ? Math.min(0.95, 0.5 + (matchedKeywords.length / 10))
    : 0.30;

  return {
    category: finalCategory,
    priority,
    urgency_detected: urgencyDetected,
    confidence_score: Math.round(confidence * 100) / 100,
    keywords: matchedKeywords.slice(0, 10),
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        {
          status: 405,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { message } = await req.json();

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'Message is required and must be a non-empty string' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const analysis = analyzeTicket(message);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: ticket, error: dbError } = await supabase
      .from('tickets')
      .insert({
        message: message.trim(),
        category: analysis.category,
        priority: analysis.priority,
        urgency_detected: analysis.urgency_detected,
        confidence_score: analysis.confidence_score,
        keywords: analysis.keywords,
      })
      .select()
      .single();

    if (dbError) {
      console.error('Database error:', dbError);
      return new Response(
        JSON.stringify({ error: 'Failed to save ticket' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(
      JSON.stringify({
        ticket_id: ticket.id,
        message: ticket.message,
        category: ticket.category,
        priority: ticket.priority,
        urgency_detected: ticket.urgency_detected,
        confidence_score: ticket.confidence_score,
        keywords: ticket.keywords,
        created_at: ticket.created_at,
      }),
      {
        status: 201,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error processing request:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
