import slugify from "slugify";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import mongoose from "mongoose";
import { ApiResponse } from "../utils/ApiResponse.js";

const createProduct = asyncHandler(async (req, res) => {
    const { name, description, price, category, quantity, shipping } = req.body;
    if (
        [name, description, price, category, quantity, shipping].some((field) => field?.trim() === "")
    ) {
        throw new ApiError(400, "All fields are required")
    }

    const imagePath = req.files?.imageUrl[0]?.path;
    console.log(imagePath);

    if (!imagePath) {
        throw new ApiError(401, "imagepath is required")

    }

    const imageUrl = await uploadOnCloudinary(imagePath)
    if (!imagePath) {

        throw new ApiError(400, "imagepath is reqiured")

    }

    const product = await Product.create(
        {
            ...req.body,
            imageUrl: imageUrl.url,
            slug: slugify(name)

        }
    )

    if (!product) {
        throw new ApiError(500, "product are not created ")

    }

    return res.status(201).json(
        new ApiResponse(200, product, "product created Successfully")
    )








})

const getAllProduct = asyncHandler(async (req, res) => {
    try {
        const products = await Product.find({})
            .populate("category")
            .select("imageUrl name description slug price category shipping quantity")
            .limit(12)
            .sort({ createdAt: -1 });
        return res.status(201).json(
            new ApiResponse(200, products, "product ftached Successfully")
        )

    } catch (error) {
        throw new ApiError(500, "get the data are error")

    }

})

const getOneProduct = asyncHandler(async (req, res) => {
   try {
    const { slug } = req.params;
        const product = await Product.findOne({ slug })
            .select('-__v')
            .populate('category');

        if (!product) {
            return res.status(404).json(new ApiResponse(404, null, 'Product not found'));
        }

        res.status(200).json(new ApiResponse(200, product, 'Product fetched successfully'));
    
   } catch (error) {
         throw new ApiError(500, "get one product error")
    
   }


})

// const getOneProduct = asyncHandler(async (req, res, next) => {
//     try {
//         const product = await Product.findOne({ productId: req.params.pid })
//             .select('-__v')
//             .populate('category');

//         if (!product) {
//             return next(new ApiError(404, 'Product not found'));
//         }

//         res.status(200).json(new ApiResponse(200, product, 'Product fetched successfully'));
//     } catch (error) {
//         next(new ApiError(500, 'An error occurred while fetching the product'));
//     }
// });


const productPhoto = asyncHandler(async (req, res) => {
    try {
        const product = await Product.findById(req.params.pid).select("-imageUrl");
        if (!product) {
            throw new ApiError(404, "Product not found");
        }

        if (product.imageUrl) {
            return res.status(200).json({
                success: true,
                message: "Product image fetched successfully",
                data: { imageUrl: product.imageUrl },
            });
        } else {
            return res.status(404).json({
                success: false,
                message: "Image not found for this product",
            });
        }
    } catch (error) {
        throw new ApiError(500, "Error fetching product image");
    }
});

const deleteProduct = asyncHandler(async (req, res) => {
    try {
        const products = await Product.findByIdAndDelete(req.params.pid).select("-imageUrl")
        return res.status(201).json(
            new ApiResponse(200, products, "product one deleted Successfully")
        )


    } catch (error) {

        throw new ApiError(500, "post deleted error")

    }
})


const updateProduct = asyncHandler(async (req, res) => {
    const { name, description, price, category, quantity, shipping } = req.body;
    console.log(name);

    if (
        [name, description, price, category, quantity].some((field) => field?.trim() === "")
    ) {
        throw new ApiError(400, "All fields are required")
    }
    console.log(req.body);


    const imagePath = req.files?.imageUrl[0]?.path;
    console.log(imagePath);

    if (!imagePath) {
        throw new ApiError(401, "imagepath is required")

    }

    const imageUrl = await uploadOnCloudinary(imagePath)
    if (!imageUrl) {

        throw new ApiError(400, "imagepath is reqiured")

    }

    const products = await Product.findByIdAndUpdate(
        req.params.pid,
        { ...req.body, imageUrl: imageUrl.url, slug: slugify(name) },
        { new: true }

    )
    console.log(products);


    if (!products) {
        throw new ApiError(500, "product are not update ")

    }

    return res.status(201).json(
        new ApiResponse(200, products, "product updated Successfully")
    )


})

const productFilter = asyncHandler(async (req, res) => {
    try {
        const { checked = [], radio = [] } = req.body;
        let args = {};

        if (checked.length > 0) args.category = checked;
        if (radio.length > 0) args.price = { $gte: radio[0], $lte: radio[1] };

        const products = await Product.find(args);

        res.status(200).json(
            new ApiResponse(200, products, "Products filtered successfully")
        );

        console.log(products);
    } catch (error) {
        console.error("Product filter error:", error);
        throw new ApiError(500, "Product filter error");
    }
});

const productCount = asyncHandler(async (req, res) => {
    try {
        const total = await Product.estimatedDocumentCount();
        res.status(200).json(
            new ApiResponse(200, total, "Product count fetched successfully")
        );
    } catch (error) {
        throw new ApiError(500, "Product count error");
    }
});


const productList = asyncHandler(async (req, res) => {
    try {
        const perPage = 6;
        const page = Number(req.query.page) || 1;

        const products = await Product.find({})
            .select("-__v")
            .skip((page - 1))
            .limit(perPage)
            .sort({ createdAt: -1 })


        console.log(products);

        return res.status(200).json(
            new ApiResponse(200, products, "Product list fetched successfully")
        );

    } catch (error) {
        throw new ApiError(500, "Product list error");
    }
});

const searchProduct = asyncHandler(async (req, res, next) => {
    try {
        const { keyword } = req.query;

        if (!keyword || keyword.trim() === "") {
            return res.status(400).json(new ApiResponse(400, [], "Keyword is required"));
        }

        const results = await Product.find({
            $or: [
                { name: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } },
                { slug: { $regex: keyword, $options: "i" } }
            ]
        })
        console.log("Search Keyword:", keyword);
        console.log("Search Results:", results.length, "products found");

        return res.status(200).json(new ApiResponse(200, results, "Product search results"));
    } catch (error) {
        next(new ApiError(500, "Product search error"));
    }
});


export { createProduct, getAllProduct, getOneProduct, productPhoto, deleteProduct, updateProduct, productFilter, productCount, productList, searchProduct }