const express = require('express');
const router = express.Router();

const { Foods, Search, AddNewFood, UpdateFood, DeleteFood } = require('../controllers/foodControllers');
const { middleware, adminMiddleware } = require('../middlewares/Authmiddleware');

router.get('/', middleware, Foods);
router.get('/foods', middleware, Foods);
router.get('/search/:name', middleware, Search);
router.get('/:name', middleware, Search);
router.post('/addNewfood', middleware, adminMiddleware, AddNewFood);
router.put('/:id', middleware, adminMiddleware, UpdateFood);
router.delete('/:id', middleware, adminMiddleware, DeleteFood);

module.exports = router;
