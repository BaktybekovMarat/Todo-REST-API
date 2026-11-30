import "dotenv/config";
import express from "express";
import router from "./routes/index.js";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";
import { dataBaseConnect, isDBHealthy, closeDB } from "./config/database.js";
import type { Server } from "node:http";
const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(helmet());
app.use(cors({ origin: "http://localhost:5173" }));
app.use(morgan("dev"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);
app.get("/", (_req, res) => {
  res.status(200).json({
    name: "Todo REST API",
    version: "1.0.0",
    links: {
      todos: "/api/todos",
      health: "/api/health",
      DBhealth: "/health",
    },
  });
});
app.get("/health", (_req, res) => {
  const isDBhealthy = isDBHealthy();
  if (!isDBhealthy) {
    res.status(503).json({ status: "error", dataBase: "disconnected" });
    return;
  }
  res.status(200).json({ status: true, dataBase: "connected" });
});

let server: Server | undefined;
let isShuttingDown = false;

async function shutdown(signal: string): Promise<void> {
  if (isShuttingDown === true) return;

  isShuttingDown = true;

  console.log(`${signal} received, shutting down...`);
  const currentServer = server;
  try {
    if (currentServer) {
      //если сервер есть
      await new Promise<void>((resolve, reject) => {
        currentServer.close((err) => {
          if (err) {
            reject(err); //если сервер завершиться с ошибка Reject
            return;
          }
          resolve(); //если успешно Resolve
        });
      });
    }
  } finally {
    //в любом случаем отключаемся от базы данных
    await closeDB();
  }
  process.exitCode = 0; //ОП сообщает об успешном завершении процесса
}

process.on("SIGINT", () => {
  // Обрабатываем сигнал Ctrl + C
  void shutdown("SIGINT").catch((err: unknown) => {
    // Обрабатываем ошибку завершения приложения
    console.error("Shutdown failed:", err); //перехватывает ошибку из функции Shutdown и выводит ошибку
    // Устанавливаем код неуспешного завершения процесса
    process.exitCode = 1;
  });
});

process.on("SIGTERM", () => {
  //точно также c SIGINT, но, при команде kill PID, остановке Docker-контейнера или завершении приложения системой
  void shutdown("SIGTERM").catch((err) => {
    console.error("Shutdown failed:", err);
    process.exitCode = 1;
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

async function start(): Promise<void> {
  await dataBaseConnect();

  await new Promise<void>((resolve, reject) => {
    server = app.listen(PORT, (err) => {
      if (err) {
        reject(err);
        return;
      }
      resolve();
    });
  });

  console.log(`Server: http://localhost:${PORT}`);
}

void start().catch(async (err: unknown) => {
  console.error("StartUp is failed:", err);
  process.exitCode = 1;

  try {
    await closeDB();
  } catch (dbErr) {
    console.error("Database cleanup failed:", dbErr);
  }
});
