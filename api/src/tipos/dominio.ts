export type Rol = 'cooperativa' | 'comprador';

export type EstadoPedido = 'recibido' | 'preparado' | 'entregado';

export interface Cooperativa {
  id: string;
  nombre: string;
}

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  passwordHash: string;
  rol: Rol;
  cooperativaId?: string;
}

export type UsuarioPublico = Omit<Usuario, 'passwordHash'>;

export interface LoginResponse {
  token: string;
  usuario: UsuarioPublico;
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

export interface ItemPedido {
  productoId: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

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

export interface Sesion {
  token: string;
  usuarioId: string;
  creadoEn: string;
}

export interface EstadoDatos {
  version: number;
  cooperativas: Cooperativa[];
  usuarios: Usuario[];
  productos: Producto[];
  pedidos: Pedido[];
  sesiones: Sesion[];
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
