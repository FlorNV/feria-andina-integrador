export type Rol = 'cooperativa' | 'comprador';

export interface Cooperativa {
  id: string;
  nombre: string;
}

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
  cooperativaId?: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  usuario: Usuario;
}

export interface Producto {
  id: string;
  cooperativaId: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  activo: boolean;
  creadoEn: string;
  actualizadoEn: string;
}

export interface ProductoInput {
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
}

export interface ProductoUpdate {
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
}

export interface ItemPedidoInput {
  productoId: string;
  cantidad: number;
}

export interface PedidoInput {
  cooperativaId: string;
  items: ItemPedidoInput[];
}

export interface ItemPedido {
  productoId: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export type EstadoPedido = 'recibido' | 'preparado' | 'entregado';

export type EstadoPedidoSiguiente = 'preparado' | 'entregado';

export interface CambioEstado {
  estado: EstadoPedido;
  fecha: string;
}

export interface Pedido {
  id: string;
  cooperativaId: string;
  compradorId: string;
  items: ItemPedido[];
  total: number;
  estado: EstadoPedido;
  historialEstados: CambioEstado[];
  creadoEn: string;
  actualizadoEn: string;
}

export interface PedidoEstadoInput {
  estado: EstadoPedidoSiguiente;
}

export interface VentaProducto {
  productoId: string;
  nombre: string;
  cantidad: number;
  total: number;
}

export interface VentaMes {
  mes: string;
  cantidad: number;
  total: number;
}

export interface VentasResponse {
  porProducto: VentaProducto[];
  porMes: VentaMes[];
}

export interface ErrorResponse {
  error: string;
}

export interface HealthResponse {
  status: string;
}
