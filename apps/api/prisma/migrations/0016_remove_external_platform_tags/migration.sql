-- Remove external coding platform names and source attribution labels from questions and companies
UPDATE "questions"
SET
  "source_name" = CASE
    WHEN lower(coalesce("source_name", '')) ~ '(leetcode|geeksforgeeks|\ygfg\y|codeforces|codechef|hackerrank|interviewbit|atcoder|spoj|indiabix|prepinsta)'
      THEN NULL
    ELSE "source_name"
  END,
  "attribution_text" = CASE
    WHEN lower(coalesce("attribution_text", '')) ~ '(leetcode|geeksforgeeks|\ygfg\y|codeforces|codechef|hackerrank|interviewbit|atcoder|spoj|indiabix|prepinsta)'
      THEN NULL
    ELSE "attribution_text"
  END,
  "admin_notes" = CASE
    WHEN "admin_notes" IS NOT NULL
      AND lower("admin_notes") ~ '(leetcode|geeksforgeeks|\ygfg\y|codeforces|codechef|hackerrank|interviewbit|atcoder|spoj|indiabix|prepinsta)'
      THEN NULLIF(trim(regexp_replace("admin_notes", '\s*·?\s*(LeetCode|GeeksforGeeks|\yGFG\y|Codeforces|CodeChef|HackerRank|InterviewBit|AtCoder|SPOJ|IndiaBIX|PrepInsta)\s*', ' ', 'gi')), '')
    ELSE "admin_notes"
  END
WHERE lower(coalesce("source_name", '') || ' ' || coalesce("attribution_text", '') || ' ' || coalesce("admin_notes", ''))
  ~ '(leetcode|geeksforgeeks|\ygfg\y|codeforces|codechef|hackerrank|interviewbit|atcoder|spoj|indiabix|prepinsta)';

UPDATE "companies"
SET "overview" = 'IBM hiring features online coding assessments, cognitive games, English communication, and technical + HR rounds.'
WHERE "slug" = 'ibm' AND lower("overview") LIKE '%hackerrank%';
