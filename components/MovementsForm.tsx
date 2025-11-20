
import React, { useState } from 'react';
import { Producto, MovimientoTipo, MotivoTipo } from '../types';
import { Button, Card } from './UiComponents';

interface MovementsFormProps {
  productos: Producto[];
  onTransaction: (productId: string, tipo: MovimientoTipo, cantidad: number, motivo: MotivoTipo) => void;
}

export const MovementsForm: React.FC<MovementsFormProps> = ({ productos, onTransaction }) => {
  const [productoIdSeleccionado, setProductoIdSeleccionado] = useState<string>('');
  const [tipo, setTipo] = useState<MovimientoTipo>(MovimientoTipo.ENTRADA);
  const [cantidad, setCantidad] = useState<string>('');
  const [motivo, setMotivo] = useState<string>('');
  const [error, setError] = useState('');

  const productoSeleccionado = productos.find(p => p.id === productoIdSeleccionado);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!productoIdSeleccionado || !cantidad || !motivo) {
      setError('Por favor completa todos los campos.');
      return;
    }

    const cantNum = parseFloat(cantidad);
    if (isNaN(cantNum) || cantNum <= 0) {
      setError('La cantidad debe ser mayor a 0.');
      return;
    }

    if (tipo === MovimientoTipo.SALIDA && productoSeleccionado && cantNum > productoSeleccionado.stockActual) {
      setError(`Stock insuficiente. Solo hay ${productoSeleccionado.stockActual} ${productoSeleccionado.unidad}.`);
      return;
    }

    onTransaction(productoIdSeleccionado, tipo, cantNum, motivo as MotivoTipo);
    
    // Resetear formulario parcial
    setCantidad('');
    setMotivo('');
    setError('');
    // Reseteamos el producto para forzar selección consciente
    setProductoIdSeleccionado('');
  };

  // Filtrar motivos según si es entrada o salida
  const opcionesMotivo = tipo === MovimientoTipo.ENTRADA 
    ? [MotivoTipo.COMPRA, MotivoTipo.DONACION, MotivoTipo.BIOHUERTO, MotivoTipo.OTRO]
    : [MotivoTipo.DESAYUNO, MotivoTipo.ALMUERZO, MotivoTipo.CENA, MotivoTipo.VENCIDO, MotivoTipo.OTRO];

  const inputClass = "w-full p-3 bg-white text-black text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:outline-none";

  return (
    <Card title="Registrar Movimiento" className="border-t-4 border-t-brand-blue">
      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* Selector Tipo */}
        <div className="grid grid-cols-2 gap-4 p-1 bg-gray-100 rounded-lg mb-6">
          <button
            type="button"
            onClick={() => { setTipo(MovimientoTipo.ENTRADA); setMotivo(''); }}
            className={`py-3 rounded-md font-bold text-lg transition-all ${
              tipo === MovimientoTipo.ENTRADA 
              ? 'bg-brand-green text-white shadow-md' 
              : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            + ENTRADA
          </button>
          <button
            type="button"
            onClick={() => { setTipo(MovimientoTipo.SALIDA); setMotivo(''); }}
            className={`py-3 rounded-md font-bold text-lg transition-all ${
              tipo === MovimientoTipo.SALIDA 
              ? 'bg-brand-red text-white shadow-md' 
              : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            - SALIDA
          </button>
        </div>

        {/* Selector Producto */}
        <div>
          <label className="block text-base font-bold text-gray-700 mb-2">Producto</label>
          <select
            value={productoIdSeleccionado}
            onChange={(e) => setProductoIdSeleccionado(e.target.value)}
            className={inputClass}
          >
            <option value="">Selecciona un producto...</option>
            {productos.map(p => (
              <option key={p.id} value={p.id}>
                {p.nombre} (Stock: {p.stockActual} {p.unidad})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Cantidad */}
            <div>
                <label className="block text-base font-bold text-gray-700 mb-2">
                    Cantidad {productoSeleccionado ? `(${productoSeleccionado.unidad})` : ''}
                </label>
                <input
                    type="number"
                    step="0.01"
                    value={cantidad}
                    onChange={(e) => setCantidad(e.target.value)}
                    placeholder="0.00"
                    className={inputClass}
                />
            </div>

            {/* Motivo */}
            <div>
                <label className="block text-base font-bold text-gray-700 mb-2">Motivo</label>
                <select
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    className={inputClass}
                >
                    <option value="">Selecciona motivo...</option>
                    {opcionesMotivo.map(r => (
                    <option key={r} value={r}>{r}</option>
                    ))}
                </select>
            </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-base rounded-lg flex items-center gap-3">
            <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            {error}
          </div>
        )}

        <Button type="submit" className="w-full py-4 text-xl font-bold shadow-lg mt-2" variant={tipo === MovimientoTipo.ENTRADA ? 'secondary' : 'danger'}>
          {tipo === MovimientoTipo.ENTRADA ? 'Registrar Ingreso' : 'Registrar Salida'}
        </Button>
      </form>
    </Card>
  );
};
