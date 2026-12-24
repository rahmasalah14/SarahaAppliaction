import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    content:{
        type: String,
        required: function(){
            return this.attachment.length > 0 ? false : true;
        },
        minLength: [2, "Content must be at least 3 characters long"],
        maxLength: [5000, "Content must be at most 5000 characters long"]
    },
    attachment:[String],
    senderId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
     receiverId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
 }
,{
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true
})

export const MessageModel =mongoose.models.Message || mongoose.model("Message", messageSchema);

