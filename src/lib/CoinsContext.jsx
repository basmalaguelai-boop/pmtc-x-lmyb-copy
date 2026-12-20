import { createContext, useContext, useState, useCallback, useRef } from "react";

export const CoinsContext = createContext(null);
export const useCoins = () => useContext(CoinsContext);

export function CoinsProvider({ children }) {
  const [coins, setCoins] = useState(() => parseInt(localStorage.getItem("brain_coins") || "100"));
  const [popups, setPopups] = useState([]);
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("coins_history") || "[]"); } catch { return []; }
  });
  const popupIdRef = useRef(0);

  const awardCoins = useCallback((amount, reason = "") => {
    setCoins(prev => {
      const next = prev + amount;
      localStorage.setItem("brain_coins", String(next));
      return next;
    });
    // Track in history (keep last 50)
    const entry = { id: Date.now() + Math.random(), amount, reason, timestamp: new Date().toISOString() };
    setHistory(prev => {
      const next = [entry, ...prev].slice(0, 50);
      localStorage.setItem("coins_history", JSON.stringify(next));
      return next;
    });
    // Show popup
    const id = ++popupIdRef.current;
    setPopups(prev => [...prev, { id, amount, reason }]);
    setTimeout(() => {
      setPopups(prev => prev.filter(p => p.id !== id));
    }, 2800);
  }, []);

  const spendCoins = useCallback((amount) => {
    setCoins(prev => {
      const next = Math.max(0, prev - amount);
      localStorage.setItem("brain_coins", String(next));
      return next;
    });
  }, []);

  return (
    <CoinsContext.Provider value={{ coins, awardCoins, spendCoins, popups, history }}>
      {children}
    </CoinsContext.Provider>
  );
}