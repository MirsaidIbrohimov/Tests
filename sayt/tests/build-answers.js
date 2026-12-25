// data.js dagi to'g'ri javoblardan answers.php ni yasaydi. Ishga tushirish: node tests/build-answers.js
const fs = require('fs'), path = require('path');
const { QUIZZES, qid } = require('../data.js');
const php = "<?php // Avtomatik yaratilgan: node tests/build-answers.js\nreturn " +
  "[" + QUIZZES.map(q => `'${qid(q)}'=>${q.a}`).join(',') + "];\n";
if (require.main === module) fs.writeFileSync(path.join(__dirname, '../answers.php'), php);
module.exports = php;
