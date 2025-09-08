import React from 'react';

const InterestTag = ({ label, isSelected = false, onClick, variant = 'default' }) => {
  const baseClasses = "inline-flex items-center px-3 py-1 rounded-full text-sm font-medium transition-colors";
  
  const variants = {
    default: "bg-gray-100 text-gray-700",
    interactive: isSelected 
      ? "bg-primary text-white cursor-pointer" 
      : "bg-gray-100 text-gray-700 hover:bg-gray-200 cursor-pointer"
  };

  const classes = `${baseClasses} ${variants[variant]}`;

  return (
    <span 
      className={classes}
      onClick={onClick}
    >
      {label}
    </span>
  );
};

export default InterestTag;