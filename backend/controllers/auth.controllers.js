import { generateTokenAndSetCookie } from "../lib/utils/generateToken.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";

export const signup = async (req, res) => {
    try {
        const { fullName, username, email, password } = req.body;

        const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!isEmailValid.test(email)) {
            return res.status(400).json({ message: "Invalid email format" })
        }

        const userExists = await User.findOne({ username });
        if (userExists) {
            return res.status(400).json({ success: false, message: "Username already taken" })
        }

        const emailExists = await User.findOne({ email });
        if (emailExists) {
            return res.status(400).json({ success: false, message: "Email already in use" })
        }

        if (!password || password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters"
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            fullName,
            username,
            email,
            password: hashedPassword,
        });

        if (newUser) {
            generateTokenAndSetCookie(newUser._id, res);
            await newUser.save();
            res.status(201).json({
                success: true,
                message: "Account created successfully",
                data: {
                    id: newUser._id,
                    fullName: newUser.fullName,
                    username: newUser.username,
                    email: newUser.email,
                    profileImg: newUser.profileImg,
                    coverImg: newUser.coverImg
                }
            });
        } else {
            res.status(400).json({ success: false, message: "Invalid user data" });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}
export const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        const user = await User.findOne({ username });
        const isPasswordCorrect = await bcrypt.compare(password, user?.password || "");

        if (!user || !isPasswordCorrect) {
            return res.status(400).json({
                success: false,
                message: "Invalid username or password"
            })
        }

        generateTokenAndSetCookie(user._id, res);

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                id: user._id,
                fullName: user.fullName,
                username: user.username,
                email: user.email,
                profileImg: user.profileImg,
                coverImg: user.coverImg
            }
        })

    } catch (error) {
        console.error("Error in the Login Controller ", error.message)
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}
export const logout = async (req, res) => {
    try {
        res.cookie("jwt", "", {
            maxAge: 0,
            httpOnly: true,
            sameSite: "strict",
            secure: process.env.NODE_ENV !== "development"
        });

        res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });

    } catch (error) {
        console.error("Error in logout controller", error.message);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const getMe = async (req, res) => {
    try{
        const user = await User.findById(req.user._id);
        res.status(200).json({success: true, data: user});
    }catch(error){
        console.log("Error in getMe Controller, ", error.message);
        return res.status(500).json({success: false, message: "Internal server error"})
    }
}