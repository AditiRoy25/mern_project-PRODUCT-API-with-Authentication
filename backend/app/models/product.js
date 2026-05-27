const mongoose=require('mongoose');
const Schema=mongoose.Schema;


const ProductSchema= new Schema({
     productName: {
        type: String,
        required: [true, "Product name required"],
        unique: true,                    
        minlength: [3, "Minimum 3 characters required "],
        trim: true
    },
   
    size: {
        type: [String],
        required: true
    },

    price: {
        type: Number,
        required: true,
        min: [0, "Price cannot be negative "]
    },

    color: {
        type: [String],
        required: true
    },

    desc: {
        type: String,
        minlength: [20, "Description must be at least 20 characters "]
    },

    image: {
        type: String,
        default: false
    },

    category: {
        type: String,
        required: true
    },

    isDeleted: {
        type: Boolean,
        default: false
    }

})

const ProductModel=mongoose.model('product',ProductSchema)

module.exports=ProductModel