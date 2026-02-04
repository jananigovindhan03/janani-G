const express = require("express");
const path = require("path");
const cors = require("cors");
const multer = require("multer");
const { spawn } = require("child_process");
const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// File upload setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "backend/static"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Default route
app.get("/", (req, res) => {
  res.send("✅ SafeGram Backend Running Successfully!");
});

// ML detection route
app.post("/api/detect", upload.single("image"), (req, res) => {
  const imagePath = path.join(__dirname, "static", req.file.filename);
  
  // Run Python script (app.py)
  const pythonProcess = spawn("python", ["backend/app.py", imagePath]);

  let result = "";
  pythonProcess.stdout.on("data", (data) => {
    result += data.toString();
  });

  pythonProcess.on("close", () => {
    res.json({ message: result.trim() });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});

















