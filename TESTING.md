# Testing Guide

## Manual Testing Scenarios

### Test Case 1: Billing Issue
**Input**: "I was charged twice for my subscription this month. Can I get a refund?"

**Expected Output**:
- Category: Billing
- Priority: P2
- Urgency: Normal
- Keywords: charged, subscription, refund

### Test Case 2: Critical Technical Issue
**Input**: "Our production server is down and all users are affected. This is an emergency!"

**Expected Output**:
- Category: Technical
- Priority: P0
- Urgency: Urgent
- Keywords: production, server, down, emergency, all users

### Test Case 3: Account Access
**Input**: "I forgot my password and need to reset it ASAP"

**Expected Output**:
- Category: Account
- Priority: P1
- Urgency: Urgent
- Keywords: password, reset, asap

### Test Case 4: Feature Request
**Input**: "Would be great if you could add dark mode to the application"

**Expected Output**:
- Category: Feature Request
- Priority: P3
- Urgency: Normal
- Keywords: add, feature

### Test Case 5: Generic Question
**Input**: "How do I export my data?"

**Expected Output**:
- Category: Other
- Priority: P3
- Urgency: Normal
- Keywords: (minimal matches)

## Testing the API

### Using curl

**Analyze a ticket**:
```bash
curl -X POST https://hmivzbpwhoeiqqvgryeb.supabase.co/functions/v1/analyze-ticket \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"message": "I cannot login to my account, this is urgent!"}'
```

**List tickets**:
```bash
curl https://hmivzbpwhoeiqqvgryeb.supabase.co/functions/v1/list-tickets \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json"
```

## Validation Checklist

- [ ] Billing keywords correctly categorize as Billing
- [ ] Technical keywords correctly categorize as Technical
- [ ] Account keywords correctly categorize as Account
- [ ] Feature request keywords correctly categorize as Feature Request
- [ ] Multiple category keywords use the highest scoring category
- [ ] Urgency keywords set urgency_detected to true
- [ ] Priority keywords correctly assign P0-P3 levels
- [ ] Confidence score increases with more keyword matches
- [ ] Database successfully stores analyzed tickets
- [ ] List endpoint returns tickets in chronological order (newest first)
- [ ] Error handling works for invalid input
- [ ] Loading states display correctly in UI
- [ ] Results panel updates after analysis
- [ ] Tickets list refreshes after new analysis

## Classification Logic Examples

### Multi-Category Example
**Input**: "I have a billing error, my invoice shows the wrong amount"

**Analysis**:
- Billing keywords: billing (1), invoice (1) = 2 points
- Technical keywords: error (1) = 1 point
- Winner: Billing (highest score)

### Priority Override Example
**Input**: "The application crashed and I lost my work"

**Analysis**:
- Contains "crashed" → P2 (from error keywords)
- Does not contain P0 or P1 specific keywords
- Final Priority: P2

### Urgency Detection Example
**Input**: "System is down, need help immediately!"

**Analysis**:
- Contains "down" and "immediately" → urgency_detected = true
- Priority: P0 (contains "down")
- Category: Technical

## Performance Expectations

- Ticket analysis: < 500ms
- Database insert: < 200ms
- List retrieval: < 300ms
- UI response time: < 1 second total
