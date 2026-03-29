import Notification from "../models/notification.model.js";

export const getNotifications = async (req, res) => {
    try {
        const userId = req.user._id;

        const notifications = await Notification.find({ to: userId })
            .populate({
                path: "from",
                select: "username profileImg"
            });

        await Notification.updateMany(
            { to: userId, read: false },
            { read: true }
        );

        res.status(200).json({ success: true, data: notifications });
    } catch (error) {
        console.error("Error in the getNotification Controller: ", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

export const deleteSingleNotification = async (req, res) => {
    try {
        const userId = req.user._id;
        const notificationId = req.params.id;

        const notification = await Notification.findById(notificationId);

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        // Ensure user owns the notification
        if (notification.to.toString() !== userId.toString()) {
            return res.status(401).json({
                success: false,
                message: "Not authorized"
            });
        }

        await Notification.findByIdAndDelete(notificationId);

        res.status(200).json({
            success: true,
            message: "Notification deleted"
        });

    } catch (error) {
        console.error("Error deleting single notification:", error);
        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

export const deleteAllNotifications = async (req, res) => {
    try {
        const userId = req.user._id;

        await Notification.deleteMany({ to: userId });

        res.status(200).json({ success: true, message: "All notifications deleted" });
    } catch (error) {
        console.error("Error in the deleteNotification Controller: ", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};