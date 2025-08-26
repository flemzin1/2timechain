import express from "express";
import pkg from "pg";
import { Sequelize, DataTypes } from "sequelize";
import dotenv from "dotenv";
import cors from "cors";


// Load environment variables
dotenv.config();

// Initialize Express
const app = express();

// Load cors
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // For form data

// Database setup
const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
    host: process.env.DB_HOST,
    dialect: "postgres",
    logging: false,
});

// connect database
async function connectDB() {
    try {
        await sequelize.authenticate();
        console.log(" Database connected...");
    } catch (error) {
        console.error(" Database connection error:", error.message);
        process.exit(1);
    }
}
connectDB();

// Models
const User = sequelize.define("profileUsers", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    username: { type: DataTypes.STRING, allowNull: false, unique: true },
    email: { type: DataTypes.TEXT, allowNull: false, unique: true },
    address: { type: DataTypes.TEXT, allowNull: false, unique: true },
    createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { timestamps: false, freezeTableName: true });


// Sync database
sequelize.sync();

// first time username and email registration
app.post("/api/regis", async (req, res) => {
    const { username, email, address } = req.body;

    if (!username || !email || !address) {
        return res.status(400).json({
            message: "All Field Are Required!"
        });
    }

    try {
        const existingUser = await User.findOne({ where: { username } });
        const existingEmail = await User.findOne({ where: { email } });

        if (existingUser && existingEmail) {
            return res.status(400).json({
                message: "Username and Email already exist!\nTry different ones."
            });
        }

        if (existingUser) {
            return res.status(400).json({
                message: "Username already exists!\nTry another one."
            });
        }

        if (existingEmail) {
            return res.status(400).json({
                message: "Email already exists!\nTry another one."
            });
        }

        const userData = {
            name: username,
            username,
            email,
            address,
        };

        await User.create(userData);
        return res.status(201).json({
            message: "Congratulations.",
        });
    } catch (error) {
        console.error("Error processing request:", error);
        res.status(500).json({ message: "Failed to Register Details.", error: error.message });
    }
})

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running at ${PORT}`);
});