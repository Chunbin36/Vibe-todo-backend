/**
 * todoSchema를 이용해 Mongoose 모델을 등록한다.
 * 다른 파일에서는 이 모델로 DB에 CRUD한다 (컬렉션 이름은 기본적으로 "todos").
 */

const mongoose = require("mongoose");
const todoSchema = require("./todoSchema");

module.exports = mongoose.model("Todo", todoSchema);
