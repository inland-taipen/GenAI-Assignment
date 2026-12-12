#!/usr/bin/env bash
# Usage: npm start (another terminal), then: bash test-requests.sh
# Watch the server terminal: internal questions should NOT call tavily_search.
URL="${URL:-http://localhost:3000/shopping/chat}"
send() { echo "=== $1"; curl -s -w "\nHTTP %{http_code}\n\n" -X POST "$URL" -H "Content-Type: application/json" -d "$2"; }
ask() { send "$1" "{\"prompt\":\"$1\"}"; }

ask "What is the price of MacBook Air?"                                    # INR 90,000, internal only
ask "Which laptops are under or equal to INR 60,000?"                      # Lenovo, ASUS, Dell + stock
ask "Is Dell Inspiron available?"                                          # out of stock
ask "Recommend an available 16GB laptop within INR 60,000"                 # ASUS Vivobook
ask "Compare the ASUS Vivobook price with online prices"                   # internal + Tavily, model uncertainty
ask "I need a laptop and accessories within INR 60,000. What should I get?" # multiple lookups + bundle
ask "What is an operating system?"                                         # direct answer, no tools
ask "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"
send "Empty prompt (expect 400)" '{"prompt":""}'
