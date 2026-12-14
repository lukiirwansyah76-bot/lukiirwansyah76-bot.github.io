PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS ldv_finance_inquiries (
 id TEXT PRIMARY KEY, category TEXT NOT NULL, contact_email TEXT, message_summary TEXT NOT NULL CHECK(length(message_summary)<=2000),
 consent_at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','in_review','replied','referred','closed')),
 internal_note TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ldv_finance_inquiries_created ON ldv_finance_inquiries(created_at DESC);
CREATE TABLE IF NOT EXISTS ldv_finance_partners (
 id TEXT PRIMARY KEY, organization_name TEXT NOT NULL, contact_name TEXT, business_email TEXT, website TEXT,
 service_scope TEXT, license_claim TEXT, verification_status TEXT NOT NULL DEFAULT 'unverified'
 CHECK(verification_status IN ('unverified','checking','verified','rejected')),
 pipeline_status TEXT NOT NULL DEFAULT 'new'
 CHECK(pipeline_status IN ('new','contacted','due_diligence','proposal','active','rejected','closed')),
 internal_note TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ldv_finance_partners_created ON ldv_finance_partners(created_at DESC);