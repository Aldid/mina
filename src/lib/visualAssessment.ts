// The external reviewer describes visible features, not biomarkers or diagnoses.
export const VISUAL_MODEL = '@cf/google/gemma-4-26b-a4b-it';
export const VISUAL_CONSENT = 'mina-visual-2026-11-02';
export const VISUAL_LIMIT = 2 * 1024 * 1024;
export const VISUAL_FEATURES = ['blemishes', 'texture', 'pores', 'tone'] as const;
export const VISUAL_ZONES = ['forehead', 'nose', 'cheeks', 'chin', 'eye-area'] as const;
export const VISUAL_STATES = ['visible', 'not_obvious', 'uncertain', 'not_assessable'] as const;
export type VisualFeature = typeof VISUAL_FEATURES[number];
export type VisualZone = typeof VISUAL_ZONES[number];
export type VisualState = typeof VISUAL_STATES[number];
export interface VisualFinding { feature: VisualFeature; state: VisualState; zones: VisualZone[]; }
export interface VisualAssessment { quality: 'usable' | 'limited' | 'retake'; findings: VisualFinding[]; }
export interface VisualReport extends VisualAssessment { version: 1; photoId: string; createdAt: string; provider: 'Cloudflare Workers AI'; model: typeof VISUAL_MODEL; }
function record(value: unknown): value is Record<string, unknown> { return !!value && typeof value === 'object' && !Array.isArray(value); }
export function cleanVisualAssessment(value: unknown): VisualAssessment {
  if (!record(value) || Object.keys(value).some(key => !['quality', 'findings'].includes(key)) || !['usable', 'limited', 'retake'].includes(String(value.quality)) || !Array.isArray(value.findings) || value.findings.length !== 4) throw new Error('Неполный разбор снимка. Попробуй ещё раз.');
  const findings = value.findings.map(item => {
    if (!record(item) || Object.keys(item).some(key => !['feature', 'state', 'zones'].includes(key)) || !VISUAL_FEATURES.includes(item.feature as VisualFeature) || !VISUAL_STATES.includes(item.state as VisualState) || !Array.isArray(item.zones) || item.zones.length > 5 || new Set(item.zones).size !== item.zones.length || !item.zones.every(zone => VISUAL_ZONES.includes(zone)) ||
        (item.state === 'visible' && !item.zones.length) || (['not_obvious', 'not_assessable'].includes(String(item.state)) && item.zones.length > 0) || (value.quality === 'retake' && item.state !== 'not_assessable')) throw new Error('Ответ модели не удалось проверить. Попробуй другой снимок.');
    return { feature: item.feature as VisualFeature, state: item.state as VisualState, zones: [...item.zones] as VisualZone[] };
  });
  if (new Set(findings.map(item => item.feature)).size !== 4) throw new Error('В разборе повторяются категории.');
  return { quality: value.quality as VisualAssessment['quality'], findings: VISUAL_FEATURES.map(feature => findings.find(item => item.feature === feature)!) };
}
export function cleanVisualReport(value: unknown, photoId: string): VisualReport {
  if (!record(value) || value.version !== 1 || value.photoId !== photoId || value.provider !== 'Cloudflare Workers AI' || value.model !== VISUAL_MODEL || typeof value.createdAt !== 'string' || value.createdAt.length > 40 || !Number.isFinite(Date.parse(value.createdAt))) throw new Error('Разбор не относится к этому снимку.');
  const data = cleanVisualAssessment({ quality: value.quality, findings: value.findings });
  return { ...data, version: 1, photoId, createdAt: value.createdAt, provider: 'Cloudflare Workers AI', model: VISUAL_MODEL };
}
export const VISUAL_SCHEMA = { type: 'object', additionalProperties: false, required: ['quality', 'findings'], properties: {
  quality: { type: 'string', enum: ['usable', 'limited', 'retake'] }, findings: { type: 'array', minItems: 4, maxItems: 4, items: { type: 'object', additionalProperties: false, required: ['feature', 'state', 'zones'], properties: { feature: { type: 'string', enum: VISUAL_FEATURES }, state: { type: 'string', enum: VISUAL_STATES }, zones: { type: 'array', maxItems: 5, items: { type: 'string', enum: VISUAL_ZONES } } } } },
} };
export const VISUAL_STATE_LABELS: Record<VisualState, string> = { visible: 'Видно на кадре', not_obvious: 'Не выражено на кадре', uncertain: 'Нужно уточнить', not_assessable: 'Не удалось оценить' };
export const VISUAL_ZONE_LABELS: Record<VisualZone, string> = { forehead: 'Лоб', nose: 'Нос', cheeks: 'Щёки', chin: 'Подбородок', 'eye-area': 'Вокруг глаз' };
