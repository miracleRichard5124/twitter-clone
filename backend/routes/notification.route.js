import express from "express";
import { protectRoute } from "../middleware/protectRoute.js";
import { deleteAllNotifications, deleteSingleNotification, getNotifications } from "../controllers/notification.controller.js";

const router = express.Router();

router.get("/", protectRoute, getNotifications);
router.delete("/delete/:id", protectRoute, deleteSingleNotification);
router.delete("/delete/", protectRoute, deleteAllNotifications);

export default router;