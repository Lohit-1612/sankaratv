import React from 'react';

export const GoldRule: React.FC<{ className?: string }> = ({
  className = ''
}) => <div className={`ss-rule ${className}`} aria-hidden="true" />;
