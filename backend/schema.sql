-- PostgreSQL schema for Mood Board (XDE Studios Take-Home Assessment)
-- Apply this in Neon / Supabase SQL Editor or via: psql "$DATABASE_URL" -f schema.sql

CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS boards (
    id            SERIAL PRIMARY KEY,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title         VARCHAR(120) NOT NULL,
    description   TEXT NOT NULL DEFAULT '',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pins (
    id            SERIAL PRIMARY KEY,
    board_id      INTEGER NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
    external_id   INTEGER NOT NULL,
    title         VARCHAR(500) NOT NULL,
    artist        VARCHAR(500) NOT NULL DEFAULT 'Unknown artist',
    image_url     TEXT NOT NULL DEFAULT '',
    note          TEXT NOT NULL DEFAULT '',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_pins_board_external UNIQUE (board_id, external_id)
);

CREATE INDEX IF NOT EXISTS idx_boards_user_id ON boards(user_id);
CREATE INDEX IF NOT EXISTS idx_pins_board_id ON pins(board_id);
