require("dotenv").config();
const express = require("express");
const cors = require("cors");
const logger = require("./middleware/logger");
const { pool } = require("./db.js");
const userRoutes = require("./routes/user");
const roleRoutes = require("./routes/role");
const permissionRoutes = require("./routes/permission");
const debugRoutes = require("./routes/debug");
const authRoutes = require("./routes/auth");
const rolesRouter = require("./routes/role");
const entityRoutes = require("./routes/entity");
const exposureUploadRoutes = require("./routes/exposureUpload");
const exposureBucketingRoutes = require("./routes/exposureBucketing");
const sessionChecker = require("./middleware/sessionChecker");
const hedgingProposalRoutes = require("./routes/hedgingProposal");
const forwards = require("./routes/forwardBookings");
const forwardDashRoutes = require("./routes/forwardDash");
const settelementRoutes = require("./routes/settelement");

// --- Global Session Setup ---
const globalSession = require("./globalSession"); // Use the new Map-based per-user session

const app = express();
const port = process.env.PORT || 3143;

app.use(cors());
app.use(express.json());
app.use(logger);

// --- Routes ---
app.get("/", sessionChecker, (req, res) => {
  res.send("Server is running");
});

app.use("/api/users", userRoutes);
app.use("/api/forwards", forwards);
app.use("/roles", rolesRouter);
app.use("/api/roles", roleRoutes);
app.use("/api/permissions", permissionRoutes);
app.use("/api/debug", debugRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/entity", entityRoutes);
app.use("/api/exposureUpload", exposureUploadRoutes);
app.use("/api/exposureBucketing", exposureBucketingRoutes);
app.use("/api/hedgingProposal", hedgingProposalRoutes);
app.use("/api/forwardDash", forwardDashRoutes);
app.use("/api/settlement", settelementRoutes);

// --- Version Endpoint ---
app.get("/api/version", (req, res) => {
  res.json({ version: globalSession.Versions[0] });
});

// --- Session Helper Endpoints ---
// Get all sessions for a user
app.get("/api/getsessions/:userId", (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    if (isNaN(userId)) {
      return res.status(400).json({ success: false, error: "Invalid user ID format" });
    }

    const sessions = globalSession.getUserSessions(userId);
    if (!sessions.length) {
      return res.status(404).json({ success: false, error: "No sessions found for this user" });
    }

    res.json({ success: true, sessions });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get current session for a user
app.get("/api/getuserdetails/:userId", (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    if (isNaN(userId)) {
      return res.status(400).json({ success: false, error: "Invalid user ID format" });
    }

    const currentSession = globalSession.getCurrentSession(userId);
    if (!currentSession) {
      return res.status(404).json({ success: false, error: "No active session found for this user" });
    }

    res.json({ success: true, session: currentSession });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- Error Handler ---
app.use((err, req, res, next) => {
  console.error("[ERROR]", err.stack || err.message);
  res.status(500).json({ success: false, error: "Internal server error" });
});

// --- Start Server ---
app.listen(port, () => {
  console.log(`🚀 Backend service running on port ${port}`);
});
