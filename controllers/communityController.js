import Community from '../models/Community.js';
import User from '../models/User.js';

export const createCommunity = async (req, res) => {
  try {
    const { name, description, category, tags, location, emirate, rules } = req.body;

    const community = await Community.create({
      name,
      description,
      category,
      tags,
      location,
      emirate,
      rules,
      host: req.user._id,
      members: [{ user: req.user._id }]
    });

    await User.findByIdAndUpdate(req.user._id, {
      $push: { hostedCommunities: community._id, joinedCommunities: community._id }
    });

    res.status(201).json(community);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCommunities = async (req, res) => {
  try {
    const { category, emirate, search } = req.query;
    let filter = { isActive: true };

    if (category) filter.category = category;
    if (emirate) filter.emirate = emirate;
    if (search) filter.name = { $regex: search, $options: 'i' };

    const communities = await Community.find(filter)
      .populate('host', 'name email')
      .populate('members.user', 'name')
      .sort({ createdAt: -1 });

    res.json(communities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCommunityById = async (req, res) => {
  try {
    const community = await Community.findById(req.params.id)
      .populate('host', 'name email phone')
      .populate('members.user', 'name profileImage')
      .populate('moderators', 'name email');

    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    res.json(community);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const joinCommunity = async (req, res) => {
  try {
    const community = await Community.findById(req.params.id);

    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    const isAlreadyMember = community.members.some(
      member => member.user.toString() === req.user._id.toString()
    );

    if (isAlreadyMember) {
      return res.status(400).json({ message: 'Already a member' });
    }

    community.members.push({ user: req.user._id });
    await community.save();

    await User.findByIdAndUpdate(req.user._id, {
      $push: { joinedCommunities: community._id }
    });

    res.json({ message: 'Successfully joined community' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const leaveCommunity = async (req, res) => {
  try {
    const community = await Community.findById(req.params.id);

    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    if (community.host.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Host cannot leave community' });
    }

    community.members = community.members.filter(
      member => member.user.toString() !== req.user._id.toString()
    );

    await community.save();

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { joinedCommunities: community._id }
    });

    res.json({ message: 'Successfully left community' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCommunity = async (req, res) => {
  try {
    const community = await Community.findById(req.params.id);

    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    if (community.host.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    Object.keys(req.body).forEach(key => {
      community[key] = req.body[key];
    });

    await community.save();
    res.json(community);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteCommunity = async (req, res) => {
  try {
    const community = await Community.findById(req.params.id);

    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    if (community.host.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    community.isActive = false;
    await community.save();

    res.json({ message: 'Community deactivated' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};