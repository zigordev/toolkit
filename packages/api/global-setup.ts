import { postgresGlobalSetup } from '@zigordev/test/postgres';
import pg from 'pg';

const tables = [
  'CREATE TABLE things (id uuid PRIMARY KEY DEFAULT uuidv7(), name text NOT NULL, created_at timestamp (3) with time zone NOT NULL DEFAULT now())',
  "CREATE TYPE sample_state AS ENUM ('open', 'done')",
  `CREATE TABLE samples (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    title text NOT NULL,
    code varchar(20) NOT NULL,
    kind char(4) NOT NULL,
    created_at timestamp (3) with time zone NOT NULL,
    updated_at timestamp (3) with time zone NOT NULL,
    measured_at timestamp with time zone NOT NULL,
    local_at timestamp (3) NOT NULL,
    day date NOT NULL,
    place smallint NOT NULL,
    points integer NOT NULL,
    views bigint NOT NULL,
    total bigint NOT NULL,
    small_rank smallserial NOT NULL,
    rank serial NOT NULL,
    big_rank bigserial NOT NULL,
    price numeric(10, 2) NOT NULL,
    ratio real NOT NULL,
    score double precision NOT NULL,
    done boolean NOT NULL,
    state sample_state NOT NULL,
    lasts interval NOT NULL
  )`,
];

export const setup = postgresGlobalSetup({
  prepare: async (url) => {
    const client = new pg.Client({ connectionString: url });
    await client.connect();
    try {
      for (const table of tables) {
        await client.query(table);
      }
    } finally {
      await client.end();
    }
  },
});
