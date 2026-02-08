import express from 'express';
import {
  createMeetup,
  getMeetups,
  getUpcomingMeetups,
  rsvpMeetup,
  updateMeetup
} from '../controllers/meetupController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/upcoming', getUpcomingMeetups);

router.route('/community/:communityId')
  .get(getMeetups)
  .post(protect, createMeetup);

router.route('/:meetupId')
  .put(protect, updateMeetup);

router.post('/:meetupId/rsvp', protect, rsvpMeetup);

export default router;