const mongoose = require('mongoose');
const trackModel = require('../models/trackSchema');

const formatDate = (date) => `${date.getDate()}/${date.getMonth()+1}/${date.getFullYear()}`;

const parseDate = (value) => {
    const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
    if(isoMatch){
        return new Date(Number(isoMatch[1]),Number(isoMatch[2])-1,Number(isoMatch[3]));
    }
    const slashMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
    if(slashMatch){
        return new Date(Number(slashMatch[3]),Number(slashMatch[2])-1,Number(slashMatch[1]));
    }
    return new Date(value);
};

const myTrack = async(req,res)=>{
    if(req.params.id && req.params.id !== req.user.id){
        return res.status(403).json({message:"you cannot access another user's track"});
    }
    try{
        const data = await trackModel.find({userId:req.user.id}).populate('foodId');
        return res.status(200).json(data);
    }
    catch(err){
        console.error('Failed to fetch tracking data:', err);
        return res.status(500).json({message:"failed to fetch tracking data"});
    }
}

const myTrackDate = async(req,res)=>{
    const id = req.params.id;
    if(!mongoose.isValidObjectId(id) || id !== req.user.id){
        return res.status(403).json({message:"you cannot access another user's track"});
    }
    const userDate = parseDate(req.params.date);
    if(Number.isNaN(userDate.getTime())){
        return res.status(400).json({message:"invalid date"});
    }
    const stringDate = formatDate(userDate);
    try{
        const data = await trackModel.find({userId:id,date:stringDate})
            .populate('userId', 'name email role')
            .populate('foodId');
        return res.status(200).json(data);
    }
    catch(err){
        console.error('Failed to fetch tracking data:', err);
        return res.status(500).json({message:"failed to fetch tracking data"});
    }
}

const addFoodTrack = async(req,res)=>{
    const {foodId, quantity, date} = req.body;
    if(!mongoose.isValidObjectId(foodId)){
        return res.status(400).json({message:"valid foodId is required"});
    }
    if(!Number.isFinite(Number(quantity)) || Number(quantity) <= 0){
        return res.status(400).json({message:"quantity must be greater than zero"});
    }
    const trackDate = date ? parseDate(date) : new Date();
    if(Number.isNaN(trackDate.getTime())){
        return res.status(400).json({message:"invalid date"});
    }
    try{
        const data = await trackModel.create({
            userId:req.user.id,
            foodId,
            quantity:Number(quantity),
            date:formatDate(trackDate)
        });
        return res.status(201).json({message:"food item added to the track",track:data});
    }
    catch(err){
        if(err.name === 'ValidationError'){
            return res.status(400).json({message:"invalid tracking data",errors:err.errors});
        }
        console.error('Failed to add tracking data:', err);
        return res.status(500).json({message:"failed to add tracking data"});
    }
}

module.exports = {myTrack,myTrackDate,addFoodTrack};
