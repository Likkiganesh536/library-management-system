
const User = require("../models/User");

// 1. Get all members
exports.getAllMembers = async (req, res) => {
  try {
    const members = await User.find({ role: "member" })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalMembers: members.length,
      members
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 2. Get member by ID
exports.getMemberById = async (req, res) => {
  try {
    const member = await User.findOne({
      _id: req.params.id,
      role: "member"
    }).select("-password");

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found"
      });
    }

    res.status(200).json({
      success: true,
      member
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 3. Update member
exports.updateMember = async (req, res) => {
  try {
    const { name, email, phone, memberId, isActive } = req.body;

    const member = await User.findOne({
      _id: req.params.id,
      role: "member"
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found"
      });
    }

    if (name !== undefined) member.name = name;
    if (email !== undefined) member.email = email;
    if (phone !== undefined) member.phone = phone;
    if (memberId !== undefined) member.memberId = memberId;
    if (isActive !== undefined) member.isActive = isActive;

    await member.save();

    res.status(200).json({
      success: true,
      message: "Member updated successfully",
      member: {
        _id: member._id,
        name: member.name,
        email: member.email,
        phone: member.phone,
        memberId: member.memberId,
        isActive: member.isActive,
        role: member.role
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// 4. Delete member
exports.deleteMember = async (req, res) => {
  try {
    const member = await User.findOneAndDelete({
      _id: req.params.id,
      role: "member"
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Member deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
