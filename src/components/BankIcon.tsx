import React from 'react';
import { Brain, BookOpen, Compass, Layers } from 'lucide-react';
import type { BankMeta } from '../types';

export const BankIcon: React.FC<{
  name: BankMeta['iconName'];
  className?: string;
}> = ({ name, className = 'w-6 h-6' }) => {
  switch (name) {
    case 'brain':
      return <Brain className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'layers':
      return <Layers className={className} />;
  }
};
