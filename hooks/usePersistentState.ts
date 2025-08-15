import { useState, useEffect, useCallback, useMemo } from 'react';
import { get, set } from 'idb-keyval';

type SetValue<T> = (value: T | ((val: T) => T)) => void;

export function usePersistentState<T>(key: string, initialValue: T): [T, SetValue<T>] {
  const [state, setState] = useState<T>(initialValue);
  const [isInitialized, setIsInitialized] = useState(false);

  const channel = useMemo(() => {
    // Check if BroadcastChannel is supported
    if (typeof BroadcastChannel === 'undefined') {
      return null;
    }
    return new BroadcastChannel(`app-state-sync-${key}`);
  }, [key]);

  // Effect for initializing state from IndexedDB
  useEffect(() => {
    get<T>(key)
      .then(value => {
        if (value !== undefined && value !== null) {
          setState(value);
        } else {
          setState(initialValue);
        }
      })
      .catch(err => {
        console.error(`Failed to retrieve state for key "${key}" from IndexedDB:`, err);
        setState(initialValue); // Fallback to initial value on error
      })
      .finally(() => {
        setIsInitialized(true);
      });
  }, [key, initialValue]);

  // Effect for handling BroadcastChannel messages
  useEffect(() => {
    if (!channel) return;

    const handleMessage = (event: MessageEvent) => {
      // The event.data contains the new state value from another tab
      setState(event.data);
    };

    channel.addEventListener('message', handleMessage);

    // Cleanup listener on component unmount
    return () => {
      channel.removeEventListener('message', handleMessage);
    };
  }, [channel]);
  
  // Effect to close channel on final unmount
  useEffect(() => () => channel?.close(), [channel]);

  const setPersistentState: SetValue<T> = useCallback(
    (newValue) => {
      // Use the functional form of setState to get the latest state
      setState(prevState => {
        const valueToStore = newValue instanceof Function ? newValue(prevState) : newValue;
        
        // Save to IndexedDB
        set(key, valueToStore)
          .catch(err => {
            console.error(`Failed to save state for key "${key}" to IndexedDB:`, err);
          });
          
        // Broadcast the change to other tabs
        if (channel) {
          channel.postMessage(valueToStore);
        }
        
        return valueToStore;
      });
    },
    [key, channel]
  );
  
  return [isInitialized ? state : initialValue, setPersistentState];
}