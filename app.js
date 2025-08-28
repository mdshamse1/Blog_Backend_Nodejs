const express = require("express")
const bodyParser = require("body-parser")
const dotenv = require("dotenv")
const morgan = require("morgan")
const cors = require("cors")
const path = require("path")

dotenv.config();
const connectMongodb = require("./init/mongodb")
const {errorHandler} = require("./middlewares")
const notfound = require("./controller/notfound")

// init app 
const app = express()

// connect mongodb database 
connectMongodb();

// Simple CORS setup - allows all origins (development only)
app.use(cors());

// Manual CORS headers as backup
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
    } else {
        next();
    }
});

// third party middleware 
app.use(express.json({limit:"500mb"}));
app.use(bodyParser.urlencoded({limit:"500mb", extended:true}));
app.use(morgan("dev"))

// Serve static files (images)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// DEBUG: Load routes one by one to identify the problematic one
console.log("Loading auth route...");
try {
    const {authRoute} = require("./routes");
    app.use("/api/v1/auth", authRoute);
    console.log("✅ Auth route loaded successfully");
} catch (error) {
    console.error("❌ Error loading auth route:", error.message);
    process.exit(1);
}

console.log("Loading category route...");
try {
    const {categoryRoute} = require("./routes");
    app.use("/api/v1/category", categoryRoute);
    console.log("Category route loaded successfully");
} catch (error) {
    console.error("Error loading category route:", error.message);
    process.exit(1);
}

console.log("Loading post route...");
try {
    const {postRoute} = require("./routes");
    app.use("/api/v1/posts", postRoute);
    console.log("Post route loaded successfully");
} catch (error) {
    console.error("Error loading post route:", error.message);
    process.exit(1);
}

console.log("Loading notfound route...");
try {
    // not found route - alternative approach
    app.use((req, res, next) => {
        notfound(req, res, next);
    });
    console.log("Notfound route loaded successfully");
} catch (error) {
    console.error("Error loading notfound route:", error.message);
    process.exit(1);
}

console.log("Loading error handler...");
try {
    // error errorHandler middleware 
    app.use(errorHandler);
    console.log("Error handler loaded successfully");
} catch (error) {
    console.error("Error loading error handler:", error.message);
    process.exit(1);
}

module.exports = app;