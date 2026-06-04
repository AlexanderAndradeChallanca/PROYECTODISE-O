import React, { useState, useEffect } from 'react';
import { Product } from './types';
import { INITIAL_PRODUCTS } from './data/initialProducts';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import InventoryTable from './components/InventoryTable';
import ProductForm from './components/ProductForm';
import {
  Package,
  LayoutDashboard,
  ClipboardList,
  PlusSquare,
  LogOut,
  Bell,
  Menu,
  X,
  User,
  ShieldCheck,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('stockmaster_auth') === 'true';
  });
  const [username, setUsername] = useState<string>(() => {
    return localStorage.getItem('stockmaster_user') || 'Administrador';
  });

  // Navigation state
  const [currentView, setCurrentView] = useState<'dashboard' | 'inventory' | 'form'>('dashboard');

  // Product Database state (locally persistent)
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('stockmaster_products');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (err) {
        console.error('Error parsing product database:', err);
      }
    }
    return INITIAL_PRODUCTS;
  });

  // Active product being edited
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Mobile menu control
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Success Notification banner
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'warn' | 'info' } | null>(null);

  // Persist products database
  useEffect(() => {
    localStorage.setItem('stockmaster_products', JSON.stringify(products));
  }, [products]);

  // Display ephemeral notifications helper
  const showNotification = (message: string, type: 'success' | 'warn' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // Mock Authentication handler
  const handleLoginSuccess = (userVal: string) => {
    setIsAuthenticated(true);
    const friendlyName = userVal.toLowerCase() === 'admin' ? 'Administrador del Sistema' : userVal;
    setUsername(friendlyName);
    localStorage.setItem('stockmaster_auth', 'true');
    localStorage.setItem('stockmaster_user', friendlyName);
    showNotification(`Sesión iniciada como ${friendlyName}`, 'success');
  };

  // Logout handler
  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('stockmaster_auth');
    localStorage.removeItem('stockmaster_user');
  };

  // Action: Modify stock delta (+1 or -1 or direct input)
  const handleModifyStock = (productId: string, delta: number) => {
    setProducts((prev) =>
      prev.map((prod) => {
        if (prod.id === productId) {
          const newStock = Math.max(0, prod.stockActual + delta);
          
          // Triggers low stock alert notifications dynamically
          if (newStock <= prod.stockMinimo && prod.stockActual > prod.stockMinimo) {
            showNotification(`¡Alerta! "${prod.nombre}" ha caído por debajo del stock mínimo.`, 'warn');
          } else if (newStock > prod.stockMinimo && prod.stockActual <= prod.stockMinimo) {
            showNotification(`"${prod.nombre}" ha sido reabastecido correctamente.`, 'success');
          } else {
            showNotification(`Existencias de "${prod.nombre}" modificadas.`, 'info');
          }

          return { ...prod, stockActual: newStock };
        }
        return prod;
      })
    );
  };

  // Action: Delete a product
  const handleDeleteProduct = (productId: string) => {
    const found = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    if (found) {
      showNotification(`Producto "${found.nombre}" eliminado permanentemente.`, 'info');
    }
  };

  // Action: Save product (either created or edited)
  const handleSaveProduct = (formValues: Omit<Product, 'id'> & { id?: string }) => {
    if (formValues.id) {
      // Edit Mode
      setProducts((prev) =>
        prev.map((p) => (p.id === formValues.id ? (formValues as Product) : p))
      );
      showNotification(`Producto "${formValues.nombre}" actualizado correctamente.`, 'success');
    } else {
      // Add Mode
      const newProduct: Product = {
        id: Date.now().toString(),
        nombre: formValues.nombre,
        SKU: formValues.SKU,
        categoria: formValues.categoria,
        stockActual: formValues.stockActual,
        stockMinimo: formValues.stockMinimo,
        precioCompra: formValues.precioCompra,
        precioVenta: formValues.precioVenta
      };
      setProducts((prev) => [newProduct, ...prev]);
      showNotification(`Se ha registrado "${formValues.nombre}" en el inventario.`, 'success');
    }

    setEditingProduct(null);
    setCurrentView('inventory');
  };

  // Trigger: Open edit form
  const handleEditProductTrigger = (product: Product) => {
    setEditingProduct(product);
    setCurrentView('form');
  };

  // Trigger: Open clean creation form
  const handleAddProductTrigger = () => {
    setEditingProduct(null);
    setCurrentView('form');
  };

  // Count low stock items for visual badges
  const lowStockCount = products.filter((p) => p.stockActual <= p.stockMinimo).length;

  // Render Login screen if not authenticated
  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 antialiased selection:bg-blue-100 selection:text-blue-900">
      
      {/* Dynamic Global Top Notification Banner */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4"
          >
            <div
              className={`p-4 rounded-xl shadow-lg border flex items-start gap-3 transition-colors ${
                notification.type === 'success'
                  ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
                  : notification.type === 'warn'
                  ? 'bg-rose-50 border-rose-100 text-rose-850'
                  : 'bg-blue-50 border-blue-100 text-blue-800'
              }`}
            >
              <div className="shrink-0 mt-0.5">
                {notification.type === 'success' ? (
                  <CheckCircle className="text-emerald-500" size={18} />
                ) : notification.type === 'warn' ? (
                  <AlertTriangle className="text-rose-500 animate-pulse" size={18} />
                ) : (
                  <Bell className="text-blue-500" size={18} />
                )}
              </div>
              <div className="flex-1 text-xs font-semibold">
                {notification.message}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Bar Navigation (Responsive Header) */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40 shadow-sm shadow-slate-100/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            {/* Logo area */}
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-blue-600 rounded-lg text-white shadow-md shadow-blue-500/10">
                <Package size={22} />
              </div>
              <div>
                <span className="font-bold text-xl tracking-tight text-slate-800 block">
                  Stock<span className="text-blue-600">Master</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono -mt-1 block font-semibold leading-3">
                  CONTROL DE INVENTARIO
                </span>
              </div>
            </div>

            {/* Desktop Navigation links */}
            <nav className="hidden md:flex items-center gap-1">
              <button
                id="nav-to-dashboard"
                onClick={() => {
                  setCurrentView('dashboard');
                  setEditingProduct(null);
                }}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                  currentView === 'dashboard'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </button>

              <button
                id="nav-to-inventory"
                onClick={() => {
                  setCurrentView('inventory');
                  setEditingProduct(null);
                }}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                  currentView === 'inventory' || (currentView === 'form' && editingProduct)
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <ClipboardList size={16} />
                <span>Inventario</span>
                {lowStockCount > 0 && (
                  <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full inline-block animate-pulse">
                    {lowStockCount}
                  </span>
                )}
              </button>

              <button
                id="nav-to-add-product"
                onClick={handleAddProductTrigger}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                  currentView === 'form' && !editingProduct
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <PlusSquare size={16} />
                <span>Nuevo Producto</span>
              </button>
            </nav>

            {/* User credentials and logout badge */}
            <div className="hidden md:flex items-center gap-4">
              <div className="flex items-center gap-2 text-slate-700 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                <ShieldCheck size={16} className="text-blue-600" />
                <span className="text-xs font-semibold max-w-[120px] truncate">
                  {username}
                </span>
              </div>
              <button
                id="btn-logout"
                onClick={handleLogout}
                className="p-2 border border-slate-200 hover:border-rose-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50/50 rounded-lg transition-all cursor-pointer"
                title="Cerrar sesión"
              >
                <LogOut size={16} />
              </button>
            </div>

            {/* Mobile menu trigger */}
            <div className="flex items-center md:hidden gap-2">
              {lowStockCount > 0 && currentView !== 'inventory' && (
                <span className="bg-rose-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
                  {lowStockCount}
                </span>
              )}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-600 hover:text-slate-800 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-slate-100 bg-white"
            >
              <div className="px-4 py-3 space-y-1.5">
                <button
                  onClick={() => {
                    setCurrentView('dashboard');
                    setEditingProduct(null);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-lg transition-colors ${
                    currentView === 'dashboard' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <LayoutDashboard size={18} />
                  <span>Dashboard Principal</span>
                </button>

                <button
                  onClick={() => {
                    setCurrentView('inventory');
                    setEditingProduct(null);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-lg transition-colors ${
                    currentView === 'inventory' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <ClipboardList size={18} />
                  <span>Existencias / Tabla</span>
                  {lowStockCount > 0 && (
                    <span className="ml-auto bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      {lowStockCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => {
                    handleAddProductTrigger();
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-lg transition-colors ${
                    currentView === 'form' && !editingProduct ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <PlusSquare size={18} />
                  <span>Registrar Producto</span>
                </button>

                <div className="border-t border-slate-100 pt-3 mt-3 flex items-center justify-between px-3">
                  <div className="flex items-center gap-2">
                    <User size={16} className="text-slate-400" />
                    <span className="text-xs font-semibold text-slate-600 max-w-[150px] truncate">
                      {username}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-1.5 text-xs font-bold text-rose-600 bg-rose-50 py-1.5 px-3 rounded-lg border border-rose-100 cursor-pointer"
                  >
                    <LogOut size={14} />
                    <span>Salir</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Interactive Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <AnimatePresence mode="wait">
          
          {/* VIEW: Dashboard */}
          {currentView === 'dashboard' && (
            <motion.div
              key="dashboard-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <Dashboard
                products={products}
                onSelectProduct={(p) => {
                  handleEditProductTrigger(p);
                }}
              />
            </motion.div>
          )}

          {/* VIEW: Inventory list and table actions */}
          {currentView === 'inventory' && (
            <motion.div
              key="inventory-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <InventoryTable
                products={products}
                onModifyStock={handleModifyStock}
                onDeleteProduct={handleDeleteProduct}
                onEditProduct={handleEditProductTrigger}
                onAddTrigger={handleAddProductTrigger}
              />
            </motion.div>
          )}

          {/* VIEW: Form to Add/Edit Products */}
          {currentView === 'form' && (
            <motion.div
              key="form-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <ProductForm
                editingProduct={editingProduct}
                onSaveProduct={handleSaveProduct}
                onCancel={() => {
                  setEditingProduct(null);
                  setCurrentView('inventory');
                }}
                existingSKUs={products.map((p) => p.SKU)}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Modern minimal footer */}
      <footer className="bg-white border-t border-slate-100 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-400">
          <div>
            &copy; 2026 StockMaster. Todos los derechos reservados.
          </div>
          <div className="flex gap-4 font-mono text-[10px]">
            <span>STITCH SYSTEM INTUITIVE BUILD v2.1</span>
            <span>&bull;</span>
            <span>PERSISTENCIA LOCAL ACTIVA</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
