const mongoose = require('mongoose');
const foodModel = require('../models/foodSchema');

const Foods = async (req, res) => {
    try {
        const data = await foodModel.find();
        return res.status(200).json(data);
    }
    catch (err) {
        console.error('Failed to fetch foods:', err);
        return res.status(500).json({ message: 'failed to fetch foods' });
    }
};

const Search = async (req, res) => {
    const userFood = req.params.name?.trim();
    if (!userFood) {
        return res.status(400).json({ message: 'food name is required' });
    }
    try {
        const data = await foodModel.find({
            name: { $regex: userFood.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' }
        });
        if (data.length === 0) {
            return res.status(404).json({ message: 'food item not found' });
        }
        return res.status(200).json(data);
    }
    catch (err) {
        console.error('Failed to search foods:', err);
        return res.status(500).json({ message: 'failed to search foods' });
    }
};

const AddNewFood = async (req, res) => {
    const userData = req.body;
    try {
        const data = await foodModel.create(userData);
        return res.status(201).json({ message: 'food item added successfully', food: data });
    }
    catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: 'invalid food data', errors: err.errors });
        }
        console.error('Failed to add food:', err);
        return res.status(500).json({ message: 'failed to add food' });
    }
};

const UpdateFood = async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: 'invalid food id' });
    }
    try {
        const updated = await foodModel.findByIdAndUpdate(id, req.body, {
            new: true,
            runValidators: true
        });
        if (!updated) {
            return res.status(404).json({ message: 'food item not found' });
        }
        return res.status(200).json({ message: 'food item updated successfully', food: updated });
    }
    catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: 'invalid food data', errors: err.errors });
        }
        console.error('Failed to update food:', err);
        return res.status(500).json({ message: 'failed to update food' });
    }
};

const DeleteFood = async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: 'invalid food id' });
    }
    try {
        const deleted = await foodModel.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(404).json({ message: 'food item not found' });
        }
        return res.status(200).json({ message: 'food item deleted successfully', food: deleted });
    }
    catch (err) {
        console.error('Failed to delete food:', err);
        return res.status(500).json({ message: 'failed to delete food' });
    }
};

module.exports = { Foods, Search, AddNewFood, UpdateFood, DeleteFood };
