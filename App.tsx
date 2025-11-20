
import React, { useState, useEffect } from 'react';
import { Producto, Transaccion, UnidadTipo, MovimientoTipo, MotivoTipo, EstadisticasInventario, Receta, Categoria } from './types';
import { MovementsForm } from './components/MovementsForm';
import { Button, Card, Badge } from './components/UiComponents';
import { RecipeManager } from './components/RecipeManager';
import { api } from './services/api';

// Helper: Calcular días hasta vencimiento
const calcularDiasVencimiento = (fechaStr?: string): number | null => {
    if (!fechaStr) return null;
    const hoy = new Date();
    hoy.setHours(0,0,0,0);
    const exp = new Date(fechaStr);
    exp.setHours(0,0,0,0);
    const diffTime = exp.getTime() - hoy.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

const App = () => {
  const [tabActiva, setTabActiva] = useState<'dashboard' | 'inventario' | 'movimientos' | 'recetas'>('dashboard');
  
  // Estado Datos
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [transacciones, setTransacciones] = useState<Transaccion[]>([]);
  const [recetas, setRecetas] = useState<Receta[]>([]);
  
  // Estado Carga / Error
  const [cargando, setCargando] = useState(true);
  const [mensajeError, setMensajeError] = useState('');

  // Estado Formularios
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [categoriaIdSeleccionada, setCategoriaIdSeleccionada] = useState('');
  const [nuevaUnidad, setNuevaUnidad] = useState<UnidadTipo>(UnidadTipo.KG);
  const [nuevoMinimo, setNuevoMinimo] = useState(10);
  const [nuevaFechaVenc, setNuevaFechaVenc] = useState('');
  const [mostrarAgregarProd, setMostrarAgregarProd] = useState(false);
  const [procesando, setProcesando] = useState(false);

  // Carga Inicial
  const cargarDatos = async () => {
      try {
          setCargando(true);
          setMensajeError('');
          
          // Cargar categorías y productos en paralelo
          const [cats, prods, trans, recs] = await Promise.all([
              api.obtenerCategorias(),
              api.obtenerProductos(),
              api.obtenerTransacciones(),
              api.obtenerRecetas()
          ]);

          setCategorias(cats);
          setProductos(prods);
          setTransacciones(trans);
          setRecetas(recs);
      } catch (err: any) {
          console.error(err);
          let msg = err.message || 'Error desconocido';
          if (msg.includes('fetch')) msg = 'Error de conexión. Verifica tu internet.';
          setMensajeError('Error cargando datos: ' + msg);
      } finally {
          setCargando(false);
      }
  };

  useEffect(() => {
      cargarDatos();
  }, []);

  // Estadísticas Derivadas
  const stats: EstadisticasInventario = {
    totalProductos: productos.length,
    itemsStockBajo: productos.filter(p => p.stockActual <= p.stockMinimo).length,
    totalTransacciones: transacciones.length,
    itemsPorVencer: productos.filter(p => {
        const dias = calcularDiasVencimiento(p.fechaVencimiento);
        return dias !== null && dias <= 15 && dias >= 0; 
    }).length
  };

  // Handlers
  const manejarAgregarProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoNombre || !categoriaIdSeleccionada) return;

    try {
        setProcesando(true);
        await api.crearProducto({
            nombre: nuevoNombre,
            categoriaId: categoriaIdSeleccionada,
            stockActual: 0,
            unidad: nuevaUnidad,
            stockMinimo: nuevoMinimo,
            fechaVencimiento: nuevaFechaVenc || undefined
        });
        
        await cargarDatos();
        
        setNuevoNombre('');
        // No reseteamos la categoría para facilitar ingresos masivos
        setNuevaFechaVenc('');
        setMostrarAgregarProd(false);
    } catch (err: any) {
        alert('Error creando producto: ' + err.message);
    } finally {
        setProcesando(false);
    }
  };

  const manejarTransaccion = async (productoId: string, tipo: MovimientoTipo, cantidad: number, motivo: MotivoTipo) => {
    try {
        setProcesando(true);
        await api.crearTransaccion({
            productoId,
            tipo,
            cantidad,
            motivo
        });
        await cargarDatos();
        alert('Movimiento registrado con éxito');
    } catch (err: any) {
        alert('Error registrando movimiento: ' + err.message);
    } finally {
        setProcesando(false);
    }
  };

  const manejarAgregarReceta = async (nuevaReceta: Receta) => {
    try {
        setProcesando(true);
        await api.crearReceta(nuevaReceta);
        await cargarDatos();
    } catch (err: any) {
        alert('Error guardando receta: ' + err.message);
    } finally {
        setProcesando(false);
    }
  };

  const manejarEliminarReceta = async (id: string) => {
    try {
        setProcesando(true);
        await api.eliminarReceta(id);
        await cargarDatos();
    } catch (err: any) {
        alert('Error eliminando receta: ' + err.message);
    } finally {
        setProcesando(false);
    }
  };

  const inputClass = "w-full p-3 bg-white text-black text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:outline-none";

  if (cargando && productos.length === 0 && categorias.length === 0) {
      return (
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="text-center">
                  <div className="w-16 h-16 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <h2 className="text-2xl font-fredoka text-gray-600">Cargando Almacén...</h2>
                  {api.esModoDemo && <p className="text-sm text-gray-400 mt-2">(Modo Demo Activo)</p>}
              </div>
          </div>
      );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b border-brand-blue/10 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-24">
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-start leading-none scale-110 origin-left">
                <span className="text-2xl font-fredoka text-brand-green font-bold tracking-tight">Ciudad</span>
                <div className="flex gap-1">
                    <span className="text-xs font-bold text-brand-blue self-center">DE LOS</span>
                    <span className="text-2xl font-fredoka text-brand-orange font-bold -mt-1">Niños</span>
                </div>
                <span className="text-[10px] text-brand-blue tracking-widest font-bold">KARDEX</span>
              </div>
            </div>
            
            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-6">
              <button onClick={() => setTabActiva('dashboard')} className={`px-4 py-3 rounded-lg text-lg font-medium transition-colors ${tabActiva === 'dashboard' ? 'text-brand-blue bg-blue-50' : 'text-gray-600 hover:text-gray-900'}`}>Panel Principal</button>
              <button onClick={() => setTabActiva('inventario')} className={`px-4 py-3 rounded-lg text-lg font-medium transition-colors ${tabActiva === 'inventario' ? 'text-brand-blue bg-blue-50' : 'text-gray-600 hover:text-gray-900'}`}>Inventario</button>
              <button onClick={() => setTabActiva('movimientos')} className={`px-4 py-3 rounded-lg text-lg font-medium transition-colors ${tabActiva === 'movimientos' ? 'text-brand-blue bg-blue-50' : 'text-gray-600 hover:text-gray-900'}`}>Movimientos</button>
              <button onClick={() => setTabActiva('recetas')} className={`px-4 py-3 rounded-lg text-lg font-medium transition-colors flex items-center gap-2 ${tabActiva === 'recetas' ? 'text-white bg-brand-orange shadow-md' : 'text-gray-600 hover:text-gray-900'}`}><span>📖</span> Recetas</button>
            </div>
          </div>
        </div>
        {/* Mobile Nav Bar */}
        <div className="md:hidden flex justify-around bg-gray-50 border-t border-gray-200 p-2 text-sm">
             <button onClick={() => setTabActiva('dashboard')} className={`p-2 ${tabActiva === 'dashboard' ? 'text-brand-blue font-bold' : 'text-gray-500'}`}>Panel</button>
             <button onClick={() => setTabActiva('inventario')} className={`p-2 ${tabActiva === 'inventario' ? 'text-brand-blue font-bold' : 'text-gray-500'}`}>Inv.</button>
             <button onClick={() => setTabActiva('movimientos')} className={`p-2 ${tabActiva === 'movimientos' ? 'text-brand-blue font-bold' : 'text-gray-500'}`}>Mov.</button>
             <button onClick={() => setTabActiva('recetas')} className={`p-2 ${tabActiva === 'recetas' ? 'text-brand-orange font-bold' : 'text-gray-500'}`}>Recetas</button>
        </div>
      </nav>

      {/* Banner Demo Mode */}
      {api.esModoDemo && (
          <div className="bg-brand-yellow text-yellow-900 px-4 py-2 text-center text-sm font-bold shadow-sm">
              ⚠️ MODO DEMO: Los datos son temporales. Conecta tu base de datos Supabase para guardar cambios reales.
          </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-grow w-full">
        {mensajeError && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded shadow">
                <p className="font-bold">Error</p>
                <p>{mensajeError}</p>
                <Button variant="outline" className="mt-2 text-sm" onClick={cargarDatos}>Reintentar</Button>
            </div>
        )}

        {procesando && (
             <div className="fixed inset-0 bg-black/20 z-50 cursor-wait flex items-center justify-center">
                 <div className="bg-white p-4 rounded-lg shadow-lg flex items-center gap-3">
                     <div className="animate-spin h-5 w-5 border-2 border-brand-blue rounded-full border-t-transparent"></div>
                     Procesando...
                 </div>
             </div>
        )}
        
        {/* DASHBOARD VIEW */}
        {tabActiva === 'dashboard' && (
          <div className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <Card className="bg-gradient-to-br from-blue-50 to-white border-l-8 border-l-brand-blue transform hover:-translate-y-1 transition duration-300">
                <div className="text-gray-600 text-base font-bold uppercase tracking-wide">Total Productos</div>
                <div className="text-5xl font-fredoka text-brand-blue mt-3 font-bold">{stats.totalProductos}</div>
              </Card>
              
              <Card className="bg-gradient-to-br from-red-50 to-white border-l-8 border-l-brand-red transform hover:-translate-y-1 transition duration-300">
                <div className="text-gray-600 text-base font-bold uppercase tracking-wide">Stock Bajo/Critico</div>
                <div className="text-5xl font-fredoka text-brand-red mt-3 font-bold">{stats.itemsStockBajo}</div>
              </Card>

              <Card className="bg-gradient-to-br from-yellow-50 to-white border-l-8 border-l-brand-yellow transform hover:-translate-y-1 transition duration-300">
                 <div className="text-gray-600 text-base font-bold uppercase tracking-wide">Por Vencer (15d)</div>
                 <div className="text-5xl font-fredoka text-brand-yellow mt-3 font-bold">{stats.itemsPorVencer}</div>
                 <div className="text-sm text-gray-500 mt-2 font-medium">¡Priorizar uso!</div>
              </Card>

              <Card className="bg-gradient-to-br from-orange-50 to-white border-l-8 border-l-brand-orange transform hover:-translate-y-1 transition duration-300">
                 <div className="text-gray-600 text-base font-bold uppercase tracking-wide">Movimientos</div>
                 <div className="text-5xl font-fredoka text-brand-orange mt-3 font-bold">{stats.totalTransacciones}</div>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <Card title="Productos por Vencer" className="h-full">
                  {productos
                    .filter(p => p.fechaVencimiento)
                    .sort((a, b) => new Date(a.fechaVencimiento!).getTime() - new Date(b.fechaVencimiento!).getTime())
                    .slice(0, 5)
                    .map(prod => {
                        const dias = calcularDiasVencimiento(prod.fechaVencimiento);
                        let colorEstado = 'text-green-600';
                        let textoEstado = 'Vigente';
                        
                        if (dias! < 0) { colorEstado = 'text-red-600 font-bold'; textoEstado = 'VENCIDO'; }
                        else if (dias! <= 15) { colorEstado = 'text-brand-orange font-bold'; textoEstado = `${dias} días rest.`; }
                        else { textoEstado = `${dias} días rest.`; }

                        return (
                            <div key={prod.id} className="flex justify-between items-center py-4 border-b last:border-0">
                                <div>
                                    <div className="font-bold text-xl text-gray-800">{prod.nombre}</div>
                                    <div className="text-sm text-gray-500">Stock: {prod.stockActual} {prod.unidad}</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-base font-bold text-gray-800">{new Date(prod.fechaVencimiento!).toLocaleDateString()}</div>
                                    <div className={`text-sm ${colorEstado}`}>{textoEstado}</div>
                                </div>
                            </div>
                        );
                    })
                  }
                  {productos.filter(p => p.fechaVencimiento).length === 0 && <p className="text-gray-400 italic">No hay productos con vencimiento cercano.</p>}
                  <button onClick={() => setTabActiva('inventario')} className="w-full text-center text-brand-blue text-lg mt-6 font-bold hover:underline p-2 hover:bg-blue-50 rounded-lg transition">Gestionar Inventario</button>
              </Card>

              <Card title="Últimos Movimientos" className="h-full">
                  {transacciones.slice(0,5).map(t => (
                       <div key={t.id} className="flex items-center justify-between py-4 border-b last:border-0">
                          <div className="flex items-center gap-4">
                              <div className={`w-3 h-3 rounded-full flex-shrink-0 ${t.tipo === MovimientoTipo.ENTRADA ? 'bg-brand-green' : 'bg-brand-red'}`}></div>
                              <div>
                                  <div className="font-bold text-lg text-gray-800">{t.productoNombre}</div>
                                  <div className="text-sm text-gray-500">{new Date(t.fecha).toLocaleDateString()} - {t.motivo}</div>
                              </div>
                          </div>
                          <div className={`font-bold text-xl ${t.tipo === MovimientoTipo.ENTRADA ? 'text-brand-green' : 'text-brand-red'}`}>
                              {t.tipo === MovimientoTipo.ENTRADA ? '+' : '-'}{t.cantidad}
                          </div>
                       </div>
                  ))}
                  {transacciones.length === 0 && <p className="text-gray-400 italic">Sin movimientos recientes.</p>}
              </Card>
            </div>
          </div>
        )}

        {/* INVENTORY VIEW */}
        {tabActiva === 'inventario' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl font-fredoka font-bold text-gray-800">Inventario General</h2>
              <Button onClick={() => setMostrarAgregarProd(!mostrarAgregarProd)} className="text-lg px-6 py-3">
                {mostrarAgregarProd ? 'Cancelar' : '+ Nuevo Producto'}
              </Button>
            </div>

            {mostrarAgregarProd && (
              <Card className="bg-blue-50 animate-fade-in-down border border-blue-100 shadow-lg">
                <form onSubmit={manejarAgregarProducto} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 items-end">
                   <div className="lg:col-span-2">
                     <label className="block text-sm font-bold text-gray-600 mb-2">Nombre Producto</label>
                     <input required type="text" className={inputClass} value={nuevoNombre} onChange={e => setNuevoNombre(e.target.value)} placeholder="Ej. Fideos Tallarín" />
                   </div>
                   <div>
                     <label className="block text-sm font-bold text-gray-600 mb-2">Categoría</label>
                     <select required className={inputClass} value={categoriaIdSeleccionada} onChange={e => setCategoriaIdSeleccionada(e.target.value)}>
                        <option value="">Seleccionar...</option>
                        {categorias.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                        ))}
                     </select>
                   </div>
                   <div>
                     <label className="block text-sm font-bold text-gray-600 mb-2">Vencimiento</label>
                     <input type="date" className={inputClass} value={nuevaFechaVenc} onChange={e => setNuevaFechaVenc(e.target.value)} />
                   </div>
                   <div>
                     <label className="block text-sm font-bold text-gray-600 mb-2">Unidad</label>
                     <select className={inputClass} value={nuevaUnidad} onChange={e => setNuevaUnidad(e.target.value as UnidadTipo)}>
                        {Object.values(UnidadTipo).map(u => <option key={u} value={u}>{u}</option>)}
                     </select>
                   </div>
                   <Button type="submit" variant="secondary" className="text-lg h-[52px]" disabled={procesando}>Guardar</Button>
                </form>
              </Card>
            )}

            <div className="overflow-x-auto rounded-xl shadow-md border border-gray-200 bg-white">
              <table className="min-w-full">
                <thead className="bg-gray-100 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-600 uppercase tracking-wider">Producto</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-600 uppercase tracking-wider">Vencimiento</th>
                    <th className="px-6 py-4 text-right text-sm font-bold text-gray-600 uppercase tracking-wider">Stock Actual</th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-gray-600 uppercase tracking-wider">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {productos.map((prod) => {
                    const diasVenc = calcularDiasVencimiento(prod.fechaVencimiento);
                    let badgeExp = null;
                    
                    if (diasVenc !== null) {
                        if (diasVenc < 0) badgeExp = <Badge type="error">VENCIDO</Badge>;
                        else if (diasVenc <= 15) badgeExp = <Badge type="warning">Vence pronto</Badge>;
                    }

                    return (
                      <tr key={prod.id} className="hover:bg-blue-50/30 transition-colors">
                        <td className="px-6 py-5 whitespace-nowrap">
                            <div className="font-bold text-gray-900 text-lg">{prod.nombre}</div>
                            <div className="text-sm text-gray-500">{prod.categoria}</div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap text-lg text-gray-700">
                            {prod.fechaVencimiento ? new Date(prod.fechaVencimiento).toLocaleDateString() : <span className="text-gray-400 text-sm italic">No registrado</span>}
                            <div className="mt-1">{badgeExp}</div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap text-right font-mono text-xl text-gray-800 font-bold">
                          {prod.stockActual} <span className="text-sm font-normal text-gray-400">{prod.unidad}</span>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap text-center">
                          {prod.stockActual <= prod.stockMinimo ? (
                            <Badge type="error">Stock Bajo</Badge>
                          ) : (
                            <Badge type="success">Stock OK</Badge>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {productos.length === 0 && !cargando && (
                 <div className="text-center py-16 text-gray-400 text-xl">No hay productos registrados.</div>
            )}
          </div>
        )}

        {/* MOVEMENTS VIEW */}
        {tabActiva === 'movimientos' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
             <div className="lg:col-span-1">
                <MovementsForm productos={productos} onTransaction={manejarTransaccion} />
             </div>
             <div className="lg:col-span-2">
                <Card title="Historial de Movimientos">
                   <div className="overflow-x-auto">
                     <table className="min-w-full">
                        <thead>
                            <tr className="border-b border-gray-200">
                                <th className="pb-4 text-left text-sm font-bold text-gray-400 uppercase">Fecha</th>
                                <th className="pb-4 text-left text-sm font-bold text-gray-400 uppercase">Producto</th>
                                <th className="pb-4 text-left text-sm font-bold text-gray-400 uppercase">Motivo</th>
                                <th className="pb-4 text-right text-sm font-bold text-gray-400 uppercase">Cant.</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {transacciones.map(t => (
                                <tr key={t.id} className="hover:bg-gray-50">
                                    <td className="py-4 text-base text-gray-500">{new Date(t.fecha).toLocaleDateString()}</td>
                                    <td className="py-4 text-lg font-medium text-gray-800">{t.productoNombre}</td>
                                    <td className="py-4 text-base">
                                        <span className={`px-3 py-1 rounded-full text-sm font-bold ${t.tipo === MovimientoTipo.ENTRADA ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'}`}>
                                            {t.motivo}
                                        </span>
                                    </td>
                                    <td className={`py-4 text-lg text-right font-bold ${t.tipo === MovimientoTipo.ENTRADA ? 'text-brand-green' : 'text-brand-red'}`}>
                                        {t.tipo === MovimientoTipo.ENTRADA ? '+' : '-'}{t.cantidad}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                     </table>
                     {transacciones.length === 0 && !cargando && <div className="py-12 text-center text-gray-400 text-lg">No hay movimientos registrados.</div>}
                   </div>
                </Card>
             </div>
          </div>
        )}

        {/* RECIPES VIEW */}
        {tabActiva === 'recetas' && (
           <RecipeManager 
              productos={productos}
              recetas={recetas}
              onAddRecipe={manejarAgregarReceta}
              onDeleteRecipe={manejarEliminarReceta}
           />
        )}
      </main>
    </div>
  );
};

export default App;
