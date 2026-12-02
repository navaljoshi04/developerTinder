
import Message from "../models/message.model.js";
import { buildConversationID, canUserChat } from "../services/chat.services.js";

export const sendMessage = async (req, res) => {
  try {
    const userID = req.user?._id;
    if (!userID) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access, please login!",
      });
    }

    const validatedParams = res.locals.validated?.params;
    const validatedBody = res.locals.validated?.body;

    const targetUserId =
      validatedParams?.targetUserId ?? req.params.targetUserId;
    if (!targetUserId) {
      return res.status(400).json({
        success: false,
        message: "Target user ID is required!",
      });
    }

    if (userID.toString() === targetUserId.toString()) {
      return res.status(400).json({
        success: false,
        message: "Cannot send message to yourself!",
      });
    }

    const isChatPossible = await canUserChat(userID, targetUserId);
    if (!isChatPossible) {
      return res.status(403).json({
        success: false,
        message: "Not allowed to chat! Connection must be accepted first.",
      });
    }

    const conversationId = buildConversationID(userID, targetUserId);
    if (!conversationId) {
      return res.status(400).json({
        success: false,
        message: "Failed to build conversation ID, please try again!",
      });
    }

    const rawMessage = validatedBody?.message ?? req.body?.message;
    const messageText = typeof rawMessage === "string" ? rawMessage.trim() : "";
    if (!messageText) {
      return res.status(400).json({
        success: false,
        message: "Please provide a message to fellow developer!",
      });
    }

    const savedMessage = await Message.create({
      conversationId,
      senderId: userID,
      receiverId: targetUserId,
      message: messageText,
      isRead: false,
    });

    return res.status(201).json({
      success: true,
      message: "Successfully sent the message!",
      data: savedMessage,
    });
  } catch (error) {
    console.error("Error in sendMessage:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to send the message, internal server error!",
    });
  }
};

export const getMessages = async (req, res) => {
  try {
    const userID = req.user?._id;
    if (!userID) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access, please login!",
      });
    }

    const validatedParams = res.locals.validated?.params;
    const validatedQuery = res.locals.validated?.query;

    const targetUserId = validatedParams?.targetUserId ?? req.params.targetUserId;
    if (!targetUserId) {
      return res.status(400).json({
        success: false,
        message: "Target user ID is required!",
      });
    }

    if (userID.toString() === targetUserId.toString()) {
      return res.status(400).json({
        success: false,
        message: "Cannot fetch conversation with yourself!",
      });
    }

    const isChatPossible = await canUserChat(userID, targetUserId);
    if (!isChatPossible) {
      return res.status(403).json({
        success: false,
        message: "Not allowed to view chat! Connection must be accepted first.",
      });
    }

    const conversationId = buildConversationID(userID, targetUserId);
    if (!conversationId) {
      return res.status(400).json({
        success: false,
        message: "Failed to build conversation ID, please try again!",
      });
    }

    const page = Math.max(parseInt(validatedQuery?.page ?? req.query?.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(validatedQuery?.limit ?? req.query?.limit, 10) || 30, 1),
      100
    );
    const skip = (page - 1) * limit;
    const filter = { conversationId };

    const [messages, total] = await Promise.all([
      Message.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Message.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Successfully fetched messages!",
      data: messages,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error in getMessages:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch messages, internal server error!",
    });
  }
};