import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { getMasterData } from "../services/masterDataApi";
import { useAuth } from "./AuthContext";

const MasterDataContext = createContext(null);

const EMPTY = {
  Institution: [],
  School: [],
  Department: [],
  Designation: [],
  AcademicYear: [],
  ProgrammeType: [],
  Programme: [],
  Semester: [],
  Section: [],
};

export function MasterDataProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const loadedRef = useRef(false);
  const inflightRef = useRef(null);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setItems(EMPTY);
      loadedRef.current = false;
      return EMPTY;
    }

    if (inflightRef.current) return inflightRef.current;

    setLoading(true);
    inflightRef.current = (async () => {
      try {
        const data = await getMasterData();
        const next = {
          Institution: data.Institution || [],
          School: data.School || [],
          Department: data.Department || [],
          Designation: data.Designation || [],
          AcademicYear: data.AcademicYear || [],
          ProgrammeType: data.ProgrammeType || [],
          Programme: data.Programme || [],
          Semester: data.Semester || [],
          Section: data.Section || [],
        };
        setItems(next);
        loadedRef.current = true;
        return next;
      } catch {
        setItems(EMPTY);
        return EMPTY;
      } finally {
        setLoading(false);
        inflightRef.current = null;
      }
    })();

    return inflightRef.current;
  }, [isAuthenticated]);

  const ensureLoaded = useCallback(async () => {
    if (!isAuthenticated) return EMPTY;
    if (loadedRef.current) return items;
    return refresh();
  }, [isAuthenticated, items, refresh]);

  const value = useMemo(
    () => ({
      items,
      loading,
      refresh,
      ensureLoaded,
      optionsFor: (type) => items[type] || [],
    }),
    [items, loading, refresh, ensureLoaded]
  );

  return (
    <MasterDataContext.Provider value={value}>{children}</MasterDataContext.Provider>
  );
}

export function useMasterData() {
  const ctx = useContext(MasterDataContext);
  if (!ctx) throw new Error("useMasterData must be used inside MasterDataProvider");
  return ctx;
}
