#!/usr/bin/env bash
# Usage: npm start (another terminal), then: bash test-requests.sh
# To simulate search failure: TAVILY_API_KEY=invalid npm start, then run the first request.
URL="${URL:-http://localhost:3000/career/analyze}"
send() { echo "=== $1"; curl -s -w "\nHTTP %{http_code}\n\n" -X POST "$URL" -H "Content-Type: application/json" -d "$2"; }

send "Backend role, Node.js skills" \
  '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'
send "Frontend role, React skills" \
  '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"India"}'
send "AI Engineer, no AI skills (beginner plan)" \
  '{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Fresher","location":"India"}'
send "Different location" \
  '{"targetRole":"Backend Developer","currentSkills":["Java","Spring Boot"],"experienceLevel":"Junior","location":"Berlin, Germany"}'
send "Missing target role (expect 400)" \
  '{"currentSkills":["JavaScript"],"experienceLevel":"Fresher","location":"India"}'
send "currentSkills not an array (expect 400)" \
  '{"targetRole":"Backend Developer","currentSkills":"JavaScript","experienceLevel":"Fresher","location":"India"}'
send "Bonus: weeksAvailable = 8" \
  '{"targetRole":"Data Analyst","currentSkills":["Excel"],"experienceLevel":"Fresher","location":"India","weeksAvailable":8}'
