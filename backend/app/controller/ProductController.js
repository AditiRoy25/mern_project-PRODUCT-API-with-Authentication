const Product = require("../models/product");
const httpStatusCode = require("../utils/httpStatusCode");
const fs = require("fs");

class ProductController {

    // CREATE PRODUCT *******************************
    async createProduct(req, res) {

        try {

            console.log("BODY:", req.body);
            console.log("FILE:", req.file);

            let {
                productName,
                size,
                price,
                color,
                desc,
                category
            } = req.body;

            // convert single value to array
            size = Array.isArray(size) ? size : [size];
            color = Array.isArray(color) ? color : [color];

            // REQUIRED VALIDATION
            if (
                !productName ||
                !price ||
                !category ||
                !size ||
                !color
            ) {
                return res.status(httpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: "Required fields missing"
                });
            }

            // PRODUCT NAME VALIDATION
            if (productName.length < 3) {
                return res.status(httpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: "Product name must be at least 3 characters"
                });
            }

            // DESCRIPTION VALIDATION
            if (desc && desc.length < 20) {
                return res.status(httpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: "Description must be at least 20 characters"
                });
            }

            // SIZE VALIDATION
            if (!Array.isArray(size) || size.length === 0) {
                return res.status(httpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: "Size must be array"
                });
            }

            // COLOR VALIDATION
            if (!Array.isArray(color) || color.length === 0) {
                return res.status(httpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: "Color must be array"
                });
            }

            // PRICE VALIDATION
            if (isNaN(price) || Number(price) < 0) {
                return res.status(httpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: "Price must be positive number"
                });
            }

            // DUPLICATE CHECK
            const existing = await Product.findOne({ productName });

            if (existing) {
                return res.status(httpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: "Product already exists"
                });
            }

            // CREATE PRODUCT OBJECT
            const item = new Product({
                productName,
                size,
                price,
                color,
                desc,
                category,
                image: req.file ? req.file.path : ""
            });

            // SAVE PRODUCT
            const result = await item.save();

            return res.status(httpStatusCode.CREATED).json({
                success: true,
                message: "Product created successfully",
                data: result
            });

        } catch (error) {

            console.log(error);

            // MONGOOSE VALIDATION ERROR
            if (error.name === "ValidationError") {

                // delete uploaded file if validation fails
                if (req.file && fs.existsSync(req.file.path)) {
                    fs.unlinkSync(req.file.path);
                }

                return res.status(httpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: Object.values(error.errors)[0].message
                });
            }

            // DUPLICATE ERROR
            // if (error.code === 11000) {

            //     if (req.file && fs.existsSync(req.file.path)) {
            //         fs.unlinkSync(req.file.path);
            //     }

            //     return res.status(httpStatusCode.BAD_REQUEST).json({
            //         success: false,
            //         message: "Duplicate product not allowed"
            //     });
            // }

            // return res.status(httpStatusCode.SERVER_ERROR).json({
            //     success: false,
            //     message: error.message
            // });
        }
    }

    // GET ALL PRODUCTS *******************************
    async getProduct(req, res) {

        try {

            const data = await Product.find({ isDeleted: false });

            return res.status(httpStatusCode.OK).json({
                success: true,
                total: data.length,
                data
            });

        } catch (error) {

            return res.status(httpStatusCode.SERVER_ERROR).json({
                success: false,
                message: error.message
            });
        }
    }

    // GET PRODUCT BY ID *******************************
    async getProductById(req, res) {

        try {

            const id = req.params.id;

            const data = await Product.findOne({
                _id: id,
                isDeleted: false
            });

            if (!data) {
                return res.status(httpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: "Product not found"
                });
            }

            return res.status(httpStatusCode.OK).json({
                success: true,
                data
            });

        } catch (error) {

            if (error.name === "CastError") {
                return res.status(httpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: "Invalid ID"
                });
            }

// CastError সাধারণত তখন হয় যখন MongoDB ObjectId invalid হয়।


            return res.status(httpStatusCode.SERVER_ERROR).json({
                success: false,
                message: error.message
            });
        }
    }

    // UPDATE PRODUCT *******************************
    async updateProduct(req, res) {

        try {

            const id = req.params.id;

            let updateData = req.body;

            // ARRAY FIX
            if (updateData.size) {
                updateData.size = Array.isArray(updateData.size)
                    ? updateData.size
                    : [updateData.size];
            }

            if (updateData.color) {
                updateData.color = Array.isArray(updateData.color)
                    ? updateData.color
                    : [updateData.color];
            }

            // VALIDATION
            if (
                updateData.productName &&
                updateData.productName.length < 3
            ) {
                return res.status(httpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: "Name must be at least 3 characters"
                });
            }

            if (
                updateData.desc &&
                updateData.desc.length < 20
            ) {
                return res.status(httpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: "Description must be at least 20 characters"
                });
            }

            if (
                updateData.price &&
                Number(updateData.price) < 0
            ) {
                return res.status(httpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: "Price cannot be negative"
                });
            }

            // IMAGE UPDATE
            if (req.file) {
                updateData.image = req.file.path;
            }

            const updated = await Product.findByIdAndUpdate(
                id,
                updateData,
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!updated) {
                return res.status(httpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: "Product not found"
                });
            }

            return res.status(httpStatusCode.OK).json({
                success: true,
                message: "Product updated successfully",
                data: updated
            });

        } catch (error) {

            return res.status(httpStatusCode.SERVER_ERROR).json({
                success: false,
                message: error.message
            });
        }
    }

    // SOFT DELETE *******************************
    async deleteProduct(req, res) {

        try {

            const id = req.params.id;

            const deletedProduct = await Product.findByIdAndUpdate(
                id,
                { isDeleted: true },
                { new: true }
            );

            if (!deletedProduct) {
                return res.status(httpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: "Product not found"
                });
            }

            return res.status(httpStatusCode.OK).json({
                success: true,
                message: "Product deleted successfully",
                data: deletedProduct
            });

        } catch (error) {

            return res.status(httpStatusCode.SERVER_ERROR).json({
                success: false,
                message: error.message
            });
        }
    }

    // TRASH PRODUCTS *******************************
    async trashProducts(req, res) {

        try {

            const data = await Product.find({
                isDeleted: true
            });

            return res.status(httpStatusCode.OK).json({
                success: true,
                total: data.length,
                data
            });

        } catch (error) {

            return res.status(httpStatusCode.SERVER_ERROR).json({
                success: false,
                message: error.message
            });
        }
    }

    // RECOVER PRODUCT *******************************
    async recoverProduct(req, res) {

        try {

            const id = req.params.id;

            const recovered = await Product.findByIdAndUpdate(
                id,
                { isDeleted: false },
                { new: true }
            );

            if (!recovered) {
                return res.status(httpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: "Product not found"
                });
            }

            return res.status(httpStatusCode.OK).json({
                success: true,
                message: "Product recovered successfully",
                data: recovered
            });

        } catch (error) {

            return res.status(httpStatusCode.SERVER_ERROR).json({
                success: false,
                message: error.message
            });
        }
    }

    // PERMANENT DELETE *******************************
    async permanentDeleteProduct(req, res) {

        try {

            const id = req.params.id;

            const deleted = await Product.findByIdAndDelete(id);

            if (!deleted) {
                return res.status(httpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: "Product not found"
                });
            }

            return res.status(httpStatusCode.OK).json({
                success: true,
                message: "Product permanently deleted",
                data: deleted
            });

        } catch (error) {

            return res.status(httpStatusCode.SERVER_ERROR).json({
                success: false,
                message: error.message
            });
        }
    }
}

module.exports = new ProductController();









// const Product = require("../models/product")
// const httpStatusCode = require('../utils/httpStatusCode')

// const fs=require('fs')

// class ProductController {

//     //  CREATE PRODUCT **********************************
//     async createProduct(req, res) {

// // console.log(req.file);

//         try {
//             console.log("BODY:", req.body)

//             const { productName, size, price, color, desc, image, category } = req.body

            
//             if (!productName || !size || !price || !color || !category) {
//                 return res.status(httpStatusCode.BAD_REQUEST).json({
//                     success: false,
//                     message: "Required fields missing "
//                 })
//             }

            
//             if (productName.length < 3) {
//                 return res.json({ message: "Product name must be at least 3 characters " })
//             }

            
//             if (desc && desc.length < 20) {
//                 return res.json({ message: "Description must be at least 20 characters " })
//             }

           
//             if (!Array.isArray(size) || size.length === 0) {
//                 return res.json({ message: "Size must be array " })
//             }

//             if (!Array.isArray(color) || color.length === 0) {
//                 return res.json({ message: "Color must be array " })
//             }

            
//             if (isNaN(price) || price < 0) {
//                 return res.json({ message: "Price must be positive number " })
//             }

//             // duplicate check ******************************


//             const existing = await Product.findOne({ productName })

//             if (existing) {
//                 return res.status(httpStatusCode.BAD_REQUEST).json({
//                     success: false,
//                     message: "Product already exists "
//                 })
//             }

//             const item = new Product({
//                 productName,
//                 size,
//                 price,
//                 color,
//                 desc,
//                 image,
//                 category
//             })


// if(req.file){
//     item.image=req.file.path
// }

//             const result = await item.save()

//             return res.status(httpStatusCode.CREATED).json({
//                 success: true,
//                 message: "Product created successfully",
//                 data: result
//             })

//         } catch (error) {

            

//             if (error.name === "ValidationError") {
//                 return res.status(httpStatusCode.BAD_REQUEST).json({
//                     message: Object.values(error.errors)[0].message
//                 })
//             }

//             if (error.code === 11000) {
//                 return res.status(httpStatusCode.BAD_REQUEST).json({
//                     message: "Duplicate product not allowed "
//                 })
//             }

//             return res.status(httpStatusCode.SERVER_ERROR).json({
//                 success: false,
//                 message: error.message
//             })
//         }
//     }

   

//     async getProduct(req, res) {
//         try {
//             const data = await Product.find({ isDeleted: false })

//             return res.status(httpStatusCode.OK).json({
//                 success: true,
//                 total: data.length,
//                 data
//             })

//         } catch (error) {
//             return res.status(httpStatusCode.SERVER_ERROR).json({
//                 success: false,
//                 message: error.message
//             })
//         }
//     }

    
//     async getProductById(req, res) {
//         try {
//             const id = req.params.id

//             const data = await Product.findOne({ _id: id, isDeleted: false })

//             if (!data) {
//                 return res.status(httpStatusCode.NOT_FOUND).json({
//                     message: "Product not found "
//                 })
//             }

//             return res.json({
//                 success: true,
//                 data
//             })

//         } catch (error) {

//             if (error.name === "CastError") {
//                 return res.json({ message: "Invalid ID " })
//             }

//             return res.status(httpStatusCode.SERVER_ERROR).json({ message: error.message })
//         }
//     }

//     //  UPDATE ************
//     async updateProduct(req, res) {
//         try {
//             const id = req.params.id
//             const updateData = req.body

          
//             if (updateData.productName && updateData.productName.length < 3) {
//                 return res.json({ message: "Name must be 3 chars " })
//             }

//             if (updateData.desc && updateData.desc.length < 20) {
//                 return res.json({ message: "Desc must be 20 chars " })
//             }

//             if (updateData.price && updateData.price < 0) {
//                 return res.json({ message: "Price cannot be negative " })
//             }

//             const updated = await Product.findByIdAndUpdate(
//                 id,
//                 updateData,
//                 { new: true }
//             )

//             if (!updated) {
//                 return res.status(httpStatusCode.NOT_FOUND).json({
//                     message: "Product not found "
//                 })
//             }

//             return res.json({
//                 success: true,
//                 message: "Product updated ",
//                 data: updated
//             })

//         } catch (error) {
//             return res.status(httpStatusCode.SERVER_ERROR).json({ message: error.message })
//         }
//     }

//     //  SOFT DELETE *******************

//     async deleteProduct(req, res) {
//         try {
//             const id = req.params.id

//             const deletedProduct = await Product.findByIdAndUpdate(
//                 id,
//                 { isDeleted: true },   
//                 { new: true }
//             )

//             if (!deletedProduct) {
//                 return res.status(httpStatusCode.NOT_FOUND).json({
//                     success: false,
//                     message: "Product not found "
//                 })
//             }

//             return res.json({
//                 success: true,
//                 message: "Product deleted (soft) ",
//                 data: deletedProduct
//             })

//         } catch (error) {
//             return res.status(httpStatusCode.SERVER_ERROR).json({ message: error.message })
//         }
//     }

//     //  TRASH (get soft-deleted) *******************

//     async trashProducts(req, res) {
//         try {
//             const data = await Product.find({ isDeleted: true })

//             return res.status(httpStatusCode.OK).json({
//                 success: true,
//                 total: data.length,
//                 data
//             })

//         } catch (error) {
//             return res.status(httpStatusCode.SERVER_ERROR).json({
//                 success: false,
//                 message: error.message
//             })
//         }
//     }

//     //  RECOVER (undo soft delete) *******************

//     async recoverProduct(req, res) {
//         try {
//             const id = req.params.id

//             const recovered = await Product.findByIdAndUpdate(
//                 id,
//                 { isDeleted: false },
//                 { new: true }
//             )

//             if (!recovered) {
//                 return res.status(httpStatusCode.NOT_FOUND).json({
//                     success: false,
//                     message: "Product not found "
//                 })
//             }

//             return res.json({
//                 success: true,
//                 message: "Product recovered ",
//                 data: recovered
//             })

//         } catch (error) {
//             return res.status(httpStatusCode.SERVER_ERROR).json({ message: error.message })
//         }
//     }

//     //  PERMANENT / HARD DELETE *******************

//     async permanentDeleteProduct(req, res) {
//         try {
//             const id = req.params.id

//             const deleted = await Product.findByIdAndDelete(id)

//             if (!deleted) {
//                 return res.status(httpStatusCode.NOT_FOUND).json({
//                     success: false,
//                     message: "Product not found "
//                 })
//             }

//             return res.json({
//                 success: true,
//                 message: "Product permanently deleted ",
//                 data: deleted
//             })

//         } catch (error) {
//             return res.status(httpStatusCode.SERVER_ERROR).json({ message: error.message })
//         }
//     }

// }

// module.exports = new ProductController()










// // const Product = require("../models/product")

// // class ProductController {

// //     async createProduct(req, res) {
// //         try {
// //             console.log("BODY:", req.body)

// //             const { productName, price, location, email } = req.body || {}

// //             if (!productName || !price || !location || !email) {
// //                 return res.status(httpStatusCode.BAD_REQUEST).json({
// //                     success: false,
// //                     message: "All fields are required"
// //                 })
// //             }

// //             const item = new Product({
// //                 productName,
// //                 price,
// //                 location,
// //                 email
// //             })

// //             const result = await item.save()

// //             return res.status(httpStatusCode.CREATED).json({
// //                 success: true,
// //                 message: "Product created successfully",
// //                 data: result
// //             })

// //         } catch (error) {
// //             return res.status(httpStatusCode.SERVER_ERROR).json({
// //                 success: false,
// //                 message: error.message
// //             })
// //         }
// //     }

// //     async getProduct(req, res) {
// //         try {
// //             const data = await Product.find({ isDeleted: false })

// //             return res.status(httpStatusCode.OK).json({
// //                 success: true,
// //                 message: "Products fetched successfully",
// //                 total: data.length,
// //                 data: data
// //             })

// //         } catch (error) {
// //             return res.status(httpStatusCode.SERVER_ERROR).json({
// //                 success: false,
// //                 message: error.message
// //             })
// //         }
// //     }


// // async deleteProduct(req, res) {
// //     try {
// //         const id = req.params.id

// //         console.log("Deleting ID:", id)

// //         const deletedProduct = await Product.findByIdAndDelete(id,
// //             { isDeleted: true },
// //             { new: true }
// //         )

// //         if (!deletedProduct) {
// //             return res.status(httpStatusCode.NOT_FOUND).json({
// //                 success: false,
// //                 message: "Product not found by id"
// //             })
// //         }

// //         return res.status(httpStatusCode.OK).json({
// //             success: true,
// //             message: "Product deleted successfully",
// //             data: deletedProduct
// //         })

// //     } catch (error) {
// //         return res.status(httpStatusCode.SERVER_ERROR).json({
// //             success: false,
// //             message: error.message
// //         })
// //     }
// // }


// // async getProductById(req,res){
// //         try{
// //             const id=req.params.id

// //             const data=await Product.findById(id)
// //              return res.status(httpStatusCode.OK).json({
// //                     success:true,
// //                     message:"Product get successfully",
// //                     data:data
// //                 })

// //         }catch(error){
// //             return res.status(httpStatusCode.SERVER_ERROR).json({
// //                 success:false,
// //                 message:error.message
// //             })
// //         }
// //     }





// // async updateProduct(req, res) {
// //     try {
// //         const id = req.params.id

// //         console.log("Updating ID:", id)
// //         console.log("Updating data:", req.body)

// //         const updateData= req.body

// //         const updateProduct = await Product.findByIdAndUpdate(id,  updateData ,  { new: true } )

// //         if (!updateProduct) {
// //             return res.status(httpStatusCode.NOT_FOUND).json({
// //                 success: false,
// //                 message: "Product not found with this id"
// //             })
// //         }

// //         return res.status(httpStatusCode.OK).json({
// //             success: true,
// //             message: "Product updated successfully",
// //             data: updateProduct
// //         })

// //     } catch (error) {
// //         return res.status(httpStatusCode.SERVER_ERROR).json({
// //             success: false,
// //             message: error.message
// //         })
// //     }
// // }

// //      // PAGE tooooooooooooo render EJS
// //     async renderProductPage(req, res) {
// //         try {
// //             const data = await Product.find()

// //             res.render('product', {
// //                 title: "Product Page",
// //                 products: data
// //             })

// //         } catch (error) {
// //             res.send(error.message)
// //         }
// //     }
// // }

// // module.exports = new ProductController()