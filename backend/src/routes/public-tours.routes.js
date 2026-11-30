// backend/src/routes/public-tours.routes.js
import { Router } from 'express';
import { getPublicTourBySlug } from '../services/tour-detail.service.js';

const router = Router();

router.get('/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const data = await getPublicTourBySlug(slug);

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Tour not found or unavailable.',
      });
    }

    return res.json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
});

export default router;