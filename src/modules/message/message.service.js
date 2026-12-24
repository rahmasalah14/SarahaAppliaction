import * as messageRepo from "../../common/repository/message.repository.js";
import * as userRepo from "../../common/repository/user.repository.js";
import { NotFoundException } from "../../common/exceptions/error.exception.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ==================== CREATE ====================

export const createMessage = async ({ content, receiverId } = {}, files = [], user) => {
  const receiverExists = await userRepo.exists({ filter: { _id: receiverId } });
  if (!receiverExists) {
    throw NotFoundException({ message: "Receiver not found" });
  }

  const message = await messageRepo.createOne({
    data: {
      receiverId,
      content,
      attachment: files.map((file) => file.finalPath),
      ...(user ? { senderId: user._id } : {}),
    },
  });
  return message;
};

// ==================== GET ALL ====================

export const getAllMessages = async (
  { type = "0", search, page = 1, limit = 10 } = {},
  user,
) => {
  let filter;

  if (type === "0") {
    filter = { receiverId: user._id };
  } else if (type === "1") {
    filter = { senderId: user._id };
  } else {
    filter = { $or: [{ senderId: user._id }, { receiverId: user._id }] };
  }

  if (search) {
    filter.content = { $regex: escapeRegex(search), $options: "i" };
  }

  page = Math.max(1, Number(page) || 1);
  limit = Math.min(50, Math.max(1, Number(limit) || 10));
  const skip = (page - 1) * limit;

  const [messages, total] = await Promise.all([
    messageRepo.find({
      filter,
      options: { sort: { createdAt: -1 }, skip, limit, lean: true },
    }),
    messageRepo.countDocuments({ filter }),
  ]);

  return {
    messages,
    meta: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

// ==================== GET ONE ====================

export const getMessage = async ({ messageId } = {}, user) => {
  const message = await messageRepo.findOne({
    filter: {
      _id: messageId,
      $or: [{ receiverId: user._id }, { senderId: user._id }],
    },
  });

  if (!message) {
    throw NotFoundException({ message: "Message not found" });
  }
  return message;
};

// ==================== DELETE ====================

export const deleteMessage = async ({ messageId } = {}, user) => {
  const result = await messageRepo.deleteOne({
    filter: { _id: messageId, receiverId: user._id },
  });

  if (!result.deletedCount) {
    throw NotFoundException({ message: "Message not found" });
  }
  return result;
};