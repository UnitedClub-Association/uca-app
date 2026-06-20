/**
 * UCA Universal App — Neon Postgres Migration Script
 *
 * Creates the core relational tables for user authentication and profiles:
 *   - users:    email, password_hash, active_profile_id, role, linked_profile_ids
 *   - profiles: user_id, name, username, rank_points, current_rank,
 *               membership_tier, linked_user_ids
 *
 * Multi-account linking is supported via PostgreSQL UUID arrays so that
 * related accounts can be tracked together.
 */

import db from "./db.js";

/**
 * Runs all schema migrations inside a single transaction.
 * Safe to call multiple times — uses IF NOT EXISTS / DO $$ blocks.
 */
export async function runMigrations(): Promise<void> {
  await db.transaction(async (client) => {
    // -----------------------------------------------------------------------
    // 1. users — primary authentication table
    // -----------------------------------------------------------------------
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email             VARCHAR(255) UNIQUE NOT NULL,
        password_hash     VARCHAR(255) NOT NULL,
        active_profile_id UUID,
        role              VARCHAR(20) NOT NULL DEFAULT 'user',
        linked_profile_ids UUID[] NOT NULL DEFAULT '{}',
        created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // -----------------------------------------------------------------------
    // 2. profiles — user identity / rank / membership data
    // -----------------------------------------------------------------------
    await client.query(`
      CREATE TABLE IF NOT EXISTS profiles (
        id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name            VARCHAR(255) NOT NULL,
        username        VARCHAR(100) UNIQUE NOT NULL,
        rank_points     INTEGER NOT NULL DEFAULT 0,
        current_rank    VARCHAR(50) NOT NULL DEFAULT 'bronze',
        membership_tier VARCHAR(50) NOT NULL DEFAULT 'free',
        linked_user_ids UUID[] NOT NULL DEFAULT '{}'
      );
    `);

    // -----------------------------------------------------------------------
    // 3. Foreign key: users.active_profile_id → profiles.id
    //    (added after profiles exists, with idempotent guard)
    // -----------------------------------------------------------------------
    await client.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1
          FROM information_schema.table_constraints tc
          WHERE tc.constraint_name = 'fk_users_active_profile'
            AND tc.table_name = 'users'
        ) THEN
          EXECUTE '
            ALTER TABLE users
            ADD CONSTRAINT fk_users_active_profile
            FOREIGN KEY (active_profile_id) REFERENCES profiles(id)
            ON DELETE SET NULL;
          ';
        END IF;
      END $$;
    `);

    console.log("[migrations] Schema migration complete (users & profiles).");
  });
}