import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import { User } from "../models/user.models.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"

const generateAccessAndRefereshTokens = async (userId) => {
  try {
    const user = await User.findById(userId)
    const accessToken = user.generateAccessToken()
    const refreshToken = user.generateRefreshToken()
    user.refreshToken = refreshToken
    await user.save({ validateBeforeSave: false })

    return { accessToken, refreshToken }


  } catch (error) {
    throw new ApiError(500, "Something went wrong while generating referesh and access token")
  }
}



const Register = asyncHandler(async (req, res) => {
  const { fullname, username, email, password, answer, role } = req.body
  console.log(fullname);

  if (
    [fullname, username, email, password, answer, role].some((feild) =>
      feild?.trim() === "")
  ) {
    throw new ApiError(401, "All fields are required")

  }


  const existedUser = await User.findOne({
    $or: [{ email }, { username }]
  })

  if (existedUser) {
    throw new ApiError(402, "user already exist")

  }

  const user = await User.create({
    fullname,
    email,
    password,
    username,
    answer,
    role
  })
  console.log(role);




  const createdUser = await User.findById(user._id).select
    ("-password -refreshToken")
  console.log(createdUser);

  if (!createdUser) {
    throw new ApiError(500, "somtheing went wrong")

  }

  return res.status(201)
    .json(
      new ApiResponse(200, createdUser, "user Registered successfully")

    )


})


const updatePasword = asyncHandler(async (req, res) => {
  const { email, answer, newPassword } = req.body


  if ([answer, email, newPassword].some((field) => !field || field.trim() === "")) {
    throw new ApiError(400, "All fields are required");
  }

  const user = await User.findOne({ email, answer })

  if (!user) {
    throw new ApiError(402, "Something went wrong")

  }

  const hashed = await bcrypt.hash(newPassword, 10)

  await User.findByIdAndUpdate(user._id, { password: hashed })
  res.status(201).json(
    new ApiResponse(200, "user Password updated succesfully")
  )


})

const Login = asyncHandler(async (req, res) => {
  const { fullname, username, email, password } = req.body;
  console.log(fullname);


  console.log(email);
  if (!username && !email) {
    throw new ApiError(400, "Both email or username are required");
  }
  const user = await User.findOne({
    $or: [{ email }, { username }]
  });


  if (!user) {
    throw new ApiError(401, "User does not exist");
  }

  const passwordValid = await user.isPasswordCorrect(password);

  if (!passwordValid) {
    throw new ApiError(402, "Your password is incorrect");
  }
  const { accessToken, refreshToken } = await generateAccessAndRefereshTokens(user._id);


  console.log('Access Token:', accessToken);
  console.log('Refresh Token:', refreshToken);





  const loggedInUser = await User.findById(user._id).select("-password -refreshToken");
  console.log(loggedInUser);



  const options = {
    httpOnly: true,
    secure: true
  };
  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          user: loggedInUser,
          accessToken,
          refreshToken
        },
        "User logged in successfully"
      )
    );


})


const Logout = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $unset: {
        refreshToken: 1
      }
    },
    {
      new: true
    }
  )
  const options = {
    httpOnly: true,
    secure: true
  }

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "user is logout"))

})

const test = asyncHandler(async (req, res) => {
  res.send("protect ")
})


const updatedUser=asyncHandler(async (req, res) => {
  const { userId } = req.params
  if (!userId) {
    throw new ApiError(400, "userId is required")
  }

  const updatedUser = await User.findByIdAndUpdate(userId, req.body, {
    new: true,
    runValidators: true
  })
  if (!updatedUser) {
    throw new ApiError(400, "user not found")
  }
  console.log(updatedUser);
  
  return res.status(200).json(
    new ApiResponse(200, updatedUser, "user updated successfully")
  )
})



export {
  Register,
  Login,
  Logout,
  generateAccessAndRefereshTokens,
  updatePasword,
  test,
 updatedUser
} 