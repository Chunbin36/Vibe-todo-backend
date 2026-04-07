/**
 * MongoDB 컬렉션에 매핑되는 할일 문서의 필드 정의(스키마).
 * Mongoose가 검증·기본값·타임스탬프를 처리한다.
 */

const mongoose = require("mongoose");

const todoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true, // 앞뒤 공백 제거
    },
    completed: {
      type: Boolean,
      default: false, // 새 할일은 미완료로 시작
    },
  },
  {
    timestamps: true, // createdAt, updatedAt 자동 생성·갱신
  }
);

module.exports = todoSchema;
