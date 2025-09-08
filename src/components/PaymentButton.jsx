import React from 'react';
import { DollarSign, Send } from 'lucide-react';

const PaymentButton = ({ variant = 'tip', onClick, amount, disabled = false }) => {
  const variants = {
    tip: {
      icon: DollarSign,
      text: 'Tip',
      className: 'bg-gradient-to-r from-accent to-orange-500 text-white hover:from-accent/90 hover:to-orange-500/90'
    },
    send: {
      icon: Send,
      text: amount ? `Send $${amount}` : 'Send Money',
      className: 'bg-primary text-white hover:bg-blue-600'
    }
  };

  const config = variants[variant];
  const Icon = config.icon;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center space-x-2 px-3 py-2 rounded-lg font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${config.className}`}
    >
      <Icon size={16} />
      <span>{config.text}</span>
    </button>
  );
};

export default PaymentButton;