/**
 * 애플리케이션 진입점: HTTP 서버를 띄우고 MongoDB에 연결한 뒤,
 * CORS·JSON 파싱·할일 API 라우터를 Express 앱에 등록한다.
 */

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const todosRouter = require("./routers/todos");
require("dotenv").config();

const PORT = process.env.PORT || 5000;
// 환경변수 MONGODB_URI가 있으면 사용하고, 없으면 로컬 MongoDB 기본 주소
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/todo-backend";

const app = express();
// 응답에 ETag를 붙이지 않음 → 조건부 GET(304 Not Modified) 유발을 줄임
app.disable("etag");

// 기본 CORS 설정(모든 Origin 허용)
app.use(cors());
// 요청 본문이 JSON일 때 req.body로 파싱
app.use(express.json());

// 할일 API 경로에 캐시 비허용 헤더(브라우저가 오래된 목록을 쓰지 않도록)
app.use((req, res, next) => {
  if (req.path.startsWith("/api") || req.path.startsWith("/todos")) {
    res.set("Cache-Control", "no-store");
  }
  next();
});

// 헬스 체크용(서버 살아 있음 확인)
app.get("/", (_req, res) => {
  res.send("OK");
});

// 할일 CRUD는 동일 라우터를 두 경로에 마운트 (/api/todos 와 /todos 모두 동일 동작)
app.use("/api/todos", todosRouter);
app.use("/todos", todosRouter);

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log("연결성공");

  app.listen(PORT, () => {
    console.log(`서버가 포트 ${PORT}에서 실행 중입니다.`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
