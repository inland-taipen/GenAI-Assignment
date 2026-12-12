#!/usr/bin/env bash
# Usage: npm start (another terminal), then: bash test-requests.sh
# Watch the server terminal for "[tool executed]" and "[tool call]" logs.
URL="${URL:-http://localhost:3000/helpdesk/chat}"
send() { echo "=== $1"; curl -s -w "\nHTTP %{http_code}\n\n" -X POST "$URL" -H "Content-Type: application/json" -d "{\"prompt\":\"$1\"}"; }

send "Can I enter the library at 9 PM?"
send "What time does the library close?"
send "When must I pay fees?"
send "Is 70% attendance enough?"
send "When are exams and fees due?"
send "What is the hostel Wi-Fi password?"
send "Am I guaranteed a scholarship with 9.2 CGPA?"
send "   "
