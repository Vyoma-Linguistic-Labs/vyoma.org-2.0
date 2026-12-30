import { Router } from 'express';
import { requireAnyPermission } from '../../middleware/requireRole.js';
import { getIksSection, saveIksSectionDraft, publishIksSection } from './iksStudio.controller.js';

// Dedicated Studio router for "What Sanskrit?" and "Where IKS", mounted under
// /api/v1/admin/iks-studio (behind requireAuth in admin.routes.js).
// Accessible to Core admins (content:read/content:write / '*') AND the
// dedicated non-technical IKS Editor role (iks:read/iks:write/iks:publish).
export const iksStudioRouter = Router();

iksStudioRouter.get('/:section', requireAnyPermission('iks:read', 'content:read'), getIksSection);
iksStudioRouter.put('/:section/draft', requireAnyPermission('iks:write', 'content:write'), saveIksSectionDraft);
iksStudioRouter.post('/:section/publish', requireAnyPermission('iks:publish', 'content:write'), publishIksSection);
