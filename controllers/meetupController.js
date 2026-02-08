import Meetup from '../models/Meetup.js';
import Community from '../models/Community.js';

export const createMeetup = async (req, res) => {
  try {
    const community = await Community.findById(req.params.communityId);

    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    if (community.host.toString() !== req.user._id.toString()) {
      const isModerator = community.moderators.some(
        mod => mod.toString() === req.user._id.toString()
      );
      if (!isModerator) {
        return res.status(403).json({ message: 'Not authorized to create meetups' });
      }
    }

    const meetup = await Meetup.create({
      ...req.body,
      community: community._id,
      host: req.user._id,
      attendees: [{ user: req.user._id, rsvpStatus: 'going' }]
    });

    community.meetups.push(meetup._id);
    await community.save();

    res.status(201).json(meetup);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMeetups = async (req, res) => {
  try {
    const { communityId } = req.params;
    const meetups = await Meetup.find({ community: communityId })
      .populate('host', 'name')
      .populate('attendees.user', 'name profileImage')
      .sort({ date: 1 });

    res.json(meetups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUpcomingMeetups = async (req, res) => {
  try {
    const meetups = await Meetup.find({
      date: { $gte: new Date() },
      isCancelled: false
    })
      .populate('community', 'name coverImage')
      .populate('host', 'name')
      .sort({ date: 1 })
      .limit(20);

    res.json(meetups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const rsvpMeetup = async (req, res) => {
  try {
    const meetup = await Meetup.findById(req.params.meetupId);

    if (!meetup) {
      return res.status(404).json({ message: 'Meetup not found' });
    }

    const existingRSVP = meetup.attendees.find(
      attendee => attendee.user.toString() === req.user._id.toString()
    );

    if (existingRSVP) {
      existingRSVP.rsvpStatus = req.body.status;
    } else {
      meetup.attendees.push({
        user: req.user._id,
        rsvpStatus: req.body.status
      });
    }

    await meetup.save();
    res.json(meetup);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateMeetup = async (req, res) => {
  try {
    const meetup = await Meetup.findById(req.params.meetupId);

    if (!meetup) {
      return res.status(404).json({ message: 'Meetup not found' });
    }

    if (meetup.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    Object.keys(req.body).forEach(key => {
      meetup[key] = req.body[key];
    });

    await meetup.save();
    res.json(meetup);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};