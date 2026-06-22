import React, { createContext, useContext, useMemo, useState } from "react";

type Role = "WORKER" | "WORK_GIVER" | "ADMIN";

type AuthContextValue = {
  isLoggedIn: boolean;
  role: Role;
  name: string;
  login: (role: Role, name?: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoggedIn, setLoggedIn] = useState(false);
  const [role, setRole] = useState<Role>("WORKER");
  const [name, setName] = useState("Naveen");

  const value = useMemo(
    () => ({
      isLoggedIn,
      role,
      name,
      login: (nextRole: Role, nextName = nextRole === "WORKER" ? "Naveen" : "John Doe") => {
        setRole(nextRole);
        setName(nextName);
        setLoggedIn(true);
      },
      logout: () => setLoggedIn(false)
    }),
    [isLoggedIn, role, name]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
};
