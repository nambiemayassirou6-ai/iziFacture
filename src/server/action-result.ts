/**
 * Résultats uniformes des server actions.
 * Aucune exception brute ne traverse la frontière client/serveur :
 * on renvoie un message sûr et lisible en français.
 */
export type ActionResult = { ok: true } | { ok: false; error: string };

export type ActionResultOf<T> = ({ ok: true } & T) | { ok: false; error: string };
