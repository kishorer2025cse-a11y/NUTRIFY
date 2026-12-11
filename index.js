const express =  require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('./models/userSchema')
const foodModel = require('./models/foodSchema')
const trackModel = require('./models/trackSchema')
require('dotenv').config();
const helmet = require('helmet');
const limiter = require('express-rate-limit')
const cors =  require('cors')

const app = express();
app.use(express.json());

app.use(helmet())
app.use(cors())


const rateLimit = limiter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"pls try after five minutes"
})

app.use("/login",rateLimit)
app.use("/register",rateLimit)

//middleware
function middleware(req,res,next){
    let auth = req.headers.authorization;
    if(!auth){
        res.status(401).send({"message":"Unauthorized User"})
    }
    else{
        let token = auth.split(" ")[1];
        if(!token){
            res.status(401).send({"message":"Unauthorized User"})
        }
        else{
            jwt.verify(token,process.env.secret_Key,(err,success)=>{
                if(success)
                {
                    req.user = success;
                    console.log(success)
                    next()
                }
                else{
                    res.status(401).send({"message":"Invalid token"})
                }
            })
        }
    }
}
// auth middleware
function AuthMiddleware(req,res,next){
    if(req.user.role != "admin"){
        res.status(401).send("only admins are allowed")
    }
    else{
        next()
    }
}


app.post('/register',(req,res)=>{
    let userCred = req.body;
    try{
        bcrypt.hash(userCred.password,10,async(err,hpass)=>{
            if(hpass){
                userCred.password = hpass
                let data = await userModel.create(userCred)
                res.status(201).send({"message":"user created successfully"})
            }
            
        })
        // let data = await userModel.create(userCred)
        // res.status(201).send({"message":"user created successfully"})
    }
    catch(err){
        console.log(err)
    }
})


//login page

app.post("/login",async(req,res)=>
{
    let body=req.body;
    try{
        let data= await userModel.findOne({email:body.email})
        if(!data)
        {
            res.send({"message":"user not found"})
        }
        else
        {
            bcrypt.compare(body.password,data.password,(err,success)=>
            {
                if(success)
                {
                    jwt.sign({id:data._id,role:data.role,email:data.email},process.env.secret_Key,(err,token)=>
                    {
                        if(token)
                        {
                            res.send({"message":"user login successfully","token":token})
                        }
                        else{
                            res.send({"message":"token not generated"})
                        }
                    })
                }
                else
                {
                    res.send({"message":"incorrect password"});
                }
            })
        }
    }
    catch(err){
        console.log(err)
    }
})



// food endpoint
app.get('/foods',middleware,async(req,res)=>{
    // res.send("loading all food test")
    try{
        let data = await foodModel.find();
        res.send(data);
    }
    catch(err){
        console.log(err)
    }
})


// searching
app.get("/foods/:name",middleware,async(req,res)=>{
    let userFood = req.params.name
    try{
        let data = await foodModel.find({name:{$regex:userFood,$options:'i'}});
        if(!data){
            res.status(404).send({"message":"food item not food"})
        }
        else{
            res.status(201).send(data)
        }
    }
    catch(err)
    {
        res.status(600).send({"message":"server failed to load"})
        console.log(err)
    }
})


// adding food into track
app.post("/addfoodTrack",middleware,async(req,res)=>{
    let userData = req.body;
    try{
        let data = await trackModel.create(userData);
        res.status(201).send({"message":"food item added to the track"})
    }
    catch(err)
    {
        res.status(600).send({"message":"server failed to load"})
        console.log(err)
    }

})


// track my food i have eaten
app.get("/mytrack/:id",middleware,async(req,res)=>{
    let id = req.params.id;
    try{
        let data = await trackModel.findOne({userId:id})
        res.status(200).send(data)
    }
    catch(err)
    {
        res.status(600).send({"message":"server failed to load"})
        console.log(err)
    }
})

// getting track data by date
app.get("/mytrack/:id/:date",middleware,async(req,res)=>{
    let id = req.params.id;
    let userDate = new Date(req.params.date);
    let stringDate = userDate.getDate()+"/"+(userDate.getMonth()+1)+"/"+userDate.getFullYear()

    try{
        let data = await trackModel.find({userId:id,date:stringDate}).populate('userId').populate('foodId')
        res.send(data)
    }
    catch(err)
    {
        res.status(600).send({"message":"server failed to load"})
        console.log(err)
    }
})

app.post("/addfood",middleware,AuthMiddleware,async(req,res)=>{
    let foodData = req.body;
    try{
        let data = await foodModel.create(foodData)
        res.status(201).send({"message":"food item added successfully"})
    }
    catch(err)
    {
        res.status(600).send({"message":"server failed to load because food items unable to add"})
        console.log(err)
    }
})

//Users endpoint
app.get("/users",middleware,AuthMiddleware,async(req,res)=>{
    //res.send("getting all users form users collection")
    try{
        let data  = await userModel.find()
        res.status(200).send(data)
    }
    catch(err)
    {
        res.status(600).send({"message":"server failed to load"})
        console.log(err)
    }

})


mongoose.connect(process.env.MONGO_URI)
.then(()=>console.log("Connected to dataase"))
.catch((err)=> console.log(err))



app.listen(process.env.port, ()=>{
    console.log("server is running on port 3000");
})