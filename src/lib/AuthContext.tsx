import { createContext } from "react";

export type Roles = "admin" | "asesor" | null;

export const UserContext = createContext<Roles>(null);
