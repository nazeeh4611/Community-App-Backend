import express from 'express';
import {
  createCommunity,
  getCommunities,
  getCommunityById,
  joinCommunity,
  leaveCommunity,
  updateCommunity,
  deleteCommunity
} from '../controllers/communityController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getCommunities)
  .post(protect, createCommunity);

router.route('/:id')
  .get(getCommunityById)
  .put(protect, updateCommunity)
  .delete(protect, deleteCommunity);

router.post('/:id/join', protect, joinCommunity);
router.post('/:id/leave', protect, leaveCommunity);

export default router;