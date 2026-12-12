const mongoose = require('mongoose');
let userSchema = mongoose.Schema({
    name:{
        type:String,
        required:[true,"Name is mandatory"],
        trim:true,
        minlength:[3,"give atleast 3 characters"]
    },
    Age:{
        type:Number,
        required:[true,"Age is mandatory"],
        min:[1,"Age must be greater than zero"]
    },
    email:{
        type:String,
        unique:true,
        required:[true,"email is mandatory"],
        trim:true,
        lowercase:true
    },
    password:{
        type:String,
        required:[true,"password is mandatory"],
        minlength:[8,"give atleast 8 characters"]
    },
    height:{
        type:Number,
        required:[true,"height field is mandatory"],
        min:[1,"height must be greater than zero"]
    },
    weight:{
        type:Number,
        required:[true,"weight is mandatory"],
        min:[1,"weight must be greater than zero"]
    },
    role:{
        type:String,
        required:[true,"role field is mandatory"],
        enum:["user","admin"],
        default:"user"
    },
    mustChangePassword:{
        type:Boolean,
        default:false
    }
},{timestamps:true})

let userModel = mongoose.model("users",userSchema);

module.exports = userModel;
