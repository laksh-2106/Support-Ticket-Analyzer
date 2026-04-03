# Support Ticket Analyzer

A full-stack application that analyzes support tickets using local AI-style logic, persists tickets in a database, and displays results in a clean UI.

## Features

- **POST /analyze-ticket** - Analyze and classify support tickets
- **GET /list-tickets** - Retrieve previously analyzed tickets
- Keyword-based classification into: Billing, Technical, Account, Feature Request, Other
- Priority assignment: P0 (critical), P1 (high), P2 (medium), P3 (low)
- Urgency detection using predefined keywords
- Confidence scoring based on keyword matches
- Real-time UI updates with loading and error states
- Persistent storage using Supabase database

## Architecture

### Backend (Supabase Edge Functions)

**analyze-ticket**
- Accepts POST requests with ticket messages
- Performs keyword-based classification
- Detects urgency signals
- Calculates confidence scores
- Persists analyzed tickets to database
- Returns analysis results

**list-tickets**
- Accepts GET requests
- Retrieves up to 100 most recent tickets
- Returns tickets ordered by creation date (newest first)

### Database Schema

**tickets table**
- `id` (uuid) - Unique identifier
- `message` (text) - Original ticket message
- `category` (text) - Classification result
- `priority` (text) - P0-P3 priority level
- `urgency_detected` (boolean) - Urgency flag
- `confidence_score` (numeric) - Classification confidence (0-1)
- `keywords` (jsonb) - Detected keywords array
- `created_at` (timestamptz) - Creation timestamp

### Frontend (React + TypeScript + Tailwind CSS)

**Components**
- `TicketForm` - Ticket submission interface
- `TicketResult` - Analysis results display
- `TicketsList` - Historical tickets view
- `App` - Main application container

## AI/NLP Logic

### Classification Rules

**Billing Keywords**: bill, billing, charge, payment, invoice, refund, subscription, cancel, price, cost, fee, paid, transaction

**Technical Keywords**: error, bug, crash, not working, broken, issue, problem, fail, down, outage, server, api, code, technical, malfunction

**Account Keywords**: account, login, password, reset, access, username, email, profile, settings, locked, verify, authentication

**Feature Request Keywords**: feature, request, add, new, want, need, suggest, improve, enhancement, would like, can you, wishlist

### Priority Assignment

**P0 (Critical)**: down, outage, critical, emergency, all users, production, data loss, security breach

**P1 (High)**: urgent, asap, not working, broken, blocking, cannot, unable to

**P2 (Medium)**: issue, problem, bug, error, help

**P3 (Low)**: question, feature, request, how to, wondering, suggest

### Urgency Detection

Keywords: urgent, asap, emergency, critical, immediately, now, down, outage, broken, failing, stopped working

### Confidence Scoring

Confidence is calculated based on keyword matches:
- Base confidence: 30% (no matches) or 50% (some matches)
- Increases with more keyword matches
- Capped at 95% maximum

## Setup Instructions

### Prerequisites

- Node.js 18+ installed
- Supabase account (database is pre-configured)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Environment variables are already configured in `.env`:
```
VITE_SUPABASE_URL=<your-supabase-url>
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```

3. Start development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

### Edge Functions Deployment

Edge functions are already deployed to Supabase:
- `analyze-ticket` - POST endpoint for ticket analysis
- `list-tickets` - GET endpoint for retrieving tickets

### Docker Deployment

Build and run using Docker:

```bash
docker build -t ticket-analyzer .
docker run -p 3000:80 ticket-analyzer
```

Or using Docker Compose:

```bash
docker-compose up -d
```

The application will be available at `http://localhost:3000`

## API Usage

### Analyze Ticket

**Endpoint**: `POST /functions/v1/analyze-ticket`

**Request Body**:
```json
{
  "message": "I can't log into my account, this is urgent!"
}
```

**Response**:
```json
{
  "ticket_id": "uuid",
  "message": "I can't log into my account, this is urgent!",
  "category": "Account",
  "priority": "P1",
  "urgency_detected": true,
  "confidence_score": 0.75,
  "keywords": ["account", "login", "urgent"],
  "created_at": "2026-04-03T03:53:00.000Z"
}
```

### List Tickets

**Endpoint**: `GET /functions/v1/list-tickets`

**Response**:
```json
{
  "tickets": [
    {
      "id": "uuid",
      "message": "I can't log into my account, this is urgent!",
      "category": "Account",
      "priority": "P1",
      "urgency_detected": true,
      "confidence_score": 0.75,
      "keywords": ["account", "login", "urgent"],
      "created_at": "2026-04-03T03:53:00.000Z"
    }
  ]
}
```

## Design Decisions

### Local AI Logic
- Uses keyword-based classification instead of external API calls
- Deterministic and predictable results
- No external dependencies or API costs
- Fast response times

### Database Choice
- Supabase (PostgreSQL) for reliable persistence
- Row Level Security (RLS) enabled for security
- Public access policies for demo purposes
- Efficient indexing on frequently queried columns

### Architecture Patterns
- Separation of concerns (Edge Functions for business logic, React for UI)
- Config-driven keyword rules for easy maintenance
- Comprehensive error handling at all layers
- Loading states for better user experience

### Technology Stack
- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite
- **Backend**: Supabase Edge Functions (Deno runtime)
- **Database**: PostgreSQL (via Supabase)
- **Icons**: Lucide React

## Security

- Input validation on all endpoints
- RLS policies enabled on database tables
- CORS headers properly configured
- Environment variables for sensitive data
- No sensitive data exposed in client code

## Future Enhancements

- User authentication and ticket ownership
- Custom keyword rule configuration UI
- Advanced NLP using TF-IDF or similar techniques
- Ticket status tracking and updates
- Email notifications for high-priority tickets
- Analytics dashboard
- Export functionality for ticket data
