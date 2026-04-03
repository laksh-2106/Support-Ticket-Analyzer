/*
  # Create Support Tickets Table

  1. New Tables
    - `tickets`
      - `id` (uuid, primary key) - Unique ticket identifier
      - `message` (text) - The original support ticket message
      - `category` (text) - Classification: Billing, Technical, Account, Feature Request, Other
      - `priority` (text) - Priority level: P0, P1, P2, P3
      - `urgency_detected` (boolean) - Whether urgency keywords were found
      - `confidence_score` (numeric) - Confidence score for the classification (0-1)
      - `keywords` (jsonb) - Array of detected keywords
      - `created_at` (timestamptz) - Timestamp of ticket creation

  2. Security
    - Enable RLS on `tickets` table
    - Add policy for public read access (for demo purposes)
    - Add policy for public insert access (for demo purposes)

  3. Indexes
    - Index on created_at for efficient sorting
    - Index on category for filtering
*/

CREATE TABLE IF NOT EXISTS tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message text NOT NULL,
  category text NOT NULL,
  priority text NOT NULL,
  urgency_detected boolean DEFAULT false,
  confidence_score numeric(3,2) NOT NULL,
  keywords jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to tickets"
  ON tickets
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access to tickets"
  ON tickets
  FOR INSERT
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_tickets_created_at ON tickets(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tickets_category ON tickets(category);