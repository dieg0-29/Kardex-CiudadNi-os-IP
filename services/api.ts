
import { supabase } from '../lib/supabase';
import { Producto, Transaccion, Receta, MovimientoTipo, UnidadTipo, MotivoTipo, Categoria } from '../types';

// --- POLYFILL SEGURIDAD ---
// Asegura que crypto.randomUUID funcione en todos los navegadores/entornos
if (typeof crypto !== 'undefined' && !crypto.randomUUID) {
  // @ts-ignore
  crypto.randomUUID = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
}

// --- DATOS MOCK (Modo Demo) ---
let mockCategorias: Categoria[] = [
    { id: '550e8400-e29b-41d4-a716-446655440000', nombre: 'Abarrotes' },
    { id: '550e8400-e29b-41d4-a716-446655440001', nombre: 'Lácteos' },
    { id: '550e8400-e29b-41d4-a716-446655440002', nombre: 'Carnes' }
];

let mockProductos: Producto[] = [];
let mockTransacciones: Transaccion[] = [];
let mockRecetas: Receta[] = [];

// --- MAPEO (DB Snake_Case -> Frontend CamelCase) ---

const mapearProductoDesdeDB = (dbProducto: any): Producto => ({
  id: dbProducto.id,
  nombre: dbProducto.nombre,
  // La relación en Supabase devuelve un objeto o array según la query. 
  // Al hacer join select('*, categorias_producto(nombre)'), devuelve { ... , categorias_producto: { nombre: '...' } }
  categoria: dbProducto.categorias_producto?.nombre || 'Sin Categoría',
  categoriaId: dbProducto.categoria_id,
  unidad: dbProducto.unidad as UnidadTipo,
  stockActual: Number(dbProducto.stock_actual),
  stockMinimo: Number(dbProducto.stock_minimo),
  fechaVencimiento: dbProducto.fecha_vencimiento || undefined
});

const mapearTransaccionDesdeDB = (dbMov: any, nombreProducto: string): Transaccion => ({
  id: dbMov.id,
  productoId: dbMov.producto_id,
  productoNombre: nombreProducto,
  tipo: dbMov.tipo === 'ENTRADA' ? MovimientoTipo.ENTRADA : MovimientoTipo.SALIDA,
  cantidad: Number(dbMov.cantidad),
  motivo: dbMov.motivo as MotivoTipo,
  fecha: dbMov.fecha_movimiento, 
  notas: dbMov.notas
});

const mapearRecetaDesdeDB = (dbReceta: any, ingredientes: any[]): Receta => ({
  id: dbReceta.id,
  nombre: dbReceta.nombre,
  descripcion: dbReceta.descripcion,
  comensalesBase: dbReceta.porciones_base,
  ingredientes: ingredientes.map(ing => ({
    productoId: ing.producto_id,
    cantidad: Number(ing.cantidad)
  }))
});

// --- API ---

export const api = {
  esModoDemo: !supabase,

  // 1. Categorías
  async obtenerCategorias(): Promise<Categoria[]> {
    if (!supabase) return mockCategorias;

    // Tabla: categorias_producto
    // @ts-ignore
    const { data, error } = await supabase
      .from('categorias_producto')
      .select('*')
      .order('nombre');
    
    if (error) throw error;
    return data || [];
  },

  // 2. Productos
  async obtenerProductos(): Promise<Producto[]> {
    if (!supabase) return mockProductos;

    // Tabla: productos (Join categorias_producto)
    // @ts-ignore
    const { data, error } = await supabase
      .from('productos')
      .select('*, categorias_producto(id, nombre)') 
      .order('nombre');
    
    if (error) throw error;
    return data.map(mapearProductoDesdeDB);
  },

  async crearProducto(producto: Omit<Producto, 'id' | 'categoria'>): Promise<Producto> {
    if (!supabase) {
        const cat = mockCategorias.find(c => c.id === producto.categoriaId);
        const nuevo = { 
            ...producto, 
            id: crypto.randomUUID(), 
            categoria: cat ? cat.nombre : 'General',
            stockActual: 0 
        };
        mockProductos.push(nuevo);
        return nuevo;
    }

    // @ts-ignore
    const { data, error } = await supabase
      .from('productos')
      .insert({
        nombre: producto.nombre,
        categoria_id: producto.categoriaId, // FK UUID
        unidad: producto.unidad,
        stock_actual: 0,
        stock_minimo: producto.stockMinimo,
        fecha_vencimiento: producto.fechaVencimiento || null
      })
      .select('*, categorias_producto(id, nombre)')
      .single();

    if (error) throw error;
    return mapearProductoDesdeDB(data);
  },

  // 3. Movimientos (Tabla: movimientos)
  async obtenerTransacciones(): Promise<Transaccion[]> {
    if (!supabase) return mockTransacciones;

    // @ts-ignore
    const { data, error } = await supabase
      .from('movimientos')
      .select('*, productos(nombre)')
      .order('fecha_movimiento', { ascending: false });

    if (error) throw error;
    
    return data.map((tx: any) => mapearTransaccionDesdeDB(tx, tx.productos?.nombre || 'Producto Eliminado'));
  },

  async crearTransaccion(tx: Omit<Transaccion, 'id' | 'productoNombre' | 'fecha'>): Promise<void> {
    if (!supabase) {
        const prod = mockProductos.find(p => p.id === tx.productoId);
        if (!prod) throw new Error("Producto no encontrado");
        
        if (tx.tipo === MovimientoTipo.ENTRADA) prod.stockActual += tx.cantidad;
        else {
            if (prod.stockActual < tx.cantidad) throw new Error("Stock insuficiente");
            prod.stockActual -= tx.cantidad;
        }
        
        mockTransacciones.unshift({
            id: crypto.randomUUID(),
            productoId: tx.productoId,
            productoNombre: prod.nombre,
            tipo: tx.tipo,
            cantidad: tx.cantidad,
            motivo: tx.motivo,
            fecha: new Date().toISOString(),
            notas: tx.notas
        });
        return;
    }

    // Insertar en 'movimientos'
    // @ts-ignore
    const { error: txError } = await supabase
      .from('movimientos')
      .insert({
        producto_id: tx.productoId,
        tipo: tx.tipo, // ENTRADA / SALIDA
        cantidad: tx.cantidad,
        motivo: tx.motivo,
        notas: tx.notas
      });

    if (txError) throw txError;

    // Actualizar stock en 'productos' (Optimista o via trigger DB)
    // Aquí lo hacemos manual para feedback inmediato
    // @ts-ignore
    const { data: prodData } = await supabase
      .from('productos')
      .select('stock_actual')
      .eq('id', tx.productoId)
      .single();

    if (prodData) {
      const current = Number(prodData.stock_actual);
      const nuevo = tx.tipo === MovimientoTipo.ENTRADA ? current + tx.cantidad : current - tx.cantidad;
      
      // @ts-ignore
      await supabase.from('productos').update({ stock_actual: nuevo }).eq('id', tx.productoId);
    }
  },

  // 4. Recetas
  async obtenerRecetas(): Promise<Receta[]> {
    if (!supabase) return mockRecetas;

    // @ts-ignore
    const { data: recetas, error } = await supabase.from('recetas').select('*');
    if (error) throw error;

    const recetasFull = await Promise.all(recetas.map(async (r: any) => {
        // Tabla: ingredientes_receta
        // @ts-ignore
        const { data: ings } = await supabase
            .from('ingredientes_receta')
            .select('*')
            .eq('receta_id', r.id);
        
        return mapearRecetaDesdeDB(r, ings || []);
    }));

    return recetasFull;
  },

  async crearReceta(receta: Omit<Receta, 'id'>): Promise<void> {
    if (!supabase) {
        mockRecetas.push({ ...receta, id: crypto.randomUUID() });
        return;
    }

    // Cabecera
    // @ts-ignore
    const { data: nueva, error } = await supabase
        .from('recetas')
        .insert({
            nombre: receta.nombre,
            descripcion: receta.descripcion,
            porciones_base: receta.comensalesBase
        })
        .select()
        .single();
    
    if (error) throw error;

    // Detalle
    const ingsData = receta.ingredientes.map(ing => ({
        receta_id: nueva.id,
        producto_id: ing.productoId,
        cantidad: ing.cantidad
    }));

    // @ts-ignore
    const { error: ingError } = await supabase
        .from('ingredientes_receta')
        .insert(ingsData);

    if (ingError) throw ingError;
  },

  async eliminarReceta(id: string): Promise<void> {
      if (!supabase) {
          mockRecetas = mockRecetas.filter(r => r.id !== id);
          return;
      }
      // @ts-ignore
      await supabase.from('recetas').delete().eq('id', id);
  }
};
