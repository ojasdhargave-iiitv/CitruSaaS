import 'dotenv/config';
import { createServer } from "node:http";
import app from "./app.js";
import { attachTerminalServer } from "./services/terminalService.js";

const PORT = process.env.PORT || 5000;

// One HTTP server serves both the REST API and the terminal WebSocket
// (/ws/terminal), so no extra port is needed.
const server = createServer(app);
attachTerminalServer(server);

server.listen(PORT, () => {
  console.log(`Server running on port: http://localhost:${PORT}`);
});
