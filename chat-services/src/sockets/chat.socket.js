import jwt from "jsonwebtoken";
import { parse as parseCookies } from "cookie";
import Message from "../models/message.model.js";
import { buildConversationID, canUserChat } from "../services/chat.services.js";

export const initChatSocket = (io) => {
  // 1. Handshake Auth Middleware: Socket connect hone se pehle user verify karo
  io.use((socket, next) => {
    try {
      // Token client `socket.auth.token` se ya HTTP cookie (`token`) se bhej sakta hai
      const authToken = socket.handshake.auth?.token;
      const rawCookieHeader = socket.handshake.headers?.cookie || "";
      const parsedCookies = parseCookies(rawCookieHeader);
      const token = authToken || parsedCookies.token;

      if (!token) {
        return next(new Error("Unauthorized: token missing"));
      }

      const secret = process.env.JWT_SECRET;
      const decoded = jwt.verify(token, secret);
      const userId =
        decoded.userID ||
        decoded._id ||
        decoded.id ||
        decoded.userId ||
        decoded.sub ||
        decoded.user?._id ||
        decoded.user?.id;

      if (!userId) {
        return next(new Error("Unauthorized: invalid token payload"));
      }

      socket.user = { _id: userId.toString() };
      return next();
    } catch (error) {
      return next(new Error("Unauthorized: token verification failed"));
    }
  });

  // 2. Jab koi authenticated client successfully connect ho jaye
  io.on("connection", (socket) => {
    const currentUserId = socket.user._id;
    console.log(`Socket connected: ${socket.id} (User: ${currentUserId})`);

    // Client kisi specific developer ke saath chat room join karne ke liye emit karega
    socket.on("join_conversation", async ({ targetUserId } = {}, ack) => {
      try {
        if (!targetUserId || currentUserId === targetUserId.toString()) {
          return ack?.({ success: false, message: "Invalid targetUserId" });
        }

        // Sirf accepted connection wale users hi room join kar sakein
        const allowed = await canUserChat(currentUserId, targetUserId);
        if (!allowed) {
          return ack?.({
            success: false,
            message: "Chat allowed only between accepted connections",
          });
        }

        const conversationId = buildConversationID(currentUserId, targetUserId);
        await socket.join(conversationId);

        return ack?.({
          success: true,
          conversationId,
          message: "Joined conversation room",
        });
      } catch (error) {
        console.error("join_conversation error:", error);
        return ack?.({
          success: false,
          message: "Failed to join conversation",
        });
      }
    });

    // Live message bhejne ka event
    socket.on(
      "send_message",
      async ({ targetUserId, message, clientTempId } = {}, ack) => {
        try {
          const cleanText = typeof message === "string" ? message.trim() : "";

          if (!targetUserId || currentUserId === targetUserId.toString()) {
            return ack?.({ success: false, message: "Invalid targetUserId" });
          }

          if (!cleanText || cleanText.length > 2000) {
            return ack?.({
              success: false,
              message: "Message must be between 1 and 2000 characters",
            });
          }

          // Har message par permission dobara check karo (connection revoke ho sakta hai)
          const allowed = await canUserChat(currentUserId, targetUserId);
          if (!allowed) {
            return ack?.({
              success: false,
              message: "Not allowed to chat with this user",
            });
          }

          const conversationId = buildConversationID(
            currentUserId,
            targetUserId,
          );

          // 1. Pehle DB mein persist karo taaki message loss na ho
          const savedMessage = await Message.create({
            conversationId,
            senderId: currentUserId,
            receiverId: targetUserId,
            message: cleanText,
            isRead: false,
          });

          const payload = {
            ...savedMessage.toObject(),
            ...(clientTempId ? { clientTempId } : {}),
          };

          // 2. Room ke andar sabhi connected sockets (sender + receiver) ko live bhejo
          io.to(conversationId).emit("new_message", payload);

          return ack?.({
            success: true,
            data: payload,
          });
        } catch (error) {
          console.error("send_message error:", error);
          return ack?.({ success: false, message: "Failed to send message" });
        }
      },
    );

    socket.on("disconnect", (reason) => {
      console.log(`Socket disconnected: ${socket.id} (${reason})`);
    });
  });
};
