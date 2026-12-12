import mongoose from "mongoose";
import User from "../../../user-services/src/model/user.model.js";
import Connection from "../models/connection.model.js";


const SAFE_USER_FIELDS = "firstName lastName photoUrl headline skills";

export const connect = async (req, res) => {
  try {
    const fromUserId = req.user?._id;
    if (!fromUserId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access!",
      });
    }

    const validStatus = ["interested", "ignored"];
    const { status, toUserId } = req.params;
    if (!validStatus.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Allowed values are 'interested' or 'ignored'.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(toUserId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid target user ID format!",
      });
    }

    if (fromUserId.toString() === toUserId.toString()) {
      return res.status(400).json({
        success: false,
        message: "Cannot send a connection request to yourself!",
      });
    }

    const targetUser = await User.findById(toUserId).select("_id");
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "No such user exists!",
      });
    }

    const existingConnection = await Connection.findOne({
      $or: [
        { fromUserId, toUserId },
        { fromUserId: toUserId, toUserId: fromUserId },
      ],
    });

    if (existingConnection) {
      return res.status(409).json({
        success: false,
        message: "Connection request already exists between these users!",
      });
    }
    const connection = new Connection({
      fromUserId,
      toUserId,
      status,
    });
    await connection.save();
    return res.status(201).json({
      success: true,
      message: "Connection request sent successfully!",
      data: connection,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate connection request!",s
      });
    }
    console.log('error',error);

    return res.status(500).json({
      success: false,
      message: `Internal server error while sending connection request!: ${error.message}`,
    });
  }
};

export const review = async (req, res) => {
  try {
    const userID = req.user?._id;
    if (!userID) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user!",
      });
    }

    const { requestID, status } = req.params;
    console.log("request aii",requestID, status);
    const allowedStatus = ["accepted", "rejected"];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Allowed values are 'accepted' or 'rejected'.",
      });
    }
    console.log("yha tk aaya ",1);

    if (!mongoose.Types.ObjectId.isValid(requestID)) {
      return res.status(400).json({
        success: false,
        message: "A valid ID is required!",
      });
    }
    // const availableConnection = await Connection.findOne({
    //   toUserId: userID,
    //   fromUserId: requestID,
    //   status: "interested",
    // });

     const availableConnection = await Connection.findOne({
  _id: requestID,
  toUserId: userID,
  status: "interested",
});

    if (!availableConnection) {
      return res.status(404).json({
        success: false,
        message: "No pending interested connection request found!",
      });
    }
    availableConnection.status = status;
    await availableConnection.save();
    return res.status(200).json({
      success: true,
      message: "Successfully updated the connection request!",
      data: availableConnection,
    });

  } catch (error) {
    console.log("error yeh h review", error)
    return res.status(500).json({
      success: false,
      message: `Internal server error, failed to review the connection requests! ${error}`
    });
  }
};


export const getMatches = async (req, res) => {
  try {
    const userID = req.user?._id;
    if (!userID) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access, please try again!",
      });
    }

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 50);
    const skip = (page - 1) * limit;

    const filter = {
      status: "accepted",
      $or: [{ fromUserId: userID }, { toUserId: userID }],
    };

    const [realConnections, total] = await Promise.all([
      Connection.find(filter)
        .populate("fromUserId", SAFE_USER_FIELDS)
        .populate("toUserId", SAFE_USER_FIELDS)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit),
      Connection.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Successfully fetched your matches!",
      matches: realConnections,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error, please try again!",
    });
  }
};


export const getRecievedRequests = async(req, res)=>{
  try {
    const userID = req.user?._id; 
    if(!userID){
       return res.status(401).json({
           success : false,
           message : "unauthorized access, please try again !"
       });
    }

    const page = Math.max(parseInt(req.query.page,10) || 1,1);
    const limits = Math.min(Math.max(parseInt(req.query.limit, 10) || 20,1),50);

    const skips = (page - 1) * limits; 
    const filter = {
       status: "interested",
       toUserId : userID
    };

    const [connectionRequests, total] = await Promise.all([
      Connection.find(filter).
      populate("fromUserId", SAFE_USER_FIELDS).
      sort({updatedAt : -1}).
      skip(skips).
      limit(limits),
      Connection.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      message: "Successfully fetched the connection requests ! ",
      connect : connectionRequests,
      pagination:{
          page,
          limits,
          skips,
          totalPages : Math.ceil(total / limits)
      }
    }); 
  } catch (error) {
    return res.status(500).json({
       success: false,
       message : "internal server error, please try again !"
    });
  }
}
