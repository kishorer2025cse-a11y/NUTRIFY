const mongoose = require('mongoose');
let trackSchema = mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        required:[true,"userId is mandatory"]
    },
    foodId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"foods",
        required:[true,"foodId is mandatory"]
    },
    date:{
        type:String,
        required:[true,"date is mandatory"]
    },
    quantity:{
        type:Number,
        required:[true,"Quantity is mandatory"],
        min:[0.0001,"Quantity must be greater than zero"]

    }
},{timestamps:true})

let trackModel = mongoose.model("tracks",trackSchema)

module.exports = trackModel;