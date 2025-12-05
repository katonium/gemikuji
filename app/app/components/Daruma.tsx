import React from 'react';

const Daruma = ({ className }: { className?: string }) => (
  <svg
    className={className}
    width="100"
    height="100"
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="50" cy="50" r="45" fill="hsl(var(--primary-red))" />
    <circle cx="50" cy="50" r="30" fill="white" />
    <circle cx="50" cy="50" r="28" fill="hsl(var(--primary-white))" />
    <circle cx="38" cy="50" r="5" fill="black" />
    <path
      d="M40 70 C 50 80, 60 80, 70 70"
      stroke="black"
      strokeWidth="2"
      fill="none"
    />
  </svg>
);

export default Daruma;