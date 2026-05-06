
/*
  # Registro de Ventas de Leche y Gastos

  1. Nuevas Tablas
    - `milk_sales` - Registro de ventas de leche
      - `id` (uuid, clave primaria)
      - `date` (date) - Fecha de la venta
      - `quantity_liters` (numeric) - Cantidad de leche vendida en litros
      - `sale_method` (text) - Forma de venta (directo, intermediario, cooperativa, etc.)
      - `price_per_liter` (numeric) - Precio por litro
      - `total_amount` (numeric) - Total ingresado
      - `notes` (text) - Notas adicionales
      - `created_at` (timestamptz)

    - `expenses` - Registro de gastos
      - `id` (uuid, clave primaria)
      - `date` (date) - Fecha del gasto
      - `category` (text) - Categoría del gasto (alimentación, veterinario, mano de obra, etc.)
      - `description` (text) - Descripción del gasto
      - `amount` (numeric) - Monto del gasto
      - `created_at` (timestamptz)

  2. Seguridad
    - RLS habilitado en ambas tablas
    - Políticas para usuarios autenticados
*/

CREATE TABLE IF NOT EXISTS milk_sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL DEFAULT CURRENT_DATE,
  quantity_liters numeric(10, 2) NOT NULL DEFAULT 0,
  sale_method text NOT NULL DEFAULT '',
  price_per_liter numeric(10, 2) NOT NULL DEFAULT 0,
  total_amount numeric(10, 2) NOT NULL DEFAULT 0,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL DEFAULT CURRENT_DATE,
  category text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  amount numeric(10, 2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE milk_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can select milk_sales"
  ON milk_sales FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert milk_sales"
  ON milk_sales FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update milk_sales"
  ON milk_sales FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete milk_sales"
  ON milk_sales FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can select expenses"
  ON expenses FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert expenses"
  ON expenses FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update expenses"
  ON expenses FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete expenses"
  ON expenses FOR DELETE
  TO authenticated
  USING (true);
