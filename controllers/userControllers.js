const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userSchema');

const Register = async(req,res)=>{
    const {name,Age,email,password,height,weight} = req.body;
    if(!name || !Age || !email || !password || !height || !weight){
        return res.status(400).json({message:"name, Age, email, password, height and weight are required"});
    }
    try{
        const existing = await userModel.findOne({email:String(email).trim().toLowerCase()});
        if(existing){
            return res.status(409).json({message:"email already registered"});
        }
        const hash = await bcrypt.hash(password,10);
        await userModel.create({
            name,
            Age,
            email:String(email).trim().toLowerCase(),
            password:hash,
            height,
            weight,
            role:"user"
        });
        return res.status(201).json({message:"user created successfully"});
    }
    catch(err){
        if(err?.code === 11000){
            return res.status(409).json({message:"email already registered"});
        }
        if(err?.name === 'ValidationError'){
            return res.status(400).json({message:"invalid registration data",errors:err.errors});
        }
        console.error('Registration failed:', err);
        return res.status(500).json({message:"registration failed"});
    }
}

const Login = async(req,res)=>
{
    const {email,password}=req.body;
    if(!email || !password){
        return res.status(400).json({message:"email and password are required"});
    }
    try{
        const data= await userModel.findOne({email:String(email).trim().toLowerCase()});
        if(!data){
            return res.status(401).json({message:"invalid email or password"});
        }
        const success = await bcrypt.compare(password,data.password);
        if(!success){
            return res.status(401).json({message:"invalid email or password"});
        }
        const secret = process.env.JWT_SECRET || process.env.secret_Key;
        if(!secret){
            console.error('JWT secret is not configured');
            return res.status(500).json({message:"server configuration error"});
        }
        const token = jwt.sign(
            {id:String(data._id),role:data.role,email:data.email},
            secret,
            {expiresIn:process.env.JWT_EXPIRES_IN || '7d'}
        );
        return res.status(200).json({
            message:"user login successfully",
            token,
            user:{
                _id:String(data._id),
                name:data.name,
                email:data.email,
                role:data.role
            }
        });
    }
    catch(err){
        console.error('Login failed:', err);
        return res.status(500).json({message:"login failed"});
    }
}

module.exports = {Login,Register};
