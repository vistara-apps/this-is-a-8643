import { useCallback } from "react";

export function usePaymentContext() {
  const createSession = useCallback(async (amount = "$0.001") => {
    // Mock implementation for payment context
    console.log(`Creating payment session for amount: ${amount}`);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Return mock payment session data
    return {
      sessionId: `session_${Date.now()}`,
      amount,
      status: 'created',
      timestamp: new Date().toISOString()
    };
  }, []);

  return { createSession };
}
