const express = require('express')
const cors = require('cors');
const mongoDB = require('./config/db');
const dotenv = require('dotenv')
const path = require('path');
dotenv.config();

const app = express()  // server create successfully
//middlewares applied here
app.use(cors());
app.use(express.json());

mongoDB();

// app.use(express.urlencoded({ extended: true })); // IMPORTANT

// ✅ Static folder for images {api for serving stactic files}


// api's started
app.use('/api/admin',require('./routes/adminRoute'))
//api's ended

//category api started
app.use('/api/category',require('./routes/categoryRoute'))

//product api
app.use('/api/product', require('./routes/productRoute'))


//user api
app.use('/api/user',require('./routes/userRoute'));

//cart api
app.use('/api/cart',require('./routes/cartRoute'))
//ordee api
app.use('/api/order/',require('./routes/orderRoute'))
//address api
app.use('/api/address',require('./routes/addressRoute'))
//complaint / contact api
app.use('/api/complaint',require('./routes/complaintRoute'))
//server started from here


// Static folder for uploaded images
app.use('/api/', express.static(path.join(__dirname, 'uploads')))

// Serve built React frontend (single link for frontend + backend)
const clientDistPath = path.join(__dirname, '../client/dist')
app.use(express.static(clientDistPath))

// SPA fallback for React Router routes (Express 5 compatible)
app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
        return res.sendFile(path.join(clientDistPath, 'index.html'))
    }
    next()
})

app.listen(process.env.PORT, () => {
    console.log(`Server started successfully on port ${process.env.PORT}`);
})