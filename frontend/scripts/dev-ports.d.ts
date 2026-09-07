export interface DevPorts {
  frontendPort: number;
  backendPort: number;
}

/** Devolve as portas de frontend e backend do worktree atual, com fallback para 4200/8080. */
export function readDevPorts(): DevPorts;
