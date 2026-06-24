import React, { useState, useEffect, useRef, useCallback } from "react";
import { Radio, Checkbox, Input, Button, Tag, Dialog, Toast, NavBar } from "antd-mobile";
import { useSearchParams, useNavigate } from "react-router-dom";
import { exam } from "../../api";

const labelMap: Record<string, string> = {
  single: "单选", multiple: "多选", truefalse: "判断", fill: "填空",
};

const ExamAnswerH5Page = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const examId = Number(searchParams.get("exam_id"));
  const userId = Number(searchParams.get("user_id")) || 1;

  const [loading, setLoading] = useState(true);
  const [examData, setExamData] = useState<any>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [recordId, setRecordId] = useState<number>(0);
  const [screenSwitchCount, setScreenSwitchCount] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [showCard, setShowCard] = useState(false);
  const timerRef = useRef<any>(null);
  const autoSaveRef = useRef<any>(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!examId) return;
    startExam();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (autoSaveRef.current) clearInterval(autoSaveRef.current);
    };
  }, [examId]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && recordId && !submitted) {
        exam.screenSwitch({ record_id: recordId }).then((res: any) => {
          const count = res.data?.count || 0;
          setScreenSwitchCount(count);
          Dialog.alert({
            content: "检测到切屏行为（" + count + "/3次），超过3次将自动交卷",
            confirmText: "知道了",
          });
          if (count >= 3) handleSubmit();
        });
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [recordId, submitted]);

  const startExam = async () => {
    try {
      const res: any = await exam.start({ exam_id: examId, user_id: userId });
      const data = res.data;
      setExamData(data);
      setRecordId(data.record_id);
      setAnswers(data.answers && data.answers !== "{}" ? JSON.parse(data.answers) : {});
      const startMs = new Date(data.started_at).getTime();
      const remaining = Math.max(0, data.duration * 60 * 1000 - (Date.now() - startMs));
      setTimeLeft(Math.ceil(remaining / 1000));
      setLoading(false);
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) { clearInterval(timerRef.current); handleSubmit(); return 0; }
          return prev - 1;
        });
      }, 1000);
      autoSaveRef.current = setInterval(() => saveAnswers(), 30000);
    } catch (e) { Toast.show({ content: "加载失败" }); setLoading(false); }
  };

  const saveAnswers = useCallback(() => {
    if (recordId && !submitted) {
      exam.save({ record_id: recordId, answers: JSON.stringify(answers) }).catch(() => {});
    }
  }, [recordId, answers, submitted]);

  const handleAnswerChange = (questionId: number, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    if (timerRef.current) clearInterval(timerRef.current);
    if (autoSaveRef.current) clearInterval(autoSaveRef.current);
    try {
      const res: any = await exam.submit({ record_id: recordId, answers: JSON.stringify(answers) });
      setResult(res.data); setSubmitted(true);
      Toast.show({ content: "交卷成功", icon: "success" });
    } catch (e) { Toast.show({ content: "交卷失败" }); submittingRef.current = false; }
  };

  const formatTime = (s: number) => {
    if (s <= 0) return "00:00:00";
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return h + ":" + String(m).padStart(2, "0") + ":" + String(sec).padStart(2, "0");
  };

  if (loading) return <div style={{ padding: 48, textAlign: "center" }}>加载中...</div>;

  if (submitted && result) {
    return (
      <div style={{ padding: 24, textAlign: "center", paddingTop: 80 }}>
        <div style={{ fontSize: 48, color: result.is_passed ? "#00b578" : "#ff3141" }}>
          {result.is_passed ? "✓" : "✗"}
        </div>
        <h2>{result.is_passed ? "恭喜通过" : "未通过"}</h2>
        <p style={{ fontSize: 32, fontWeight: "bold" }}>{result.score} 分</p>
        <p>及格分：{result.pass_score} 分</p>
        <Button color="primary" block style={{ marginTop: 24 }} onClick={() => navigate("/exam")}>返回考试列表</Button>
      </div>
    );
  }

  const questions = examData?.questions || [];
  const current = questions[currentIdx];
  const answeredCount = Object.keys(answers).filter(k => answers[k]).length;

  return (
    <div style={{ minHeight: "100vh", background: "#f5f5f5" }}>
      <NavBar onBack={() => { Dialog.confirm({ content: "确定退出考试？", onConfirm: () => navigate("/exam") }); }}>
        <span style={{ fontSize: 14 }}>{examData?.title}</span>
      </NavBar>

      <div style={{ background: "#fff", padding: "8px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Tag color={timeLeft < 300 ? "danger" : "primary"} fill="outline">{formatTime(timeLeft)}</Tag>
        <span style={{ fontSize: 12, color: "#999" }}>{answeredCount}/{questions.length} 已答</span>
        <Button size="mini" onClick={() => setShowCard(true)}>答题卡</Button>
      </div>

      {current && (
        <div style={{ padding: 16 }}>
          <div style={{ marginBottom: 12 }}>
            <Tag color="primary" fill="outline" style={{ marginRight: 8 }}>
              {labelMap[current.type] || current.type}
            </Tag>
            <span style={{ color: "#999", fontSize: 12 }}>{current.score}分</span>
          </div>
          <div style={{ fontSize: 16, lineHeight: 1.8, marginBottom: 20 }}>
            {currentIdx + 1}. {current.title}
          </div>

          {(current.type === "single" || current.type === "multiple") && current.options && (
            <div>
              {current.type === "single" ? (
                <Radio.Group
                  value={answers[current.id]}
                  onChange={(val) => handleAnswerChange(current.id, val as string)}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {current.options.map((opt: any) => (
                      <Radio key={opt.label} value={opt.label} block>
                        {opt.label}. {opt.content}
                      </Radio>
                    ))}
                  </div>
                </Radio.Group>
              ) : (
                <Checkbox.Group
                  value={answers[current.id] ? answers[current.id].split(",") : []}
                  onChange={(vals) => handleAnswerChange(current.id, (vals as string[]).join(","))}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {current.options.map((opt: any) => (
                      <Checkbox key={opt.label} value={opt.label} block>
                        {opt.label}. {opt.content}
                      </Checkbox>
                    ))}
                  </div>
                </Checkbox.Group>
              )}
            </div>
          )}

          {current.type === "truefalse" && (
            <Radio.Group value={answers[current.id]} onChange={(val) => handleAnswerChange(current.id, val as string)}>
              <div style={{ display: "flex", gap: 12 }}>
                <Radio value="A" block>正确</Radio>
                <Radio value="B" block>错误</Radio>
              </div>
            </Radio.Group>
          )}

          {current.type === "fill" && (
            <Input
              value={answers[current.id] || ""}
              onChange={(val) => handleAnswerChange(current.id, val)}
              placeholder="请输入答案"
            />
          )}

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24 }}>
            <Button disabled={currentIdx === 0} onClick={() => setCurrentIdx(currentIdx - 1)} color="default">上一题</Button>
            {currentIdx < questions.length - 1 ? (
              <Button color="primary" onClick={() => setCurrentIdx(currentIdx + 1)}>下一题</Button>
            ) : (
              <Button color="danger" onClick={() => { Dialog.confirm({ content: "确认交卷？", onConfirm: handleSubmit }); }}>交卷</Button>
            )}
          </div>
        </div>
      )}

      {showCard && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", zIndex: 100 }}
          onClick={() => setShowCard(false)}>
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "#fff", borderRadius: "16px 16px 0 0", padding: 16 }}
            onClick={(e) => e.stopPropagation()}>
            <h4 style={{ textAlign: "center" }}>答题卡</h4>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginBottom: 16 }}>
              {questions.map((q: any, idx: number) => (
                <div key={q.id}
                  onClick={() => { setCurrentIdx(idx); setShowCard(false); }}
                  style={{
                    width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center",
                    borderRadius: 8, fontSize: 14,
                    background: idx === currentIdx ? "#1677ff" : answers[q.id] ? "#00b578" : "#f5f5f5",
                    color: idx === currentIdx || answers[q.id] ? "#fff" : "#333",
                  }}>
                  {idx + 1}
                </div>
              ))}
            </div>
            <Button color="danger" block onClick={() => { Dialog.confirm({ content: "确认交卷？", onConfirm: handleSubmit }); }}>交卷</Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamAnswerH5Page;
