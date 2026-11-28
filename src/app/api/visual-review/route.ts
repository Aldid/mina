import { createVisualReviewHandlers } from '../../../lib/visualReviewRoute';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const handlers = createVisualReviewHandlers(() => process.env.MINA_VISUAL_ENABLED === 'true' && process.env.MINA_VISUAL_FREE_ACCOUNT === 'true' && process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN ? { account: process.env.CLOUDFLARE_ACCOUNT_ID, token: process.env.CLOUDFLARE_API_TOKEN } : null);
export const GET = handlers.GET;
export const POST = handlers.POST;
