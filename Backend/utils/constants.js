// constants.js
module.exports = {
  ROLES: {
    USER: "user",
    ADMIN: "admin",
    MANAGER: "manager",
  },
  NOTIFICATION_TYPES: {
    LIKE: "like",
    COMMENT: "comment",
    FOLLOW: "follow",
    NEW_POST: "newPost",
    NEW_MESSAGE: "newMessage",
    COURSE_ENROLLMENT: "courseEnrollment",
    COURSE_COMPLETION: "courseCompletion",
    PURCHASE: "purchase",
    UPDATE: "update",
  },
  CONTENT_TYPES: {
    VIDEO: "video",
    FILE: "file",
    TEXT: "text",
    QUIZ: "quiz",
    LIVE_SESSION: "liveSession",
  },
  MESSAGE_TYPES: {
    TEXT: "text",
    IMAGE: "image",
    VIDEO: "video",
    FILE: "file",
  },
  PAYMENT_STATUSES: {
    PENDING: "pending",
    SUCCESS: "success",
    FAILED: "failed",
  },
  PRODUCT_TYPES: {
    COURSE: "course",
    BOT: "bot",
  },
  ORDER_STATUSES: {
    PENDING: "pending",
    COMPLETED: "completed",
    FAILED: "failed",
  },
  NOTIFICATION_STATUSES: {
    READ: "read",
    UNREAD: "unread",
  },
};
