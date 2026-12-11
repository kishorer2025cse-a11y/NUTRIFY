const mongoose = require('mongoose')
let foodSchema = mongoose.Schema({
    name:{
        type:String,
        required:[true,"Name is mandatory"],
        trim:true,
        minlength:[3,"give atleast 3 characters"]
    },
    category:{
        type:String,
        required:[true,"category is mandatory"],
        enum:["Fruits","Indian Dishes","Grains"]
    },
    image:{
        type:String,
        required:[true,"image is mandatory"]
    },
    servingSize:{
        type:Number,
        required:[true,"servingSize is mandatory"],
        default:"100"
    },
    servingUnit:{
        type:String,
        required:[true,"servingUnit is mandatory"],
        default:"g"
    },
    calories:{
        type:Number,
        required:[true,"calories is mandatory"],
        min:[0,"calories cannot be negative"]
    },
    protein:{
        type:Number,
        required:[true,"protein is mandatory"]
    },
    carbs:{
        type:Number,
        required:[true,"carbs is mandatory"]
    },
    fats:{
        type:Number,
        required:[true,"fats is mandatory"]
    },
    fiber:{
        type:Number,
        required:[true,"fiber is mandatory"]
    },
    sugar:{
        type:Number,
        required:[true,"sugar is mandatory"]
    },
    saturatedFat:{
        type:Number,
        required:[true,"saturatedFat is mandatory"]
    },
    cholesterol:{
        type:Number,
        required:[true,"cholesterol is mandatory"]
    },
    sodium:{
        type:Number,
        required:[true,"sodium is mandatory"]
    },
    potassium:{
        type:Number,
        required:[true,"potassium is mandatory"]
    },
   vitaminC:{
        type:Number,
        required:[true,"vitaminC is mandatory"]
    },calcium:{
        type:Number,
        required:[true,"calcium is mandatory"]
    },iron:{
        type:Number,
        required:[true,"iron is mandatory"]
    },foodType:{
        type:String,
        required:[true,"foodType is mandatory"],
        enum:["vegetarian","non-vegetarian"]
    }

},{timestamps:true})

let foodModel = mongoose.model("foods",foodSchema);

module.exports = foodModel;
