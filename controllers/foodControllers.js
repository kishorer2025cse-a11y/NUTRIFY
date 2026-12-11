const foodModel = require('../models/foodSchema');

const Foods = async(req,res)=>{
    try{
        const data = await foodModel.find();
        return res.status(200).json(data);
    }
    catch(err){
        console.error('Failed to fetch foods:', err);
        return res.status(500).json({message:"failed to fetch foods"});
    }
}

const Search = async(req,res)=>{
    const userFood = req.params.name?.trim();
    if(!userFood){
        return res.status(400).json({message:"food name is required"});
    }
    try{
        const data = await foodModel.find({
            name:{$regex:userFood.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),$options:'i'}
        });
        if(data.length === 0){
            return res.status(404).json({message:"food item not found"});
        }
        return res.status(200).json(data);
    }
    catch(err)
    {
        console.error('Failed to search foods:', err);
        return res.status(500).json({message:"failed to search foods"});
    }
}

const AddNewFood = async(req,res)=>{
    const userData = req.body;
    try{
        const data = await foodModel.create(userData);
        return res.status(201).json({message:"food item added successfully",food:data});
    }
    catch(err)
    {
        if(err.name === 'ValidationError'){
            return res.status(400).json({message:"invalid food data",errors:err.errors});
        }
        console.error('Failed to add food:', err);
        return res.status(500).json({message:"failed to add food"});
    }
}

module.exports = {Foods,Search,AddNewFood};

