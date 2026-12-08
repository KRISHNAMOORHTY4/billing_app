const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true },
    price: {
        type: mongoose.Schema.Types.Decimal128, required: true,
        get: (v) => (v != null ? parseFloat(v.toString()) : v)
    },
    stockQuantity: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { toJSON: { getters: true } });


module.exports = mongoose.model('product', productSchema);