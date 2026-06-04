export interface Product {
  id: string;
  nombre: string;
  SKU: string;
  categoria: string;
  stockActual: number;
  stockMinimo: number;
  precioCompra: number;
  precioVenta: number;
}

export interface InventoryStats {
  totalProductos: number;
  totalUnidades: number;
  valorInventario: number;
  alertasStock: number;
}
