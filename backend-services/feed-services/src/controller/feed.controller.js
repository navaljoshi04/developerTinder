import Connection from "../../../connection-services/src/models/connection.model.js";
import User from "../../../user-services/src/model/user.model.js";

const SAFE_USER_FIELDS = "firstName lastName photoUrl headline skills about";

export const feed = async (req, res) => {
  try {
    const myID = req.user?._id;
    if (!myID) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access, please login!",
      });
    }

    const page = Math.max(parseInt(req.query?.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query?.limit, 10) || 20, 1), 50);
    const skip = (page - 1) * limit;

    const myIDStr = myID.toString();
    console.log("Logged in req.user._id:", myID?.toString());

    const hiddenUserID = new Set([myIDStr]);
    console.log("Hidden IDs:", Array.from(hiddenUserID));
    const interactions = await Connection.find({
      $or: [{ fromUserId: myID }, { toUserId: myID }],
    }).select("fromUserId toUserId");

    for (const conn of interactions) {
      const fromStr = conn.fromUserId?.toString();
      const toStr = conn.toUserId?.toString();

      if (fromStr && fromStr !== myIDStr) hiddenUserID.add(fromStr);
      if (toStr && toStr !== myIDStr) hiddenUserID.add(toStr);
    }

    const filter = { _id: { $nin: Array.from(hiddenUserID) } };
    const [usersToShow, total] = await Promise.all([
      User.find(filter)
        .select(SAFE_USER_FIELDS)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Successfully fetched the feed for devs!",
      feed: usersToShow,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error in feed controller:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch feed, internal server error!",
    });
  }
};