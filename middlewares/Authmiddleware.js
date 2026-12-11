const jwt = require('jsonwebtoken');

const middleware = (req,res,next)=>{
    const auth = req.headers.authorization;
    const [scheme,token] = auth?.split(/\s+/) ?? [];
    if(scheme?.toLowerCase() !== 'bearer' || !token){
        return res.status(401).json({message:"Unauthorized user"});
    }
    const secret = process.env.JWT_SECRET || process.env.secret_Key;
    if(!secret){
        console.error('JWT secret is not configured');
        return res.status(500).json({message:"server configuration error"});
    }
    jwt.verify(token,secret,(err,user)=>{
        if(err){
            return res.status(401).json({message:"Invalid or expired token"});
        }
        req.user = user;
        return next();
    })
}

const adminMiddleware = (req,res,next)=>{
    if(req.user?.role !== "admin"){
        return res.status(403).json({message:"only admins are allowed"});
    }
    return next();
}

module.exports = {middleware,adminMiddleware};
