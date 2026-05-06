import { useEffect, useState, useCallback } from 'react';
import { supabase, type MilkSale, type Expense } from './lib/supabase';
import { formatChartData } from './lib/chartUtils';
import SaleForm from './components/SaleForm';
import ExpenseForm from './components/ExpenseForm';
import BarChart from './components/BarChart';
import {
  Milk,
  Receipt,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Plus,
  Trash2,
  Pencil,
  BarChart2,
  List,
  ChevronDown,
} from 'lucide-react';

type Tab = 'dashboard' | 'sales' | 'expenses';
type Period = '7days' | '30days' | '3months' | '12months';

const PERIOD_LABELS: Record<Period, string> = {
  '7days': 'Ultimos 7 dias',
  '30days': 'Ultimos 30 dias',
  '3months': 'Ultimos 3 meses',
  '12months': 'Ultimos 12 meses',
};

function getPeriodStart(period: Period): Date {
  const now = new Date();
  if (period === '7days') return new Date(new Date().setDate(now.getDate() - 7));
  if (period === '30days') return new Date(new Date().setDate(now.getDate() - 30));
  if (period === '3months') return new Date(new Date().setMonth(now.getMonth() - 3));
  return new Date(new Date().setFullYear(now.getFullYear() - 1));
}

function formatDate(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('es-ES', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

function formatCurrency(n: number) {
  return new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
}

function getFilteredDataByPeriod(
  sales: MilkSale[],
  expenses: Expense[],
  period: Period,
) {
  const start = getPeriodStart(period);
  const filteredSales = sales.filter(s => new Date(s.date) >= start);
  const filteredExpenses = expenses.filter(e => new Date(e.date) >= start);
  return { filteredSales, filteredExpenses };
}

export default function App() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [period, setPeriod] = useState<Period>('30days');
  const [sales, setSales] = useState<MilkSale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSaleForm, setShowSaleForm] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [editingSale, setEditingSale] = useState<MilkSale | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [periodOpen, setPeriodOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [{ data: salesData }, { data: expensesData }] = await Promise.all([
      supabase.from('milk_sales').select('*').order('date', { ascending: false }),
      supabase.from('expenses').select('*').order('date', { ascending: false }),
    ]);
    setSales(salesData ?? []);
    setExpenses(expensesData ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const { filteredSales, filteredExpenses } = getFilteredDataByPeriod(sales, expenses, period);

  const totalIncome = filteredSales.reduce((s, r) => s + r.total_amount, 0);
  const totalExpense = filteredExpenses.reduce((s, r) => s + r.amount, 0);
  const netProfit = totalIncome - totalExpense;
  const totalLiters = filteredSales.reduce((s, r) => s + r.quantity_liters, 0);

  const chartData = formatChartData(sales, expenses).filter(d => {
    const periodStart = getPeriodStart(period);
    const [year, month] = d.monthKey.split('-');
    const dataDate = new Date(`${year}-${month}-01`);
    return dataDate >= periodStart;
  });

  async function deleteSale(id: string) {
    if (!confirm('Eliminar esta venta?')) return;
    await supabase.from('milk_sales').delete().eq('id', id);
    fetchData();
  }

  async function deleteExpense(id: string) {
    if (!confirm('Eliminar este gasto?')) return;
    await supabase.from('expenses').delete().eq('id', id);
    fetchData();
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-600 flex items-center justify-center shadow">
              <Milk size={20} className="text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900 text-base leading-tight">LecheControl</h1>
              <p className="text-xs text-gray-400 leading-tight">Gestion de ventas y gastos</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setEditingSale(null); setShowSaleForm(true); }}
              className="flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-3 py-2 rounded-lg transition-colors"
            >
              <Plus size={15} />
              <span className="hidden sm:inline">Nueva venta</span>
            </button>
            <button
              onClick={() => { setEditingExpense(null); setShowExpenseForm(true); }}
              className="flex items-center gap-1.5 bg-red-500 hover:bg-red-600 text-white text-sm font-medium px-3 py-2 rounded-lg transition-colors"
            >
              <Plus size={15} />
              <span className="hidden sm:inline">Nuevo gasto</span>
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex gap-1">
          {([
            { id: 'dashboard', label: 'Resumen', icon: BarChart2 },
            { id: 'sales', label: 'Ventas', icon: Milk },
            { id: 'expenses', label: 'Gastos', icon: List },
          ] as { id: Tab; label: string; icon: React.ElementType }[]).map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-sky-600 text-sky-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <t.icon size={15} />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {/* Period selector */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">
            {tab === 'dashboard' && 'Panel de control'}
            {tab === 'sales' && 'Registro de ventas'}
            {tab === 'expenses' && 'Registro de gastos'}
          </h2>
          <div className="relative">
            <button
              onClick={() => setPeriodOpen(v => !v)}
              className="flex items-center gap-2 border border-gray-200 bg-white text-sm text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {PERIOD_LABELS[period]}
              <ChevronDown size={14} className={`transition-transform ${periodOpen ? 'rotate-180' : ''}`} />
            </button>
            {periodOpen && (
              <div className="absolute right-0 mt-1 bg-white border border-gray-100 rounded-xl shadow-lg z-20 overflow-hidden min-w-[180px]">
                {(Object.entries(PERIOD_LABELS) as [Period, string][]).map(([k, v]) => (
                  <button
                    key={k}
                    onClick={() => { setPeriod(k); setPeriodOpen(false); }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                      period === k ? 'bg-sky-50 text-sky-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500" />
          </div>
        ) : (
          <>
            {/* DASHBOARD TAB */}
            {tab === 'dashboard' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Ingresos</span>
                      <div className="w-7 h-7 rounded-lg bg-sky-100 flex items-center justify-center">
                        <TrendingUp size={14} className="text-sky-600" />
                      </div>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">${formatCurrency(totalIncome)}</p>
                    <p className="text-xs text-gray-400 mt-1">{filteredSales.length} ventas</p>
                  </div>

                  <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Gastos</span>
                      <div className="w-7 h-7 rounded-lg bg-red-100 flex items-center justify-center">
                        <TrendingDown size={14} className="text-red-500" />
                      </div>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">${formatCurrency(totalExpense)}</p>
                    <p className="text-xs text-gray-400 mt-1">{filteredExpenses.length} gastos</p>
                  </div>

                  <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Ganancia neta</span>
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${netProfit >= 0 ? 'bg-emerald-100' : 'bg-red-100'}`}>
                        <DollarSign size={14} className={netProfit >= 0 ? 'text-emerald-600' : 'text-red-500'} />
                      </div>
                    </div>
                    <p className={`text-2xl font-bold ${netProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      {netProfit < 0 ? '-' : ''}${formatCurrency(Math.abs(netProfit))}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {totalIncome > 0 ? `${((netProfit / totalIncome) * 100).toFixed(1)}% margen` : 'Sin datos'}
                    </p>
                  </div>

                  <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Litros vendidos</span>
                      <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center">
                        <Milk size={14} className="text-amber-600" />
                      </div>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalLiters)}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {totalLiters > 0 && totalIncome > 0
                        ? `$${(totalIncome / totalLiters).toFixed(2)} / litro prom.`
                        : 'Sin ventas'}
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                  <h3 className="font-semibold text-gray-700 mb-4">Ingresos vs Gastos</h3>
                  <BarChart data={chartData} />
                </div>

                {filteredSales.length > 0 && (
                  <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                    <h3 className="font-semibold text-gray-700 mb-4">Ingresos por canal de venta</h3>
                    <div className="space-y-3">
                      {Object.entries(
                        filteredSales.reduce<Record<string, number>>((acc, s) => {
                          acc[s.sale_method] = (acc[s.sale_method] ?? 0) + s.total_amount;
                          return acc;
                        }, {})
                      )
                        .sort((a, b) => b[1] - a[1])
                        .map(([method, amt]) => (
                          <div key={method}>
                            <div className="flex items-center justify-between text-sm mb-1">
                              <span className="text-gray-600">{method}</span>
                              <span className="font-medium text-gray-800">${formatCurrency(amt)}</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-sky-500 rounded-full transition-all duration-500"
                                style={{ width: `${(amt / totalIncome) * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {filteredExpenses.length > 0 && (
                  <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                    <h3 className="font-semibold text-gray-700 mb-4">Gastos por categoria</h3>
                    <div className="space-y-3">
                      {Object.entries(
                        filteredExpenses.reduce<Record<string, number>>((acc, e) => {
                          acc[e.category] = (acc[e.category] ?? 0) + e.amount;
                          return acc;
                        }, {})
                      )
                        .sort((a, b) => b[1] - a[1])
                        .map(([cat, amt]) => (
                          <div key={cat}>
                            <div className="flex items-center justify-between text-sm mb-1">
                              <span className="text-gray-600">{cat}</span>
                              <span className="font-medium text-gray-800">${formatCurrency(amt)}</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-red-400 rounded-full transition-all duration-500"
                                style={{ width: `${(amt / totalExpense) * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* SALES TAB */}
            {tab === 'sales' && (
              <div className="space-y-4">
                <button
                  onClick={() => { setEditingSale(null); setShowSaleForm(true); }}
                  className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
                >
                  <Plus size={16} />
                  Registrar venta
                </button>

                {filteredSales.length === 0 ? (
                  <div className="bg-white rounded-xl border border-gray-100 p-10 text-center text-gray-400 shadow-sm">
                    <Milk size={36} className="mx-auto mb-2 text-gray-200" />
                    <p className="font-medium">No hay ventas registradas</p>
                    <p className="text-sm mt-1">Haz clic en "Registrar venta" para comenzar</p>
                  </div>
                ) : (
                  <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-100 bg-gray-50">
                            <th className="text-left font-medium text-gray-500 px-4 py-3">Fecha</th>
                            <th className="text-left font-medium text-gray-500 px-4 py-3">Litros</th>
                            <th className="text-left font-medium text-gray-500 px-4 py-3">Canal</th>
                            <th className="text-right font-medium text-gray-500 px-4 py-3">$/L</th>
                            <th className="text-right font-medium text-gray-500 px-4 py-3">Total</th>
                            <th className="px-4 py-3" />
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {filteredSales.map(s => (
                            <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                              <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{formatDate(s.date)}</td>
                              <td className="px-4 py-3 text-gray-700">{s.quantity_liters.toFixed(2)} L</td>
                              <td className="px-4 py-3">
                                <span className="inline-block bg-sky-50 text-sky-700 text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap">
                                  {s.sale_method}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right text-gray-700">${s.price_per_liter.toFixed(2)}</td>
                              <td className="px-4 py-3 text-right font-semibold text-gray-900">${formatCurrency(s.total_amount)}</td>
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    onClick={() => { setEditingSale(s); setShowSaleForm(true); }}
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-sky-600 hover:bg-sky-50 transition-colors"
                                  >
                                    <Pencil size={14} />
                                  </button>
                                  <button
                                    onClick={() => deleteSale(s.id)}
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="border-t-2 border-gray-100 bg-sky-50">
                            <td colSpan={4} className="px-4 py-3 font-semibold text-sky-700 text-right">Total ingresos</td>
                            <td className="px-4 py-3 text-right font-bold text-sky-700">${formatCurrency(totalIncome)}</td>
                            <td />
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* EXPENSES TAB */}
            {tab === 'expenses' && (
              <div className="space-y-4">
                <button
                  onClick={() => { setEditingExpense(null); setShowExpenseForm(true); }}
                  className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
                >
                  <Plus size={16} />
                  Registrar gasto
                </button>

                {filteredExpenses.length === 0 ? (
                  <div className="bg-white rounded-xl border border-gray-100 p-10 text-center text-gray-400 shadow-sm">
                    <Receipt size={36} className="mx-auto mb-2 text-gray-200" />
                    <p className="font-medium">No hay gastos registrados</p>
                    <p className="text-sm mt-1">Haz clic en "Registrar gasto" para comenzar</p>
                  </div>
                ) : (
                  <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-100 bg-gray-50">
                            <th className="text-left font-medium text-gray-500 px-4 py-3">Fecha</th>
                            <th className="text-left font-medium text-gray-500 px-4 py-3">Categoria</th>
                            <th className="text-left font-medium text-gray-500 px-4 py-3">Descripcion</th>
                            <th className="text-right font-medium text-gray-500 px-4 py-3">Monto</th>
                            <th className="px-4 py-3" />
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {filteredExpenses.map(e => (
                            <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                              <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{formatDate(e.date)}</td>
                              <td className="px-4 py-3">
                                <span className="inline-block bg-red-50 text-red-600 text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap">
                                  {e.category}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-gray-700">{e.description}</td>
                              <td className="px-4 py-3 text-right font-semibold text-gray-900">${formatCurrency(e.amount)}</td>
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    onClick={() => { setEditingExpense(e); setShowExpenseForm(true); }}
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-sky-600 hover:bg-sky-50 transition-colors"
                                  >
                                    <Pencil size={14} />
                                  </button>
                                  <button
                                    onClick={() => deleteExpense(e.id)}
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="border-t-2 border-gray-100 bg-red-50">
                            <td colSpan={3} className="px-4 py-3 font-semibold text-red-600 text-right">Total gastos</td>
                            <td className="px-4 py-3 text-right font-bold text-red-600">${formatCurrency(totalExpense)}</td>
                            <td />
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {showSaleForm && (
        <SaleForm
          onClose={() => { setShowSaleForm(false); setEditingSale(null); }}
          onSaved={fetchData}
          editing={editingSale}
        />
      )}
      {showExpenseForm && (
        <ExpenseForm
          onClose={() => { setShowExpenseForm(false); setEditingExpense(null); }}
          onSaved={fetchData}
          editing={editingExpense}
        />
      )}
    </div>
  );
}
