import React from 'react';

const Lantern = ({ className }: { className?: string }) => (
  <svg
    className={className}
    width="80"
    height="100"
    viewBox="0 0 80 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect x="10" y="10" width="60" height="80" rx="30" fill="hsl(var(--primary-red))" />
    <rect x="25" y="10" width="30" height="80" fill="hsl(var(--primary-red) / 0.8)" />
    <rect x="10" y="0" width="60" height="10" fill="black" />
    <rect x="10" y="90" width="60" height="10" fill="black" />
    <path d="M40 10 V 90" stroke="hsl(var(--primary-white) / 0.3)" strokeWidth="20" />
  </svg>
);

export default Lantern;