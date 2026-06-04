import { Product } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    nombre: 'Laptop HP ProBook 450',
    SKU: 'LAP-HP-PB450',
    categoria: 'Tecnología',
    stockActual: 12,
    stockMinimo: 5,
    precioCompra: 650.00,
    precioVenta: 899.99
  },
  {
    id: '2',
    nombre: 'Monitor Gamer Asus 24"',
    SKU: 'MON-AS-24G',
    categoria: 'Tecnología',
    stockActual: 3,
    stockMinimo: 6,
    precioCompra: 120.00,
    precioVenta: 189.50
  },
  {
    id: '3',
    nombre: 'Teclado Mecánico RGB Redragon',
    SKU: 'TEC-RD-K552',
    categoria: 'Accesorios',
    stockActual: 25,
    stockMinimo: 10,
    precioCompra: 22.50,
    precioVenta: 45.00
  },
  {
    id: '4',
    nombre: 'Silla Ergonómica Pro',
    SKU: 'FUR-CH-ERG01',
    categoria: 'Mobiliario',
    stockActual: 2,
    stockMinimo: 4,
    precioCompra: 110.00,
    precioVenta: 199.90
  },
  {
    id: '5',
    nombre: 'Mouse Inalámbrico Logitech M185',
    SKU: 'MOU-LT-M185',
    categoria: 'Accesorios',
    stockActual: 45,
    stockMinimo: 15,
    precioCompra: 8.50,
    precioVenta: 15.99
  },
  {
    id: '6',
    nombre: 'Impresora Multifuncional Epson L3210',
    SKU: 'IMP-EP-L3210',
    categoria: 'Tecnología',
    stockActual: 1,
    stockMinimo: 3,
    precioCompra: 140.00,
    precioVenta: 220.00
  }
];

export const CATEGORIES = [
  'Tecnología',
  'Accesorios',
  'Mobiliario',
  'Oficina',
  'Otros'
];
