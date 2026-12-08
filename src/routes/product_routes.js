const express = require('express')
const productRouter = express.Router();
const productSchema = require('../models/product_model')
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');
const mongoose = require('mongoose')


productRouter.post('/add_product', auth, async (req, res) => {
    try {


        const userId = req.user.id;
        const { name, price, stock_quantity } = req.body;

        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({ status: false, message: 'name is required' });
        }

        const priceNum = Number(price);
        if (isNaN(priceNum) || priceNum <= 0) {
            return res.status(400).json({ status: false, message: 'price must be greater than 0' });
        }

        const stockNum = Number(stock_quantity ?? 0);
        if (!Number.isInteger(stockNum) || stockNum < 0) {
            return res.status(400).json({ status: false, message: 'stock_quantity must be 0 or more' });
        }

        const addProduct = await productSchema.create({
            userId,
            name: name.trim(),
            price: priceNum,
            stockQuantity: stockNum
        });

        return res.status(201).json({
            status: true,
            message: 'Successfully added',
            data: addProduct
        });
    } catch (e) {
        return res.status(500).json({ status: false, message: e.message });
    }
});


productRouter.get('/get_product', auth, async (req, res) => {
    try {
        const userId = req.user.id;
        const getProdect = await productSchema.find({ userId: userId });
        return res.json({
            status: true,
            message: "data fetched successfully",
            data: getProdect.length > 0 ? getProdect : []

        });
    } catch (e) {
        return res.status(500).json({
            status: false,
            message: e.message
        })
    }
})



productRouter.put('/update_product', auth, async (req, res) => {
    try {
        const userId = req.user.id;
        const { id, name, price, stock_quantity, isActive } = req.body;

        if (typeof id !== 'string' || id.trim() === '' || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ status: false, message: 'valid product id is required' });
        }
        if (typeof name !== 'string' || name.trim() === '') {
            return res.status(400).json({ status: false, message: 'name is required' });
        }

        const priceNum = Number(price);
        if (Number.isNaN(priceNum) || priceNum <= 0) {
            return res.status(400).json({ status: false, message: 'price must be greater than 0' });
        }

        const stockNum = Number(stock_quantity ?? 0);
        if (!Number.isInteger(stockNum) || stockNum < 0) {
            return res.status(400).json({ status: false, message: 'stock_quantity must be a non-negative integer' });
        }

        const updateData = {
            name: name.trim(),
            price: priceNum,
            stockQuantity: stockNum
        };
        if (typeof isActive === 'boolean') {
            updateData.isActive = isActive;
        }

        const result = await productSchema.updateOne(
            { _id: id, userId: userId },
            { $set: updateData },
            { runValidators: true }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ status: false, message: 'Product not found' });
        }

        return res.json({ status: true, message: 'Product updated successfully' });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ status: false, message: 'Something went wrong' });
    }
});


productRouter.delete('/delete_product', auth, async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.body;

        if (typeof id !== 'string' || id.trim() === '' || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ status: false, message: 'valid product id is required' });
        }

        const result = await productSchema.deleteOne({ _id: id, userId: userId });

        if (result.deletedCount === 0) {
            return res.status(404).json({ status: false, message: 'Product not found' });
        }

        return res.json({ status: true, message: 'Product deleted successfully' });
    } catch (e) {

        return res.status(500).json({ status: false, message: 'Something went wrong' });
    }
});





// Testing
productRouter.get('/products_test', (req, res) => {
    let products = [
        { id: 1, name: 'Rice sona puri', price: 60, stock: 50 },
        { id: 2, name: 'Oil', price: 150, stock: 20 },
    ];
    res.json({ status: true, data: products });
});








module.exports = productRouter