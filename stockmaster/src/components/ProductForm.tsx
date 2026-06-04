import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { CATEGORIES } from '../data/initialProducts';
import { ArrowLeft, Save, Plus, HelpCircle, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface ProductFormProps {
  onSaveProduct: (p: Omit<Product, 'id'> & { id?: string }) => void;
  onCancel: () => void;
  editingProduct?: Product | null;
  existingSKUs: string[];
}

export default function ProductForm({
  onSaveProduct,
  onCancel,
  editingProduct,
  existingSKUs
}: ProductFormProps) {
  const [nombre, setNombre] = useState('');
  const [SKU, setSKU] = useState('');
  const [categoria, setCategoria] = useState(CATEGORIES[0]);
  const [stockActual, setStockActual] = useState(1);
  const [stockMinimo, setStockMinimo] = useState(2);
  const [precioCompra, setPrecioCompra] = useState(0);
  const [precioVenta, setPrecioVenta] = useState(0);
  const [error, setError] = useState('');

  // Load editing product state if available
  useEffect(() => {
    if (editingProduct) {
      setNombre(editingProduct.nombre);
      setSKU(editingProduct.SKU);
      setCategoria(editingProduct.categoria);
      setStockActual(editingProduct.stockActual);
      setStockMinimo(editingProduct.stockMinimo);
      setPrecioCompra(editingProduct.precioCompra);
      setPrecioVenta(editingProduct.precioVenta);
    } else {
      // Set clean state
      setNombre('');
      setSKU(generateRandomSKU());
      setCategoria(CATEGORIES[0]);
      setStockActual(10);
      setStockMinimo(5);
      setPrecioCompra(10);
      setPrecioVenta(15);
    }
  }, [editingProduct]);

  // Quick Random SKU Helper
  const generateRandomSKU = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const nums = '0123456789';
    let skuLetter = '';
    for (let i = 0; i < 3; i++) {
      skuLetter += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    let skuNum = '';
    for (let i = 0; i < 4; i++) {
      skuNum += nums.charAt(Math.floor(Math.random() * nums.length));
    }
    return `${skuLetter}-${skuNum}`;
  };

  const handleRegenerateSKU = () => {
    if (!editingProduct) {
      setSKU(generateRandomSKU());
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!nombre.trim()) {
      setError('El nombre del producto es obligatorio.');
      return;
    }
    if (!SKU.trim()) {
      setError('El SKU es obligatorio.');
      return;
    }

    // Check SKU collisions (strictly for addition)
    if (!editingProduct && existingSKUs.includes(SKU.trim().toUpperCase())) {
      setError('Este SKU ya existe. Cada producto debe tener un identificador SKU único.');
      return;
    }

    if (stockActual < 0 || stockMinimo < 0) {
      setError('Las existencias no pueden ser menores que cero.');
      return;
    }

    if (precioCompra < 0 || precioVenta < 0) {
      setError('Los precios del producto deben ser positivos o cero.');
      return;
    }

    if (precioVenta < precioCompra) {
      // Warning or reminder, we will allow it but notify the user or just validate
      if (!confirm('El precio de venta es menor que el precio de compra. ¿Deseas continuar de todas formas?')) {
        return;
      }
    }

    // Submit values safely
    onSaveProduct({
      id: editingProduct?.id,
      nombre: nombre.trim(),
      SKU: SKU.trim().toUpperCase(),
      categoria,
      stockActual: Number(stockActual),
      stockMinimo: Number(stockMinimo),
      precioCompra: Number(precioCompra),
      precioVenta: Number(precioVenta)
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden animate-fade-in"
      id="product-form-container"
    >
      {/* Top breadcrumb navigation button block */}
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            className="p-2 border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            title="Volver"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h3 className="font-bold text-lg text-slate-800">
              {editingProduct ? 'Editar Producto existente' : 'Registrar Nuevo Producto'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {editingProduct ? 'Actualiza la ficha técnica y valores del producto.' : 'Llena los campos para dar de alta en el sistema de inventario.'}
            </p>
          </div>
        </div>
      </div>

      <form id="product-form" onSubmit={handleSubmit} className="p-6 space-y-6">
        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-700 rounded-lg text-xs font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* General Information Panel */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2">
              Información Básica
            </h4>

            {/* Product Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 font-sans">
                Nombre del Producto *
              </label>
              <input
                id="form-nombre"
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Disco Duro SSD Kingston 1TB"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans"
                required
              />
            </div>

            {/* SKU and Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  SKU (Código Único) *
                </label>
                <div className="relative">
                  <input
                    id="form-sku"
                    type="text"
                    value={SKU}
                    onChange={(e) => setSKU(e.target.value)}
                    disabled={!!editingProduct}
                    placeholder="XYZ-1234"
                    className="w-full pl-3 pr-8 py-2 border border-slate-200 rounded-lg text-slate-800 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all uppercase disabled:bg-slate-50 disabled:text-slate-400"
                    required
                  />
                  {!editingProduct && (
                    <button
                      type="button"
                      onClick={handleRegenerateSKU}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-blue-500 cursor-pointer"
                      title="Generar SKU automático"
                    >
                      <RefreshCw size={14} className="animate-spin-slow" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Categoría
                </label>
                <select
                  id="form-categoria"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Quantities & Values */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2">
              Existencias y Finanzas
            </h4>

            {/* Stocks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Stock Inicial Actual
                </label>
                <input
                  id="form-stock-actual"
                  type="number"
                  min="0"
                  value={stockActual}
                  onChange={(e) => setStockActual(Math.max(0, parseInt(e.target.value) || 0))}
                  placeholder="10"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Stock Mínimo de Alerta
                </label>
                <input
                  id="form-stock-minimo"
                  type="number"
                  min="0"
                  value={stockMinimo}
                  onChange={(e) => setStockMinimo(Math.max(0, parseInt(e.target.value) || 0))}
                  placeholder="5"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono"
                  required
                />
              </div>
            </div>

            {/* Prices */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Precio de Compra (MXN)
                </label>
                <input
                  id="form-precio-compra"
                  type="number"
                  min="0"
                  step="0.01"
                  value={precioCompra}
                  onChange={(e) => setPrecioCompra(Math.max(0, parseFloat(e.target.value) || 0))}
                  placeholder="100.00"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Precio de Venta (MXN)
                </label>
                <input
                  id="form-precio-venta"
                  type="number"
                  min="0"
                  step="0.01"
                  value={precioVenta}
                  onChange={(e) => setPrecioVenta(Math.max(0, parseFloat(e.target.value) || 0))}
                  placeholder="180.00"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono"
                  required
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions inside the form */}
        <div className="border-t border-slate-100 pt-6 flex justify-end gap-3">
          <button
            id="form-cancel-button"
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            id="form-submit-button"
            type="submit"
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow shadow-blue-500/10 hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Save size={14} />
            <span>{editingProduct ? 'Guardar Cambios' : 'Registrar Producto'}</span>
          </button>
        </div>
      </form>
    </motion.div>
  );
}
