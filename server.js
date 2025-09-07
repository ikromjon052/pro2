import { WebSocketServer, WebSocket } from "ws";

const wss = new WebSocketServer({ port: 3000 });
let players = {};

wss.on("connection", (ws) => {
  const id = Date.now().toString();
  players[id] = { x: 0, y: 0.9, z: 0 };
  ws.id = id; // ws obyektiga id qo‘shib qo‘yish

  // yangi o‘yinchiga mavjud o‘yinchilarni yuborish
  ws.send(JSON.stringify({ type: "init", myId: id, players }));

  // hammaga yangi o‘yinchi haqida xabar berish
  broadcast({ type: "newPlayer", id, pos: players[id] }, ws);

  // xabarlarni qabul qilish
  ws.on("message", (msg) => {
    const data = JSON.parse(msg);
    if (data.type === "move") {
      players[id] = data.pos; // o‘yinchining pozitsiyasini saqlash
      broadcast(
        {
          type: "move",
          id: ws.id,
          pos: data.pos,
          yaw: data.yaw,
          
        },
        ws
      );
    }
  });

  ws.on("close", () => {
    delete players[id];
    broadcast({ type: "removePlayer", id });
  });
});

function broadcast(msg, exclude) {
  const json = JSON.stringify(msg);
  wss.clients.forEach((client) => {
    if (client !== exclude && client.readyState === WebSocket.OPEN) {
      client.send(json);
    }
  });
}

console.log("Server 3000-portda ishlayapti 🚀");
