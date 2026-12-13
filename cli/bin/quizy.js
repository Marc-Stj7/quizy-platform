#!/usr/bin/env node
// Point d'entrée de Quizy : commandes quizy, qz et quiz-cli (ADR-23).
import { main } from '../main.js';

process.on('SIGINT', () => process.exit(130));

main(process.argv.slice(2)).then(
  (code) => {
    process.exitCode = code;
  },
  (e) => {
    console.error(`Erreur inattendue : ${e?.message ?? e}`);
    process.exitCode = 4;
  },
);
