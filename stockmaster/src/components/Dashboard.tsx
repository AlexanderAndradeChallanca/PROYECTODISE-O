import { Product, InventoryStats } from '../types';
import { motion } from 'motion/react';
import { Package, AlertTriangle, TrendingUp, DollarSign, CheckCircle, Flame } from 'lucide-react';

interface DashboardProps {
  products: Product[];
  onSelectProduct?: (product: Product) => void;
}

export default function Dashboard({ products, onSelectProduct }: DashboardProps) {
  // Calculations
  const stats: InventoryStats = products.reduce(
    (acc, prod) => {
      acc.totalProductos += 1;
      acc.totalUnidades += prod.stockActual;
      acc.valorInventario += prod.stockActual * prod.precioCompra;
      if (prod.stockActual <= prod.stockMinimo) {
        acc.alertasStock += 1;
      }
      return acc;
    },
    { totalProductos: 0, totalUnidades: 0, valorInventario: 0, alertasStock: 0 }
  );

  // Filter low stock products
  const lowStockProducts = products.filter(p => p.stockActual <= p.stockMinimo);

  // Formatter for currency
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(val);
  };

  return (
    <div id="dashboard-section" className="space-y-8 animate-fade-in">
      <div>
        <h2 id="dashboard-heading" className="text-2xl font-bold text-slate-800 tracking-tight">
          Dashboard de Control General
        </h2>
        <p className="text-slate-500 text-sm mt-1">
          Información clave consolidada en tiempo real de tu almacén.
        </p>
      </div>

      {/* Stats Grid */}
      <div id="metrics-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1: Total Products */}
        <motion.div
          whileHover={{ y: -4 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between"
          id="metric-total-products"
        >
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
              Productos Únicos
            </span>
            <p className="text-3xl font-bold text-slate-800">
              {stats.totalProductos}
            </p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Package size={24} />
          </div>
        </motion.div>

        {/* Metric 2: Total Units */}
        <motion.div
          whileHover={{ y: -4 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between"
          id="metric-total-units"
        >
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
              Stock Total (Unidades)
            </span>
            <p className="text-3xl font-bold text-slate-800">
              {stats.totalUnidades}
            </p>
          </div>
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
            <TrendingUp size={24} />
          </div>
        </motion.div>

        {/* Metric 3: Value of Inventory */}
        <motion.div
          whileHover={{ y: -4 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between"
          id="metric-valuation"
        >
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
              Valor de Inversión
            </span>
            <p className="text-2xl font-bold text-slate-800">
              {formatCurrency(stats.valorInventario)}
            </p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <DollarSign size={24} />
          </div>
        </motion.div>

        {/* Metric 4: Low Stock Alert Count */}
        <motion.div
          whileHover={{ y: -4 }}
          className={`p-6 rounded-2xl border shadow-sm flex items-center justify-between transition-all ${
            stats.alertasStock > 0
              ? 'bg-rose-50/50 border-rose-100 text-rose-900'
              : 'bg-white border-slate-100'
          }`}
          id="metric-alerts-count"
        >
          <div className="space-y-1">
            <span className={stats.alertasStock > 0 ? 'text-rose-600/80 text-xs font-semibold uppercase tracking-wider' : 'text-slate-400 text-xs font-semibold uppercase tracking-wider'}>
              Alertas de Escasez
            </span>
            <p className={`text-3xl font-bold ${stats.alertasStock > 0 ? 'text-rose-700' : 'text-slate-800'}`}>
              {stats.alertasStock}
            </p>
          </div>
          <div className={`p-3 rounded-xl ${
            stats.alertasStock > 0 ? 'bg-rose-100 text-rose-600' : 'bg-slate-50 text-slate-400'
          }`}>
            <AlertTriangle size={24} />
          </div>
        </motion.div>
      </div>

      {/* Critical Stock Alerts Panel */}
      <div id="alerts-panel" className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Flame className="text-rose-600" size={20} />
            <span className="font-bold text-slate-800 text-lg">Alertas Críticas de Reabastecimiento</span>
          </div>
          <span className="text-xs bg-rose-50 text-rose-700 border border-rose-100 rounded-full px-2.5 py-1 font-semibold">
            Activos: {lowStockProducts.length}
          </span>
        </div>

        {lowStockProducts.length === 0 ? (
          <div className="text-center py-8 text-slate-400 flex flex-col items-center justify-center gap-2">
            <CheckCircle size={36} className="text-emerald-500" />
            <p className="text-sm font-medium">¡Todo en orden! No hay productos con stock por debajo del mínimo.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lowStockProducts.map((p) => {
              const diff = p.stockMinimo - p.stockActual;
              return (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.01 }}
                  className="bg-rose-50/60 border border-rose-100 rounded-xl p-4 flex flex-col justify-between hover:shadow-sm transition-all text-rose-950"
                  id={`alert-card-${p.SKU}`}
                >
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs font-mono bg-rose-100/80 px-2 py-0.5 rounded text-rose-800 font-semibold uppercase">
                        {p.SKU}
                      </span>
                      <span className="text-xs text-rose-500 font-medium">
                        {p.categoria}
                      </span>
                    </div>
                    <h4 className="font-semibold text-slate-800 mt-2 text-sm line-clamp-2">
                      {p.nombre}
                    </h4>
                  </div>

                  <div className="mt-4 pt-3 border-t border-rose-100/50 flex justify-between items-end">
                    <div className="space-y-0.5">
                      <span className="text-[10px] uppercase font-bold text-slate-400">
                        Stock / Min
                      </span>
                      <p className="text-sm font-bold text-rose-700">
                        {p.stockActual} unidades / <span className="text-slate-500">{p.stockMinimo}</span>
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] leading-3 block text-rose-600 font-semibold mb-1">
                        Faltan: {diff} ud(s)
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Help Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50/60 rounded-2xl p-6 border border-blue-100/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h4 className="font-bold text-slate-800">Modificación instantánea</h4>
          <p className="text-sm text-slate-600 mt-1 max-w-xl">
            Recuerda que puedes reabastecer directamente el stock sin entrar al editor desde los botones rápidos del listado de inventario.
          </p>
        </div>
      </div>
    </div>
  );
}
