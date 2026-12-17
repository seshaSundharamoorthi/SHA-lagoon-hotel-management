CREATE TABLE IF NOT EXISTS hotels (
  id SERIAL PRIMARY KEY,
  image TEXT NOT NULL,
  title VARCHAR(160) NOT NULL,
  location VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  price NUMERIC(12, 2) NOT NULL CHECK (price > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS hotels_title_search_idx ON hotels (LOWER(title));
CREATE INDEX IF NOT EXISTS hotels_price_idx ON hotels (price);
