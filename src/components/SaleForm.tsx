import { useState } from 'react';
import { supabase, type MilkSale } from '../lib/supabase';
import { Milk, X, Save } from 'lucide-react';

type Props = {
  onClose: () => void;
  onSaved: () => void;
  editing?: MilkSale | null;
};

const SALE_METHODS = [
  'Venta directa al consumidor',
  'Intermediario / Acopiador',
  'Cooperativa lechera',
  'Industria / Procesadora',
  'Otro',
];

export default function SaleForm({ onClose, onSaved, editing }: Props) {
  const [form, setForm] = useState({
    date: editing?.date ?? new Date().toISOString().slice(0, 10),
    quantity_liters: editing?.quantity_liters?.toString() ?? '',
    sale_method: editing?.sale_method ?? SALE_METHODS[0],
    price_per_liter: editing?.price_per_liter?.toString() ?? '',
    notes: editing?.notes ?? '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const total = (parseFloat(form.quantity_liters) || 0) * (parseFloat(form.price_per_liter) || 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.quantity_liters || !form.price_per_liter) {
      setError('Completa todos los campos requeridos.');
      return;
    }
    setLoading(true);
    setError('');

    const payload = {
      date: form.date,
      quantity_liters: parseFloat(form.quantity_liters),
      sale_method: form.sale_method,
      price_per_liter: parseFloat(form.price_per_liter),
      total_amount: total,
      notes: form.notes,
    };

    const { error: err } = editing
      ? await supabase.from('milk_sales').update(payload).eq('id', editing.id)
      : await supabase.from('milk_sales').insert(payload);

    setLoading(false);
    if (err) { setError(err.message); return; }
    onSaved();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-sky-100 flex items-center justify-center">
              <Milk size={18} className="text-sky-600" />
            </div>
            <h2 className="font-semibold text-gray-800 text-lg">
              {editing ? 'Editar venta' : 'Registrar venta de leche'}
            </h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Fecha</label>
              <input
                type="date"
                value={form.date}
                onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Litros vendidos</label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={form.quantity_liters}
                onChange={e => setForm(f => ({ ...f, quantity_liters: e.target.value }))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Forma de venta</label>
            <select
              value={form.sale_method}
              onChange={e => setForm(f => ({ ...f, sale_method: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 bg-white"
            >
              {SALE_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Precio por litro ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={form.price_per_liter}
              onChange={e => setForm(f => ({ ...f, price_per_liter: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
              required
            />
          </div>

          <div className="bg-sky-50 border border-sky-100 rounded-lg px-4 py-3 flex items-center justify-between">
            <span className="text-sm text-sky-700 font-medium">Total calculado</span>
            <span className="text-xl font-bold text-sky-700">${total.toFixed(2)}</span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Notas (opcional)</label>
            <textarea
              rows={2}
              placeholder="Observaciones..."
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 resize-none"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-200 text-gray-600 rounded-lg py-2.5 text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-sky-600 hover:bg-sky-700 text-white rounded-lg py-2.5 text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Save size={16} />
              {loading ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
