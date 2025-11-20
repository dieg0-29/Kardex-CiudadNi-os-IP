
export enum UnidadTipo {
    KG = 'Kg',
    LITROS = 'Litros',
    UNIDADES = 'Unidades',
    LATAS = 'Latas',
    SACOS = 'Sacos'
  }
  
  export enum MovimientoTipo {
    ENTRADA = 'ENTRADA',
    SALIDA = 'SALIDA'
  }
  
  export enum MotivoTipo {
    DONACION = 'Donación',
    BIOHUERTO = 'Biohuerto',
    COMPRA = 'Compra',
    DESAYUNO = 'Cocina - Desayuno',
    ALMUERZO = 'Cocina - Almuerzo',
    CENA = 'Cocina - Cena',
    VENCIDO = 'Vencido / Dañado',
    OTRO = 'Otro'
  }

  export interface Categoria {
    id: string; // UUID
    nombre: string;
  }
  
  export interface Producto {
    id: string; // UUID
    nombre: string;
    categoria: string; // Nombre de la categoría (join)
    categoriaId: string; // UUID de la categoría
    stockActual: number;
    unidad: UnidadTipo;
    stockMinimo: number;
    fechaVencimiento?: string;
  }
  
  export interface Transaccion {
    id: string; // UUID
    productoId: string; // UUID
    productoNombre: string; 
    tipo: MovimientoTipo;
    cantidad: number;
    motivo: MotivoTipo;
    fecha: string;
    notas?: string;
  }
  
  export interface EstadisticasInventario {
    totalProductos: number;
    itemsStockBajo: number;
    totalTransacciones: number;
    itemsPorVencer: number;
  }

  export interface RecetaIngrediente {
    productoId: string; // UUID
    cantidad: number;
  }

  export interface Receta {
    id: string; // UUID
    nombre: string;
    descripcion?: string;
    comensalesBase: number; // Mapeado a porciones_base
    ingredientes: RecetaIngrediente[];
  }
