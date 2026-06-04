import { useState } from 'react';
import { Product } from '../types';
import { CATEGORIES } from '../data/initialProducts';
import { Search, Plus, Minus, AlertTriangle, ArrowUpDown, Tag, PlusCircle, Trash, Edit2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface InventoryTableProps {
  products: Product[];
  onModifyStock: (id: string, delta: number) => void;
  onDeleteProduct: (id: string) => void;
  onEditProduct: (p: Product) => void;
  onAddTrigger: () => void;
}

type SortField = 'nombre' | 'SKU' | 'categoria' | 'stockActual' | 'precioVenta';
type SortOrder = 'asc' | 'desc';

export default function InventoryTable({
  products,
  onModifyStock,
  onDeleteProduct,
  onEditProduct,
  onAddTrigger
}: InventoryTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stockStatusFilter, setStockStatusFilter] = useState(''); // 'all', 'low', 'ok'
  const [sortField, setSortField] = useState<SortField>('nombre');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  // Multi-criteria filter
  const filteredProducts = products.filter((prod) => {
    const matchesSearch =
      prod.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prod.SKU.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = categoryFilter === '' || prod.categoria === categoryFilter;

    let matchesStockStatus = true;
    if (stockStatusFilter === 'low') {
      matchesStockStatus = prod.stockActual <= prod.stockMinimo;
    } else if (stockStatusFilter === 'ok') {
      matchesStockStatus = prod.stockActual > prod.stockMinimo;
    }

    return matchesSearch && matchesCategory && matchesStockStatus;
  });

  // Sort
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];

    if (typeof valA === 'string' && typeof valB === 'string') {
      return sortOrder === 'asc'
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);
    } else {
      // numbers
      return sortOrder === 'asc'
        ? (valA as number) - (valB as number)
        : (valB as number) - (valA as number);
    }
  });

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(val);
  };

  return (
    <div id="inventory-section" className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden animate-fade-in">
      {/* Header and Actions */}
      <div className="p-6 border-b border-slate-100 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="font-bold text-lg text-slate-800">Directorio de Inventario</h3>
          <p className="text-xs text-slate-500 mt-1">
            Lista completa de productos registrados con control de existencias inmediato.
          </p>
        </div>
        <button
          id="trigger-add-product-btn"
          onClick={onAddTrigger}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-sm font-semibold rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer self-start lg:self-auto"
        >
          <PlusCircle size={16} />
          <span>Agregar Producto</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-6 bg-slate-50/50 border-b border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Search */}
        <div className="relative md:col-span-5">
          <Search className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 self-center" size={18} />
          <input
            id="product-search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nombre o SKU..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
          />
        </div>

        {/* Category selector */}
        <div className="md:col-span-3">
          <select
            id="category-filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm"
          >
            <option value="">Todas las categorías</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Status selector */}
        <div className="md:col-span-4">
          <select
            id="status-filter-select"
            value={stockStatusFilter}
            onChange={(e) => setStockStatusFilter(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm"
          >
            <option value="">Todos los niveles de Stock</option>
            <option value="low">Stock Crítico (Bajo Mínimo)</option>
            <option value="ok">Stock Óptimo (Superior)</option>
          </select>
        </div>
      </div>

      {/* Table container */}
      <div className="overflow-x-auto w-full">
        <table id="inventory-table" className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs font-semibold uppercase tracking-wider">
              <th className="px-6 py-4 cursor-pointer hover:bg-slate-100/60 transition-colors" onClick={() => handleSort('SKU')}>
                <div className="flex items-center gap-1">
                  SKU <ArrowUpDown size={12} className="text-slate-400" />
                </div>
              </th>
              <th className="px-6 py-4 cursor-pointer hover:bg-slate-100/60 transition-colors" onClick={() => handleSort('nombre')}>
                <div className="flex items-center gap-1">
                  Producto <ArrowUpDown size={12} className="text-slate-400" />
                </div>
              </th>
              <th className="px-6 py-4 cursor-pointer hover:bg-slate-100/60 transition-colors" onClick={() => handleSort('categoria')}>
                <div className="flex items-center gap-1">
                  Categoría <ArrowUpDown size={12} className="text-slate-400" />
                </div>
              </th>
              <th className="px-6 py-4 cursor-pointer hover:bg-slate-100/60 transition-colors text-right" onClick={() => handleSort('stockActual')}>
                <div className="flex items-center gap-1 justify-end">
                  Stock actual <ArrowUpDown size={12} className="text-slate-400" />
                </div>
              </th>
              <th className="px-6 py-4 text-right">Mínimo</th>
              <th className="px-6 py-4 text-right">Compra</th>
              <th className="px-6 py-4 text-right cursor-pointer hover:bg-slate-100/60 transition-colors" onClick={() => handleSort('precioVenta')}>
                <div className="flex items-center gap-1 justify-end">
                  Venta <ArrowUpDown size={12} className="text-slate-400" />
                </div>
              </th>
              <th className="px-6 py-4 text-center">Acciones Rápidas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            <AnimatePresence initial={false}>
              {sortedProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-400 font-medium">
                    Ningún producto coincide con la búsqueda o filtros seleccionados.
                  </td>
                </tr>
              ) : (
                sortedProducts.map((p) => {
                  const isLowStock = p.stockActual <= p.stockMinimo;

                  return (
                    <motion.tr
                      key={p.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className={`hover:bg-slate-50/60 transition-colors ${
                        isLowStock ? 'bg-rose-50/20' : ''
                      }`}
                      id={`row-product-${p.SKU}`}
                    >
                      <td className="px-6 py-4">
                        <span className="font-mono text-xs font-semibold bg-slate-100 text-slate-600 rounded px-2 py-1 uppercase">
                          {p.SKU}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="space-y-0.5">
                          <p id={`product-name-${p.SKU}`} className="font-semibold text-slate-800 break-words max-w-[200px]" title={p.nombre}>{p.nombre}</p>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium font-sans">
                          <Tag size={12} className="text-slate-400" />
                          {p.categoria}
                        </span>
                      </td>

                      {/* Stock actual highlighting alerts */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {isLowStock && (
                            <AlertTriangle size={14} className="text-rose-500 animate-bounce" title="Alerta: Stock por debajo del mínimo" />
                          )}
                          <span
                            id={`stock-badge-${p.SKU}`}
                            className={`font-semibold px-2 py-0.5 rounded text-xs ${
                              isLowStock
                                ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {p.stockActual} u.
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-right text-slate-500 text-xs">
                        {p.stockMinimo} u.
                      </td>

                      <td className="px-6 py-4 text-right text-slate-500 font-mono text-xs">
                        {formatCurrency(p.precioCompra)}
                      </td>

                      <td className="px-6 py-4 text-right font-medium text-slate-800 font-mono">
                        {formatCurrency(p.precioVenta)}
                      </td>

                      {/* Quick stock actions + Edit/delete actions custom-designed */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-4">
                          {/* Stock adjustment +/- */}
                          <div className="inline-flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
                            <button
                              id={`btn-decrease-stock-${p.SKU}`}
                              type="button"
                              onClick={() => {
                                if (p.stockActual > 0) {
                                  onModifyStock(p.id, -1);
                                }
                              }}
                              disabled={p.stockActual <= 0}
                              className="p-1 hover:bg-white text-slate-600 disabled:text-slate-300 disabled:hover:bg-transparent rounded-md transition-colors cursor-pointer"
                              title="Restar 1 unidad"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="px-2 text-xs font-bold text-slate-700 min-w-[20px] text-center font-mono">
                              {p.stockActual}
                            </span>
                            <button
                              id={`btn-increase-stock-${p.SKU}`}
                              type="button"
                              onClick={() => onModifyStock(p.id, 1)}
                              className="p-1 hover:bg-white text-slate-800 rounded-md transition-colors cursor-pointer"
                              title="Sumar 1 unidad"
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          {/* Extra editing tools for products */}
                          <div className="flex items-center gap-1 border-l border-slate-200 pl-3">
                            <button
                              id={`btn-edit-${p.SKU}`}
                              onClick={() => onEditProduct(p)}
                              className="p-1 text-slate-400 hover:text-blue-600 rounded transition-colors cursor-pointer"
                              title="Editar producto completo"
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              id={`btn-delete-${p.SKU}`}
                              onClick={() => {
                                if (confirm(`¿Confirmas que deseas eliminar el producto "${p.nombre}"?`)) {
                                  onDeleteProduct(p.id);
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                              title="Eliminar producto"
                            >
                              <Trash size={13} />
                            </button>
                          </div>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Table Footer */}
      <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>Mostrando {sortedProducts.length} de {products.length} productos</span>
        {statsAlertCount(sortedProducts) > 0 && (
          <span className="text-rose-600 font-semibold flex items-center gap-1">
            <AlertTriangle size={12} />
            {statsAlertCount(sortedProducts)} productos filtrados requieren reabastecimiento
          </span>
        )}
      </div>
    </div>
  );
}

// Helpers
function statsAlertCount(prods: Product[]) {
  return prods.filter((p) => p.stockActual <= p.stockMinimo).length;
}
