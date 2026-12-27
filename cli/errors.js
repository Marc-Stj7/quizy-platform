// Erreurs de la CLI : un message pour la personne et un code de sortie (docs/CLI.md §8).
export class CliError extends Error {
  constructor(message, code = 1) {
    super(message);
    this.exitCode = code;
  }
}
export const UsageError = (m) => new CliError(m, 1);
