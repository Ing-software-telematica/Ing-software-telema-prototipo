import { type MilkSale, type Expense } from './supabase';

export type ChartDataPoint = {
  month: string;
  monthKey: string;
  income: number;
  expense: number;
};

export function formatChartData(
  sales: MilkSale[],
  expenses: Expense[],
): ChartDataPoint[] {
  const map: Record<string, { income: number; expense: number }> = {};

  // Función interna para normalizar la fecha y evitar errores de zona horaria
  const parseDate = (dateStr: string) => {
    // Si la fecha viene como "2024-05-01", tomamos solo año y mes
    const [year, month] = dateStr.split('-');
    return { 
      key: `${year}-${month}`, 
      dateObj: new Date(parseInt(year), parseInt(month) - 1, 1) 
    };
  };

  // Procesar Ventas
  sales.forEach(s => {
    const { key } = parseDate(s.date);
    if (!map[key]) {
      map[key] = { income: 0, expense: 0 };
    }
    // Usamos Number() para asegurar que se sumen valores numéricos
    map[key].income += Number(s.total_amount || 0);
  });

  // Procesar Gastos
  expenses.forEach(e => {
    const { key } = parseDate(e.date);
    if (!map[key]) {
      map[key] = { income: 0, expense: 0 };
    }
    map[key].expense += Number(e.amount || 0);
  });

  // Convertir el mapa en una lista para el gráfico
  return Object.entries(map)
    .map(([monthKey, vals]) => {
      const [year, month] = monthKey.split('-');
      const labelDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      
      return {
        month: labelDate.toLocaleDateString('es-ES', { month: 'short', year: '2-digit' }),
        monthKey,
        ...vals,
      };
    })
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey));
}