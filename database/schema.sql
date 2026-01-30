-- Created database
CREATE DATABASE pastebin_lite;

-- Connected to the database
\c pastebin_lite;

-- Created pastes table
CREATE TABLE pastes (
    id VARCHAR(21) PRIMARY KEY,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    max_views INTEGER,
    view_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE
);

-- Created index for faster lookups
CREATE INDEX idx_pastes_active ON pastes(is_active, expires_at);
CREATE INDEX idx_pastes_id_active ON pastes(id, is_active);