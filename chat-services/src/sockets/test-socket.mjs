import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:3003";

// Yahan apne real tokens aur 24-char user IDs daalo
const USER_A = {
  id: "6b0e8108f025b4dac9d3f3f3",
  token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySUQiOiI2YjBlODEwOGYwMjViNGRhYzlkM2YzZjMiLCJpYXQiOjE3OTYxOTQ0NjksImV4cCI6MTc5NjI4MDg2OX0.YA7QA-3gm_zfXIJ2mJDwEm23lPF6GjZSHvusMkio51o",
};

const USER_B = {
  id: "6b0e80d5f025b4dac9d3f3f0",
  token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySUQiOiI2YjBlODBkNWYwMjViNGRhYzlkM2YzZjAiLCJpYXQiOjE3OTYxOTQ1MTksImV4cCI6MTc5NjI4MDkxOX0.37DqNbe_4WaE9PVrIuGLqAjIrLK8K8ymNbsuzFwGXXw",
};

const socketA = io(SOCKET_URL, {
  auth: { token: USER_A.token },
  transports: ["websocket"],
});

const socketB = io(SOCKET_URL, {
  auth: { token: USER_B.token },
  transports: ["websocket"],
});

// User B live incoming messages sun raha hai
socketB.on("new_message", (msg) => {
  console.log("[User B received new_message]:", msg);
});

// User A connect hote hi room join karega aur message bhejega
socketA.on("connect", () => {
  console.log("User A connected:", socketA.id);

  socketA.emit("join_conversation", { targetUserId: USER_B.id }, (joinRes) => {
    console.log("User A join_conversation ack:", joinRes);

    socketA.emit(
      "send_message",
      {
        targetUserId: USER_B.id,
        message: "Live socket test message from User A!",
        clientTempId: "temp_101",
      },
      (sendRes) => {
        console.log("User A send_message ack:", sendRes);
      }
    );
  });
});

socketB.on("connect", () => {
  console.log("User B connected:", socketB.id);

  socketB.emit("join_conversation", { targetUserId: USER_A.id }, (joinRes) => {
    console.log("User B join_conversation ack:", joinRes);
  });
});

socketA.on("connect_error", (err) => {
  console.error("User A connect_error:", err.message);
});

socketB.on("connect_error", (err) => {
  console.error("User B connect_error:", err.message);
});