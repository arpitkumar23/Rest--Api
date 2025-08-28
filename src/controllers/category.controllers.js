import slugify from "slugify";
import { Category } from "../models/category.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";



const createCategory = asyncHandler(async (req, res) => {
    try {
        const { name } = req.body;

        if (!name) {
            throw new ApiError(402, "Name is required")

        }

        const existingCategory = await Category.findOne({ name });

        if (existingCategory) {
            throw new ApiError(400, "Already existing Category")

        }

        const category = await Category({
            name,
            slug: slugify(name),

        }).save();

        return res.status(201)
            .json(
                new ApiResponse(200, category, "new category created successfully")

            )




    } catch (error) {
        throw new ApiError(500, " Error in category")
    }

})


const updateCategory = asyncHandler(async (req, res) => {
    try {
        const { name } = req.body;
        const { id } = req.params;

        const category = await Category.findByIdAndUpdate(
            id,
            {
                name,
                slug: slugify(name)
            },
            { new: true }
        )

        return res.status(201)
            .json(
                new ApiResponse(200, category, "new category updated successfully")

            )

    } catch (error) {
        throw new ApiError(401, "Error updating Category")

    }
})


const allCategory = asyncHandler(async (req, res) => {
    try {
        const categories = await Category.find({});
        console.log(categories);

        return res.status(200).json(
            new ApiResponse(200, categories, "All categories are fetched successfully")
        );
    } catch (error) {
        throw new ApiError(402, "Error accessing all categories");
    }
});



const getOneCategory = asyncHandler(async (req, res) => {
    try {
        const user = await Category.findOne({ slug: req.params.slug })
        return res.status(201)
            .json(
                new ApiResponse(200, user, "One category are fatch successfully")

            )

    } catch (error) {
        throw new ApiError(402, "Error find one category")

    }
})


const deletecategory = asyncHandler(async (req, res) => {
    try {
        const { id } = req.params;
        const deletedCategory = await Category.findOneAndDelete({ _id: id });

        if (!deletedCategory) {
            throw new ApiError(404, "Category not found");
        }

        return res.status(200).json(
            new ApiResponse(200, "Category deleted successfully")
        );
    } catch (error) {
        throw new ApiError(500, "Error deleting the category");
    }
});


export {
    createCategory,
    updateCategory,
    allCategory,
    getOneCategory,
    deletecategory
}