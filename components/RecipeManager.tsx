
import React, { useState } from 'react';
import { Producto, Receta, RecetaIngrediente } from '../types';
import { Button, Card, Badge } from './UiComponents';

interface RecipeManagerProps {
  productos: Producto[];
  recetas: Receta[];
  onAddRecipe: (receta: Receta) => void;
  onDeleteRecipe: (id: string) => void;
}

export const RecipeManager: React.FC<RecipeManagerProps> = ({ productos, recetas, onAddRecipe, onDeleteRecipe }) => {
  const [vista, setVista] = useState<'lista' | 'crear' | 'detalle'>('lista');
  const [recetaSeleccionada, setRecetaSeleccionada] = useState<Receta | null>(null);
  
  // Estado Formulario Crear
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevosComensales, setNuevosComensales] = useState<number>(50);
  const [nuevaDescripcion, setNuevaDescripcion] = useState('');
  const [nuevosIngredientes, setNuevosIngredientes] = useState<RecetaIngrediente[]>([]);
  
  // Estado Agregador Ingredientes
  const [ingIdSeleccionado, setIngIdSeleccionado] = useState('');
  const [ingCantSeleccionada, setIngCantSeleccionada] = useState('');

  // Estado Detalle
  const [comensalesObjetivo, setComensalesObjetivo] = useState<number>(0);

  const agregarIngrediente = () => {
    if (!ingIdSeleccionado || !ingCantSeleccionada) return;
    const cant = parseFloat(ingCantSeleccionada);
    if (isNaN(cant) || cant <= 0) return;

    setNuevosIngredientes([...nuevosIngredientes, { productoId: ingIdSeleccionado, cantidad: cant }]);
    setIngIdSeleccionado('');
    setIngCantSeleccionada('');
  };

  const eliminarIngrediente = (index: number) => {
    const actualizados = [...nuevosIngredientes];
    actualizados.splice(index, 1);
    setNuevosIngredientes(actualizados);
  };

  const guardarReceta = () => {
    if (!nuevoNombre || nuevosIngredientes.length === 0 || nuevosComensales <= 0) return;

    const receta: Receta = {
      id: Date.now().toString(),
      nombre: nuevoNombre,
      descripcion: nuevaDescripcion,
      comensalesBase: nuevosComensales,
      ingredientes: nuevosIngredientes
    };

    onAddRecipe(receta);
    resetForm();
    setVista('lista');
  };

  const resetForm = () => {
    setNuevoNombre('');
    setNuevosComensales(50);
    setNuevaDescripcion('');
    setNuevosIngredientes([]);
    setIngIdSeleccionado('');
    setIngCantSeleccionada('');
  };

  const abrirDetalle = (receta: Receta) => {
    setRecetaSeleccionada(receta);
    setComensalesObjetivo(receta.comensalesBase);
    setVista('detalle');
  };

  const obtenerNombreProd = (id: string) => productos.find(p => p.id === id)?.nombre || 'Producto Desconocido';
  const obtenerUnidadProd = (id: string) => productos.find(p => p.id === id)?.unidad || '';
  const obtenerStockProd = (id: string) => productos.find(p => p.id === id)?.stockActual || 0;

  const inputClass = "w-full p-3 bg-white text-black text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none";

  // Vista Crear
  if (vista === 'crear') {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
            <h2 className="text-3xl font-fredoka font-bold text-gray-800">Nueva Receta</h2>
            <Button variant="outline" onClick={() => setVista('lista')}>Cancelar</Button>
        </div>

        <Card className="border-t-4 border-brand-orange">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                    <label className="block text-base font-bold text-gray-700 mb-2">Nombre del Plato</label>
                    <input 
                        type="text" 
                        value={nuevoNombre}
                        onChange={e => setNuevoNombre(e.target.value)}
                        placeholder="Ej. Arroz con Pollo"
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className="block text-base font-bold text-gray-700 mb-2">Comensales Base (Porciones)</label>
                    <input 
                        type="number" 
                        value={nuevosComensales}
                        onChange={e => setNuevosComensales(parseInt(e.target.value) || 0)}
                        className={inputClass}
                    />
                    <p className="text-sm text-gray-500 mt-2">Cantidad de personas que rinde esta receta base.</p>
                </div>
            </div>

            <div className="mb-8">
                <label className="block text-base font-bold text-gray-700 mb-2">Descripción / Notas (Opcional)</label>
                <textarea 
                    value={nuevaDescripcion}
                    onChange={e => setNuevaDescripcion(e.target.value)}
                    className={inputClass}
                    rows={3}
                />
            </div>

            <div className="bg-orange-50 p-6 rounded-xl mb-8 border border-orange-100">
                <h3 className="font-bold text-xl text-brand-orange mb-4">Ingredientes</h3>
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <select 
                        value={ingIdSeleccionado}
                        onChange={e => setIngIdSeleccionado(e.target.value)}
                        className={`${inputClass} flex-grow`}
                    >
                        <option value="">Seleccionar Producto...</option>
                        {productos.map(p => (
                            <option key={p.id} value={p.id}>{p.nombre} ({p.unidad})</option>
                        ))}
                    </select>
                    <input 
                        type="number" 
                        placeholder="Cantidad"
                        value={ingCantSeleccionada}
                        onChange={e => setIngCantSeleccionada(e.target.value)}
                        className={`${inputClass} w-full md:w-32`}
                    />
                    <Button onClick={agregarIngrediente} disabled={!ingIdSeleccionado || !ingCantSeleccionada} variant="secondary" className="text-lg">
                        + Agregar
                    </Button>
                </div>

                {nuevosIngredientes.length > 0 ? (
                    <div className="bg-white rounded-lg border border-orange-100 overflow-hidden shadow-sm">
                        <table className="w-full text-base">
                            <thead className="bg-orange-100 border-b border-orange-200">
                                <tr>
                                    <th className="px-6 py-3 text-left font-bold text-orange-900">Producto</th>
                                    <th className="px-6 py-3 text-right font-bold text-orange-900">Cantidad</th>
                                    <th className="px-6 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-orange-50">
                                {nuevosIngredientes.map((ing, idx) => (
                                    <tr key={idx}>
                                        <td className="px-6 py-4 text-gray-800 font-medium">{obtenerNombreProd(ing.productoId)}</td>
                                        <td className="px-6 py-4 text-right font-mono text-gray-800">
                                            {ing.cantidad} {obtenerUnidadProd(ing.productoId)}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button onClick={() => eliminarIngrediente(idx)} className="text-red-500 hover:text-red-700 font-bold text-xl px-2">
                                                ✕
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center text-gray-400 text-lg py-4 bg-white rounded-lg border border-gray-200 border-dashed">
                        Agrega ingredientes de tu inventario
                    </div>
                )}
            </div>

            <div className="flex justify-end pt-4 border-t">
                <Button onClick={guardarReceta} className="px-10 py-4 text-lg shadow-lg" disabled={nuevosIngredientes.length === 0 || !nuevoNombre}>
                    Guardar Receta
                </Button>
            </div>
        </Card>
      </div>
    );
  }

  // Vista Detalle
  if (vista === 'detalle' && recetaSeleccionada) {
    return (
        <div className="space-y-8">
            <Button variant="outline" onClick={() => setVista('lista')} className="mb-2 text-lg">← Volver al recetario</Button>
            
            <div className="bg-brand-blue text-white p-10 rounded-3xl shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 opacity-10 transform translate-x-10 -translate-y-10">
                    <svg width="240" height="240" viewBox="0 0 24 24" fill="currentColor"><path d="M8.1 13.34l2.83-2.83L3.91 3.5c-1.56 1.56-1.56 4.09 0 5.66l4.19 4.18zm6.78-1.81c1.53.71 3.68.21 5.27-1.38 1.91-1.91 2.28-4.65.81-6.12-1.46-1.46-4.2-1.1-6.12.81-1.59 1.59-2.09 3.74-1.38 5.27L3.7 19.87l1.41 1.41L12 14.41l6.88 6.88 1.41-1.41L13.41 13l1.47-1.47z"/></svg>
                </div>
                <h1 className="text-4xl font-fredoka font-bold mb-3">{recetaSeleccionada.nombre}</h1>
                <p className="opacity-90 text-xl max-w-3xl">{recetaSeleccionada.descripcion || 'Sin descripción adicional.'}</p>
                <div className="mt-8 bg-white/20 inline-flex items-center px-6 py-3 rounded-xl backdrop-blur-sm border border-white/30">
                    <span className="text-base font-medium mr-3">Receta Base para:</span>
                    <span className="font-bold text-2xl">{recetaSeleccionada.comensalesBase}</span>
                    <span className="ml-2 text-base">personas</span>
                </div>
            </div>

            <Card title="Calculadora de Insumos" className="border-t-4 border-brand-green">
                <div className="flex flex-col md:flex-row items-center gap-6 mb-10 bg-green-50 p-8 rounded-2xl border border-green-100">
                    <div className="text-green-900 font-bold text-xl">
                        ¿Para cuántas personas cocinarás hoy?
                    </div>
                    <input 
                        type="number" 
                        value={comensalesObjetivo}
                        onChange={e => setComensalesObjetivo(Math.max(0, parseInt(e.target.value) || 0))}
                        className="text-4xl font-bold text-center text-brand-green bg-white w-40 p-3 rounded-xl border-2 border-brand-green focus:outline-none focus:ring-4 focus:ring-green-200 shadow-inner"
                    />
                    <div className="text-gray-600 text-base italic">
                        (Los ingredientes se calcularán automáticamente)
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
                    <table className="min-w-full">
                        <thead className="bg-gray-100 border-b border-gray-200">
                            <tr>
                                <th className="px-8 py-5 text-left text-sm font-bold text-gray-600 uppercase">Ingrediente</th>
                                <th className="px-8 py-5 text-right text-sm font-bold text-gray-600 uppercase">Cant. Base ({recetaSeleccionada.comensalesBase})</th>
                                <th className="px-8 py-5 text-right text-sm font-bold text-brand-blue uppercase bg-blue-50">Cant. Necesaria ({comensalesObjetivo})</th>
                                <th className="px-8 py-5 text-center text-sm font-bold text-gray-600 uppercase">Disponibilidad</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                            {recetaSeleccionada.ingredientes.map((ing, idx) => {
                                const stockActual = obtenerStockProd(ing.productoId);
                                const cantRequerida = (comensalesObjetivo / recetaSeleccionada.comensalesBase) * ing.cantidad;
                                const cantFormateada = cantRequerida.toLocaleString('es-PE', { maximumFractionDigits: 2 });
                                const haySuficiente = stockActual >= cantRequerida;

                                return (
                                    <tr key={idx} className="hover:bg-gray-50">
                                        <td className="px-8 py-5 font-bold text-gray-800 text-lg">
                                            {obtenerNombreProd(ing.productoId)}
                                        </td>
                                        <td className="px-8 py-5 text-right text-gray-600 font-mono text-lg">
                                            {ing.cantidad} {obtenerUnidadProd(ing.productoId)}
                                        </td>
                                        <td className="px-8 py-5 text-right font-bold text-brand-blue font-mono bg-blue-50/50 text-2xl">
                                            {cantFormateada} <span className="text-base font-normal text-gray-500">{obtenerUnidadProd(ing.productoId)}</span>
                                        </td>
                                        <td className="px-8 py-5 text-center">
                                            {haySuficiente ? (
                                                <Badge type="success">En Stock: {stockActual}</Badge>
                                            ) : (
                                                <Badge type="error">Falta: {(cantRequerida - stockActual).toFixed(1)}</Badge>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </Card>

            <div className="flex justify-end">
                 <Button variant="danger" className="px-6 py-3 text-lg" onClick={() => {
                     if(confirm('¿Estás seguro de eliminar esta receta?')) {
                         onDeleteRecipe(recetaSeleccionada.id);
                         setVista('lista');
                     }
                 }}>Eliminar Receta</Button>
            </div>
        </div>
    );
  }

  // Vista Lista
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
            <h2 className="text-4xl font-fredoka font-bold text-gray-800">Libro de Recetas</h2>
            <p className="text-gray-600 text-lg mt-1">Gestiona los menús y calcula insumos diarios.</p>
        </div>
        <Button onClick={() => setVista('crear')} className="shadow-lg shadow-orange-200 text-lg px-6 py-3">
          + Registrar Nueva Receta
        </Button>
      </div>

      {recetas.length === 0 ? (
          <div className="bg-white rounded-2xl p-16 text-center border-2 border-dashed border-gray-200">
              <div className="text-7xl mb-6">🍲</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-3">Aún no hay recetas registradas</h3>
              <p className="text-gray-600 text-lg mb-8">Registra los platos más comunes para calcular automáticamente los ingredientes necesarios.</p>
              <Button variant="secondary" className="text-lg px-8 py-4" onClick={() => setVista('crear')}>Crear Primera Receta</Button>
          </div>
      ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {recetas.map(receta => (
                  <div key={receta.id} className="group bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 border border-gray-100 overflow-hidden cursor-pointer flex flex-col transform hover:-translate-y-1" onClick={() => abrirDetalle(receta)}>
                      <div className="h-4 bg-brand-orange group-hover:h-5 transition-all"></div>
                      <div className="p-8 flex-grow">
                          <h3 className="text-2xl font-bold text-gray-800 mb-3 group-hover:text-brand-blue transition-colors">{receta.nombre}</h3>
                          <div className="flex items-center gap-3 text-sm text-gray-600 mb-5">
                              <span className="bg-orange-100 text-orange-900 px-3 py-1.5 rounded-lg font-bold">Base: {receta.comensalesBase} personas</span>
                              <span className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg font-medium">{receta.ingredientes.length} ingredientes</span>
                          </div>
                          <p className="text-gray-500 text-base line-clamp-3">{receta.descripcion}</p>
                      </div>
                      <div className="p-5 border-t border-gray-50 bg-gray-50 group-hover:bg-blue-50 transition-colors text-center">
                          <span className="font-bold text-brand-blue text-lg">Ver & Calcular Insumos →</span>
                      </div>
                  </div>
              ))}
          </div>
      )}
    </div>
  );
};
