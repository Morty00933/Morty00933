const {readFileSync}=require("node:fs");
const {join}=require("node:path");
const {runInNewContext}=require("node:vm");
const assert=require("node:assert/strict");
const test=require("node:test");
const compare=runInNewContext(readFileSync(join(__dirname,"../docs/kaggle.js"),"utf8")+";compareCalibration");
test("Brier scores match the Python example for both outcomes",()=>{
  for (const [outcome,expected] of [[1,[.09667,.08204,.12712,.07120]],[0,[.29667,.30624,.27987,.31383]]]) {
    assert.deepEqual(Array.from(compare(.8,outcome), r=>Number(r.score.toFixed(5))),expected);
  }
  assert.equal(compare(.99,1)[2].prob,.9);
});
