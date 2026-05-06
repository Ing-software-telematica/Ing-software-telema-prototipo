
/*
  # Update RLS Policies for Public Access

  1. Security Changes
    - Remove restrictive authenticated-only policies
    - Add new permissive policies for anon role allowing:
      - SELECT: View all records (public read)
      - INSERT: Create new records (public write)
      - UPDATE: Modify all records (public write)
      - DELETE: Remove all records (public write)
    - Policies use WITH CHECK (true) to allow all operations for prototype phase

  2. Tables Modified
    - `milk_sales`: Updated with public access policies
    - `expenses`: Updated with public access policies

  3. Important Notes
    - These are intentionally permissive policies for prototype/demo purposes
    - All users (authenticated and anonymous) can read and write all data
    - No ownership/authorization checks are enforced
    - For production, implement proper user-based restrictions
*/

DROP POLICY IF EXISTS "Users can select milk_sales" ON milk_sales;
DROP POLICY IF EXISTS "Users can insert milk_sales" ON milk_sales;
DROP POLICY IF EXISTS "Users can update milk_sales" ON milk_sales;
DROP POLICY IF EXISTS "Users can delete milk_sales" ON milk_sales;

DROP POLICY IF EXISTS "Users can select expenses" ON expenses;
DROP POLICY IF EXISTS "Users can insert expenses" ON expenses;
DROP POLICY IF EXISTS "Users can update expenses" ON expenses;
DROP POLICY IF EXISTS "Users can delete expenses" ON expenses;

CREATE POLICY "Public select milk_sales"
  ON milk_sales FOR SELECT
  USING (true);

CREATE POLICY "Public insert milk_sales"
  ON milk_sales FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public update milk_sales"
  ON milk_sales FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Public delete milk_sales"
  ON milk_sales FOR DELETE
  USING (true);

CREATE POLICY "Public select expenses"
  ON expenses FOR SELECT
  USING (true);

CREATE POLICY "Public insert expenses"
  ON expenses FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public update expenses"
  ON expenses FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Public delete expenses"
  ON expenses FOR DELETE
  USING (true);
