// Qual direção artística está valendo. No navegador, ?antigo= tem prioridade; nos testes, a variável ESTILO.
import { CONFIG } from './config.js';

export const STYLES = { default: 'Original', miniature_realism: 'Miniatura realista', realista: 'Maquete realista', epoca: 'Maquete de época' };
const known = id => Object.hasOwn(STYLES, id ?? '') ? id : null;
export const STYLE = known(new URLSearchParams(globalThis.location?.search ?? '').get('antigo')) ?? known(globalThis.process?.env?.ESTILO) ?? known(CONFIG.art_style) ?? 'default';
