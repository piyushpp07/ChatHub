import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import http from "http";

const app = express();
const server = http.createServer(app);

const routes = {
  "/api/auth": "http://auth-backend:8081/auth",
  "/api/users": "http://auth-backend:8081/users",
  "/api/msgs": "http://backend:8080/msgs",
  "/socket.io": "http://backend:8080/socket.io",
};

for (const route in routes) {
  const target = routes[route];
  app.use(
    route,
    createProxyMiddleware({
      target,
      changeOrigin: true,
      ws: true, // enable websocket proxying
    })
  );
}

const PORT = 8083;

server.listen(PORT, () => {
  console.log(`api gateway started listening on port : ${PORT}`);
});
