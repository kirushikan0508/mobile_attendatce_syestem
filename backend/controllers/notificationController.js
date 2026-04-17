const Notification = require('../models/Notification');
const Lecturer = require('../models/Lecturer');
const logger = require('../utils/logger');

// ─────────────────────────────────────────────────────────
// GET /api/notifications/lecturer/:id
// Get all recent notifications specifically for this lecturer
// ─────────────────────────────────────────────────────────
exports.getLecturerNotifications = async (req, res) => {
  try {
    const { id } = req.params;

    // Safety: The lecturer id usually strings like L12345
    const lecturer = await Lecturer.findOne({ lecturer_id: id });
    if (!lecturer) return res.status(404).json({ success: false, error: 'Lecturer not found' });

    // Fetch alerts sorted dynamically
    const notifications = await Notification.find({ lecturer_id: lecturer._id })
      .populate('session_id', 'course_id session_id')
      .sort({ createdAt: -1 })
      .limit(30);

    // Count unread
    const unreadCount = await Notification.countDocuments({ 
        lecturer_id: lecturer._id, 
        is_read: false 
    });

    res.status(200).json({
      success: true,
      unread_count: unreadCount,
      notifications
    });
  } catch (error) {
    logger.error(`Get notifications error: ${error.message}`);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

// ─────────────────────────────────────────────────────────
// PATCH /api/notifications/:id/read
// Mark a notification as read
// ─────────────────────────────────────────────────────────
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByIdAndUpdate(
        id, 
        { is_read: true },
        { new: true }
    );
    res.status(200).json({ success: true, notification });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error marking read' });
  }
};

// ─────────────────────────────────────────────────────────
// PATCH /api/notifications/lecturer/:id/read-all
// Mark all notifications as read for a lecturer
// ─────────────────────────────────────────────────────────
exports.markAllAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const lecturer = await Lecturer.findOne({ lecturer_id: id });
        if (!lecturer) return res.status(404).json({ success: false, error: 'Lecturer not found' });
        
        await Notification.updateMany(
            { lecturer_id: lecturer._id, is_read: false },
            { $set: { is_read: true } }
        );
        res.status(200).json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server error clearing notifications' });
    }
};
