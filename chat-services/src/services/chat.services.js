import Connection from "../../../connection-services/src/models/connection.model.js";


export const buildConversationID= (userA, userB)=>{
     if(!userA || !userB){
         throw new Error("Both userA and userB are required to build conversationId");
     };
     return [userA.toString(), userB.toString()].sort().join("_");
};



export const canUserChat = async(userA, userB)=>{
     if(!userA || !userB) return false; 

     const strA = userA.toString();
     const strB = userB.toString();

     if(strA == strB) return false; 
     const acceptedConnection  = Connection.find({
        status: "accepted",
        $or: [
            {fromUserId: strA, toUserId : strB},
            {fromUserId: strB, toUserId: strA}
        ]
     }).select("_id status");
     
     return Boolean(acceptedConnection);
}