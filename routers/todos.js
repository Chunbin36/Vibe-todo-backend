/**
 * 할일(Todo) REST API 라우터.
 * index.js에서 /api/todos 또는 /todos 에 마운트되므로
 * 여기서의 "/" 는 실제 URL 기준 /api/todos , /todos 이고
 * "/:id" 는 .../api/todos/:id 형태가 된다.
 */

const express = require("express");
const mongoose = require("mongoose");
const Todo = require("../models/Todo");

const router = express.Router();

// GET …/todos — DB에 저장된 할일 목록 조회(최신순)
// res.json 대신 res.end로 JSON 문자열을 보내 ETag·304 분기를 피하고 캐시 헤더를 명시
router.get("/", async (_req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 }).lean();
    const body = JSON.stringify(todos);
    res.status(200);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, private"
    );
    res.setHeader("Pragma", "no-cache");
    res.end(body);
  } catch (err) {
    const errBody = JSON.stringify({ error: err.message });
    res.status(500);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(errBody);
  }
});

// POST …/todos — body { title } 로 새 할일 생성
router.post("/", async (req, res) => {
  try {
    const { title } = req.body;
    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "title이 필요합니다." });
    }
    const todo = await Todo.create({ title: title.trim() });
    res.status(201).json(todo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH/PUT …/todos/:id — 제목·완료 여부 부분 수정 (둘 다 같은 핸들러)
async function patchTodo(req, res) {
  try {
    const id = String(req.params.id || "").trim();
    const { title, completed } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "유효하지 않은 id입니다." });
    }

    const updates = {};
    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({ error: "title은 비어 있을 수 없습니다." });
      }
      updates.title = title.trim();
    }
    if (completed !== undefined) {
      let c = completed;
      if (typeof c === "string") {
        if (c === "true") c = true;
        else if (c === "false") c = false;
      }
      // 숫자 0/1 (일부 클라이언트·폼에서 전달)
      if (typeof c === "number") {
        if (c === 1) c = true;
        else if (c === 0) c = false;
      }
      if (typeof c !== "boolean") {
        return res.status(400).json({ error: "completed는 boolean이어야 합니다." });
      }
      updates.completed = c;
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "수정할 내용이 없습니다." });
    }

    const todo = await Todo.findByIdAndUpdate(id, updates, {
      new: true, // 수정된 문서를 반환
      runValidators: true, // 스키마 검증(title 등) 적용
    });
    if (!todo) {
      return res.status(404).json({ error: "할일을 찾을 수 없습니다." });
    }
    res.json(todo);
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ error: "유효하지 않은 id입니다." });
    }
    res.status(500).json({ error: err.message });
  }
}

router.patch("/:id", patchTodo);
router.put("/:id", patchTodo);

// DELETE …/todos/:id — 해당 id 할일 삭제
router.delete("/:id", async (req, res) => {
  try {
    const id = String(req.params.id || "").trim();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "유효하지 않은 id입니다." });
    }

    const todo = await Todo.findByIdAndDelete(id);
    if (!todo) {
      return res.status(404).json({ error: "할일을 찾을 수 없습니다." });
    }
    res.json({ message: "삭제되었습니다.", id: todo._id });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ error: "유효하지 않은 id입니다." });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
