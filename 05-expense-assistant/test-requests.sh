#!/usr/bin/env bash
# Usage: npm start (another terminal), then: bash test-requests.sh
URL="${URL:-http://localhost:3000/expenses/chat}"
send() { echo "=== $1"; curl -s -w "\nHTTP %{http_code}\n\n" -X POST "$URL" -H "Content-Type: application/json" -d "$2"; }
ask() { send "$1" "{\"prompt\":\"$1\"}"; }

ask "How much have I spent?"                       # INR 13,500
ask "How much did I spend on food?"                # INR 2,200
ask "Which category is highest?"                   # Shopping
ask "How much budget remains?"                     # INR 6,500
ask "Can I spend another INR 8,000?"               # exceeds by INR 1,500
ask "How can I reduce expenses?"                   # grounded in breakdown
ask "How much did I spend on rent?"                # no recorded category
ask "Where am I spending the most money and how much budget is left?"
send "Empty prompt (expect 400)" '{"prompt":"  "}'

# Bonus: add_expense without and with authorization
send "Add expense WITHOUT authorization" '{"prompt":"Add a food expense of INR 300"}'
send "Add expense WITH authorization" '{"prompt":"Add a food expense of INR 300","authorizeExpenseChanges":true}'
