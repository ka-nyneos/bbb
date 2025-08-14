// orchestrator.js
require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const { exec } = require("child_process");
const app = express();
const port = process.env.PORT || 4000;

app.use(bodyParser.json());


app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await pool.query(
      `
      SELECT 
        u.id AS user_id,
        u.employee_name,
        u.email,
        u.status AS user_status,
        r.id AS role_id,
        r.name AS role_name,
        r.rolecode,
        r.status AS role_status
      FROM users u
      LEFT JOIN user_roles ur ON u.id = ur.user_id
      LEFT JOIN roles r ON ur.role_id = r.id
      WHERE u.email = $1 AND u.password = $2
      `,
      [email, password]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const user = result.rows[0];

    // generate unique instance name
    const instanceName = `user-backend-${user.user_id}-${Date.now()}`;
    const port = 5000 + user.user_id; // example port

    // deploy backend instance (docker / railway API)
    const cmd = `
      docker run -d --name ${instanceName} -e ENV_USER_ID=${user.user_id} -p ${port}:3143 user-backend
    `;

    require("child_process").exec(cmd, (err, stdout, stderr) => {
      if (err) {
        console.error("Error launching instance:", err);
        return res.status(500).json({ error: "Failed to deploy instance" });
      }
      const instanceUrl = `http://localhost:${port}`;
      res.json({ instanceUrl });
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});


app.listen(port, () => console.log(`🚀 Orchestrator running on port ${port}`));
