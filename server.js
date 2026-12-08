const express = require('express')
const app = express();
const PORT = 4000;
const mongoose = require('mongoose');
const UserRouter = require('./src/routes/user_routes')
const ProductRouter = require('./src/routes/product_routes')


mongoose.connect("mongodb://127.0.0.1:27017/billng_app")
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error(err));
app.use(express.json())
app.use('/test', UserRouter)
app.use('/product', ProductRouter)


app.listen(PORT, () => {

    console.log(`SuccessFully Runned server on ${PORT}`);
});

