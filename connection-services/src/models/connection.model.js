import mongoose, { Schema } from "mongoose";

const connectionSchema = new Schema(
  {
    fromUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    toUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: ["interested", "ignored", "accepted", "rejected"],
        message: "{VALUE} is not a valid connection status",
      },
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

connectionSchema.index({ fromUserId: 1, toUserId: 1 }, { unique: true });

connectionSchema.index({ toUserId: 1, status: 1, createdAt: -1 });
connectionSchema.index({ fromUserId: 1, status: 1, createdAt: -1 });

connectionSchema.pre("save", async function () {
  if (this.fromUserId.toString() === this.toUserId.toString()) {
    throw new Error("Cannot send connection request to yourself");
  }
});

const Connection = mongoose.model("Connection", connectionSchema);
export default Connection;