import { Router } from 'express';

import { asyncHandler } from '../../utils/asyncHandler';
import { searchAll, getSuggestions } from '../../services/searchService';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const keyword = (req.query.q as string) || '';
    const type = req.query.type as string | undefined;
    const results = await searchAll(keyword, type);
    res.json(results);
  })
);

router.get(
  '/suggestions',
  asyncHandler(async (req, res) => {
    const keyword = (req.query.q as string) || '';
    const suggestions = await getSuggestions(keyword);
    res.json(suggestions);
  })
);

export default router;
