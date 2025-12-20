const Collaboration = require('../models/Collaboration');
const Campaign = require('../models/Campaign');
const Creator = require('../models/Creator');
const Brand = require('../models/Brand');

// @desc    Apply to campaign (create collaboration)
// @route   POST /api/collaborations/apply/:campaignId
// @access  Private (Creator only)
exports.applyToCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.campaignId);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    // Get creator profile
    const creator = await Creator.findOne({ user: req.user.id });

    if (!creator) {
      return res.status(404).json({
        success: false,
        message: 'Creator profile not found'
      });
    }

    // Check if already applied
    const existingCollaboration = await Collaboration.findOne({
      campaign: campaign._id,
      creator: creator._id
    });

    if (existingCollaboration) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied to this campaign'
      });
    }

    // Create collaboration
    const collaboration = await Collaboration.create({
      campaign: campaign._id,
      brand: campaign.brand,
      creator: creator._id,
      proposedBudget: req.body.proposedBudget,
      proposal: req.body.proposal,
      status: 'pending'
    });

    // Update campaign applications count
    campaign.applicationsReceived += 1;
    await campaign.save();

    res.status(201).json({
      success: true,
      data: collaboration
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all collaborations for a campaign
// @route   GET /api/collaborations/campaign/:campaignId
// @access  Private (Brand only)
exports.getCampaignCollaborations = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.campaignId);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    // Get brand profile
    const brand = await Brand.findOne({ user: req.user.id });

    // Make sure user owns the campaign
    if (campaign.brand.toString() !== brand._id.toString()) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to view these collaborations'
      });
    }

    const collaborations = await Collaboration.find({ campaign: campaign._id })
      .populate('creator', 'displayName category platforms rating')
      .populate('campaign', 'title');

    res.status(200).json({
      success: true,
      count: collaborations.length,
      data: collaborations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get my collaborations (as creator)
// @route   GET /api/collaborations/my
// @access  Private (Creator only)
exports.getMyCollaborations = async (req, res) => {
  try {
    const creator = await Creator.findOne({ user: req.user.id });

    if (!creator) {
      return res.status(404).json({
        success: false,
        message: 'Creator profile not found'
      });
    }

    const collaborations = await Collaboration.find({ creator: creator._id })
      .populate('campaign', 'title description budget timeline')
      .populate('brand', 'brandName logo');

    res.status(200).json({
      success: true,
      count: collaborations.length,
      data: collaborations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get my brand collaborations
// @route   GET /api/collaborations/brand/my
// @access  Private (Brand only)
exports.getMyBrandCollaborations = async (req, res) => {
  try {
    const brand = await Brand.findOne({ user: req.user.id });

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: 'Brand profile not found'
      });
    }

    const collaborations = await Collaboration.find({ brand: brand._id })
      .populate('campaign', 'title')
      .populate('creator', 'displayName category platforms rating');

    res.status(200).json({
      success: true,
      count: collaborations.length,
      data: collaborations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update collaboration status
// @route   PUT /api/collaborations/:id/status
// @access  Private (Brand only)
exports.updateCollaborationStatus = async (req, res) => {
  try {
    let collaboration = await Collaboration.findById(req.params.id);

    if (!collaboration) {
      return res.status(404).json({
        success: false,
        message: 'Collaboration not found'
      });
    }

    // Get brand profile
    const brand = await Brand.findOne({ user: req.user.id });

    // Make sure user owns the brand
    if (collaboration.brand.toString() !== brand._id.toString()) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update this collaboration'
      });
    }

    collaboration.status = req.body.status;
    
    if (req.body.status === 'accepted') {
      collaboration.timeline.acceptedDate = Date.now();
      collaboration.finalBudget = req.body.finalBudget || collaboration.proposedBudget;
      
      // Update campaign accepted creators
      await Campaign.findByIdAndUpdate(collaboration.campaign, {
        $push: { acceptedCreators: collaboration.creator }
      });
    } else if (req.body.status === 'rejected') {
      // Update campaign rejected creators
      await Campaign.findByIdAndUpdate(collaboration.campaign, {
        $push: { rejectedCreators: collaboration.creator }
      });
    }

    await collaboration.save();

    res.status(200).json({
      success: true,
      data: collaboration
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single collaboration
// @route   GET /api/collaborations/:id
// @access  Private
exports.getCollaboration = async (req, res) => {
  try {
    const collaboration = await Collaboration.findById(req.params.id)
      .populate('campaign')
      .populate('brand', 'brandName logo contactInfo')
      .populate('creator', 'displayName platforms portfolio');

    if (!collaboration) {
      return res.status(404).json({
        success: false,
        message: 'Collaboration not found'
      });
    }

    res.status(200).json({
      success: true,
      data: collaboration
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add message to collaboration
// @route   POST /api/collaborations/:id/messages
// @access  Private
exports.addMessage = async (req, res) => {
  try {
    const collaboration = await Collaboration.findById(req.params.id);

    if (!collaboration) {
      return res.status(404).json({
        success: false,
        message: 'Collaboration not found'
      });
    }

    // Determine sender model
    const creator = await Creator.findOne({ user: req.user.id });
    const brand = await Brand.findOne({ user: req.user.id });

    let senderModel, senderId;
    
    if (creator && collaboration.creator.toString() === creator._id.toString()) {
      senderModel = 'Creator';
      senderId = creator._id;
    } else if (brand && collaboration.brand.toString() === brand._id.toString()) {
      senderModel = 'Brand';
      senderId = brand._id;
    } else {
      return res.status(401).json({
        success: false,
        message: 'Not authorized'
      });
    }

    collaboration.messages.push({
      sender: senderId,
      senderModel: senderModel,
      message: req.body.message,
      attachments: req.body.attachments || []
    });

    await collaboration.save();

    res.status(200).json({
      success: true,
      data: collaboration
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Submit deliverable
// @route   POST /api/collaborations/:id/deliverables
// @access  Private (Creator only)
exports.submitDeliverable = async (req, res) => {
  try {
    const collaboration = await Collaboration.findById(req.params.id);

    if (!collaboration) {
      return res.status(404).json({
        success: false,
        message: 'Collaboration not found'
      });
    }

    const creator = await Creator.findOne({ user: req.user.id });

    if (collaboration.creator.toString() !== creator._id.toString()) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized'
      });
    }

    collaboration.deliverables.push({
      ...req.body,
      submittedDate: Date.now(),
      status: 'submitted'
    });

    await collaboration.save();

    res.status(200).json({
      success: true,
      data: collaboration
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

