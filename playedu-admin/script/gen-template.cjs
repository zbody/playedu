const XLSX = require("xlsx");
const path = require("path");

const headers = [
  "type", "title", "answer", "analysis", "score",
  "option1", "correct1", "option2", "correct2", "option3", "correct3",
  "option4", "correct4", "option5", "correct5", "option6", "correct6",
  "option7", "correct7", "option8", "correct8", "option9", "correct9",
  "option10", "correct10"
];

const exampleData = [
  {
    type: "single",
    title: "中国的首都是哪个城市？",
    answer: "A",
    analysis: "北京是中国的首都",
    score: "5",
    option1: "北京", correct1: "1",
    option2: "上海", correct2: "0",
    option3: "广州", correct3: "0",
    option4: "深圳", correct4: "0"
  },
  {
    type: "multiple",
    title: "以下哪些是水果？（多选）",
    answer: "A,B,C",
    analysis: "苹果、香蕉、橙子都是水果",
    score: "10",
    option1: "苹果", correct1: "1",
    option2: "香蕉", correct2: "1",
    option3: "橙子", correct3: "1",
    option4: "白菜", correct4: "0"
  },
  {
    type: "truefalse",
    title: "地球是圆的",
    answer: "A",
    analysis: "地球近似球体",
    score: "3",
    option1: "正确", correct1: "1",
    option2: "错误", correct2: "0"
  },
  {
    type: "fill",
    title: "1+1等于____",
    answer: "2",
    analysis: "基础算术题",
    score: "2"
  }
];

const wsData = [headers];
for (const row of exampleData) {
  const line = [];
  for (const h of headers) {
    line.push(row[h] || "");
  }
  wsData.push(line);
}

const ws = XLSX.utils.aoa_to_sheet(wsData);
ws["!cols"] = headers.map(h => ({ wch: h.startsWith("option") || h.startsWith("correct") ? 12 : 20 }));

const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, "题目导入模板");

const outPath = path.join(__dirname, "..", "public", "template", "题目批量导入模板.xlsx");
XLSX.writeFile(wb, outPath);
console.log("Template generated:", outPath);
