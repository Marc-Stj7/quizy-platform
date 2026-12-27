// Renommage fiable sous Windows, partagé par les écritures et les sauvegardes.
import fs from 'node:fs/promises';

/**
 * Renomme en réessayant un instant : sous Windows, un antivirus ou l'indexation peut tenir le
 * fichier ou le dossier ouvert juste après son écriture (EPERM, EACCES, EBUSY). Moins d'une seconde en tout.
 */
export async function renameRetrying(from, to, tries = 10) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fs.rename(from, to);
    } catch (e) {
      if (attempt >= tries || !['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) throw e;
      await new Promise((resolve) => setTimeout(resolve, 20 * attempt));
    }
  }
}
