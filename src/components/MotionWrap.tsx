import React from 'react';
import { motion } from 'framer-motion';

export const PageShell: React.FC<{
  children: React.ReactNode;
  animationsEnabled: boolean;
  className?: string;
}> = ({ children, animationsEnabled, className = '' }) => {
  if (!animationsEnabled) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
