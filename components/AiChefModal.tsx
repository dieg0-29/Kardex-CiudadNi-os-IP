
import React from 'react';
import { Producto } from '../types';

// Componente Dummy para evitar errores de importación
interface AiChefModalProps {
  isOpen: boolean;
  onClose: () => void;
  inventory: Producto[];
}

export const AiChefModal: React.FC<AiChefModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return null;
};
