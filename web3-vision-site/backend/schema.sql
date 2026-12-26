-- WEB3 VISION Airdrop Campaign Desk
-- Run once against a dedicated Cloudflare D1 database.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS campaign_submissions (
  id TEXT PRIMARY KEY,
  project_name TEXT NOT NULL CHECK(length(project_name) BETWEEN 2 AND 100),
  website_url TEXT NOT NULL,
  announcement_url TEXT NOT NULL,
  chain TEXT NOT NULL DEFAULT '',
  campaign_type TEXT NOT NULL DEFAULT '',
  observed_status TEXT NOT NULL DEFAULT '',
  deadline TEXT NOT NULL DEFAULT '',
  known_cost TEXT NOT NULL DEFAULT '',
  requirements TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  review_status TEXT NOT NULL DEFAULT 'pending'
    CHECK(review_status IN ('pending','reviewing','approved','rejected')),
  submitted_at TEXT NOT NULL,
  reviewed_at TEXT,
  reviewer_note TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_campaign_submissions_status_date
  ON campaign_submissions(review_status, submitted_at DESC);
