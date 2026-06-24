import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Card, Button, Radio, Checkbox, Input, Tag, Modal, Progress, message, Spin, Space
} from "antd";
import {
  ClockCircleOutlined, WarningOutlined, CheckCircleOutlined,
  ArrowLeftOutlined, ArrowRightOutlined, ExclamationCircleOutlined
} from "@ant-design/icons";
import { useSearchParams, useNavigate } from "react-router-dom";
import { exam } from "../../api";

const ExamAnswerPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const examId = Number(searchParams.get("exam_id"));
  const userId = Number(searchParams.get("user_id")) || 1;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [examData, setExamData] = useState<any>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [recordId, setRecordId] = useState<number>(0);
  const [screenSwitchCount, setScreenSwitchCount] = useState(0);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);
  const timerRef = useRef<any>(null);
  const autoSaveRef = useRef<any>(null);
  const submittingRef = useRef(false);
  const answersRef = useRef(answers);
  const submittedRef = useRef(submitted);
  const recordIdRef = useRef(recordId);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    submittedRef.current = submitted;
    recordIdRef.current = recordId;
  }, [submitted, recordId]);

  useEffect(() => {
    if (!examId) {
      message.error("缺少试卷ID");
      return;
    }
    startExam();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (autoSaveRef.current) clearInterval(autoSaveRef.current);
    };
  }, [examId]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && recordIdRef.current && !submittedRef.current) {
        exam.screenSwitch({ record_id: recordIdRef.current }).then((res: any) => {
          const count = res.data?.count || 0;
          setScreenSwitchCount(count);
          if (count >= 3) {
            Modal.warning({
              title: "切屏警告",
              content: "您已切屏 " + count + " 次，超过3次将自动交卷！",
              onOk: () => {
                if (count >= 3) handleSubmit();
              },
            });
          } else {
            Modal.warning({
              title: "切屏警告",
              content: "检测到您离开了考试页面，切屏 " + count + "/3 次，超过3次将自动交卷！",
            });
          }
        });
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  const startExam = async () => {
    try {
      const res: any = await exam.start({ exam_id: examId, user_id: userId });
      const data = res.data;
      setExamData(data);
      setRecordId(data.record_id);
      setAnswers(data.answers && data.answers !== "{}" ? JSON.parse(data.answers) : {});
      const startMs = new Date(data.started_at).getTime();
      const durationMs = data.duration * 60 * 1000;
      const elapsed = Date.now() - startMs;
      const remaining = Math.max(0, durationMs - elapsed);
      setTimeLeft(Math.ceil(remaining / 1000));
      setLoading(false);

      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      autoSaveRef.current = setInterval(() => {
        saveAnswers();
      }, 30000);
    } catch (e) {
      message.error("开始考试失败");
      setLoading(false);
    }
  };

  const saveAnswers = useCallback(() => {
    if (recordIdRef.current && !submittedRef.current) {
      exam.save({ record_id: recordIdRef.current, answers: JSON.stringify(answersRef.current) }).catch(() => {});
    }
  }, []);

  const handleAnswerChange = (questionId: number, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = useCallback(async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    if (timerRef.current) clearInterval(timerRef.current);
    if (autoSaveRef.current) clearInterval(autoSaveRef.current);

    try {
      const res: any = await exam.submit({
        record_id: recordIdRef.current,
        answers: JSON.stringify(answersRef.current),
      });
      setResult(res.data);
      setSubmitted(true);
      message.success("交卷成功");
    } catch (e) {
      message.error("交卷失败，请重试");
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, []);
  const handleSubmitRef = useRef(handleSubmit);
  handleSubmitRef.current = handleSubmit;

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <Spin size="large" tip="正在加载试卷..." />
      </div>
    );
  }

  if (submitted && result) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", background: "#f5f5f5" }}>
        <Card style={{ width: 500, textAlign: "center" }}>
          <CheckCircleOutlined style={{ fontSize: 64, color: result.is_passed ? "#52c41a" : "#ff4d4f" }} />
          <h2 style={{ marginTop: 16 }}>{result.is_passed ? "恭喜你通过考试！" : "很遗憾，未通过考试"}</h2>
          <p style={{ fontSize: 24, fontWeight: "bold" }}>
            得分：<span style={{ color: result.is_passed ? "#52c41a" : "#ff4d4f" }}>{result.score}</span> 分
          </p>
          <p>及格分：{result.pass_score} 分</p>
          <Space style={{ marginTop: 24 }}>
            <Button type="primary" onClick={() => navigate("/")}>返回首页</Button>
            {!result.is_passed && (
              <Button onClick={() => navigate("/exam/list")}>查看补考</Button>
            )}
          </Space>
        </Card>
      </div>
    );
  }

  const questions = examData?.questions || [];
  const current = questions[currentIdx];

  return (
    <div style={{ display: "flex", height: "100vh", background: "#f0f2f5" }}>
      {/* 左侧答题区 */}
      <div style={{ flex: 1, padding: 24, overflow: "auto" }}>
        <div style={{ background: "#fff", borderRadius: 8, padding: 24, marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ margin: 0 }}>{examData?.title}</h3>
            <Tag color={timeLeft < 300 ? "red" : "blue"} icon={<ClockCircleOutlined />} style={{ fontSize: 16, padding: "4px 12px" }}>
              {formatTime(timeLeft)}
            </Tag>
          </div>
          {screenSwitchCount > 0 && (
            <div style={{ color: "#ff4d4f", marginBottom: 8 }}>
              <WarningOutlined /> 切屏次数：{screenSwitchCount}/3
            </div>
          )}
        </div>

        {current && (
          <Card>
            <div style={{ marginBottom: 16 }}>
              <Tag color={
                current.type === "single" ? "blue" : current.type === "multiple" ? "green" :
                current.type === "truefalse" ? "orange" : "purple"
              }>
                {current.type === "single" ? "单选题" : current.type === "multiple" ? "多选题" :
                 current.type === "truefalse" ? "判断题" : "填空题"}
              </Tag>
              <span style={{ color: "#999", marginLeft: 8 }}>{current.score}分</span>
            </div>
            <div style={{ fontSize: 16, lineHeight: 1.8, marginBottom: 24 }}>
              <strong>{currentIdx + 1}.</strong> {current.title}
            </div>

            {/* 选择题选项 */}
            {(current.type === "single" || current.type === "multiple") && current.options && (
              <div>
                {current.type === "single" ? (
                  <Radio.Group
                    value={answers[current.id]}
                    onChange={(e) => handleAnswerChange(current.id, e.target.value)}
                  >
                    <Space direction="vertical" style={{ width: "100%" }}>
                      {current.options.map((opt: any) => (
                        <Radio key={opt.label} value={opt.label} style={{ display: "block", padding: "8px 12px", border: "1px solid #d9d9d9", borderRadius: 6, marginBottom: 8 }}>
                          <strong>{opt.label}.</strong> {opt.content}
                        </Radio>
                      ))}
                    </Space>
                  </Radio.Group>
                ) : (
                  <Checkbox.Group
                    value={answers[current.id] ? answers[current.id].split(",") : []}
                    onChange={(vals: any) => handleAnswerChange(current.id, vals.join(","))}
                  >
                    <Space direction="vertical" style={{ width: "100%" }}>
                      {current.options.map((opt: any) => (
                        <Checkbox key={opt.label} value={opt.label} style={{ display: "block", padding: "8px 12px", border: "1px solid #d9d9d9", borderRadius: 6, marginBottom: 8 }}>
                          <strong>{opt.label}.</strong> {opt.content}
                        </Checkbox>
                      ))}
                    </Space>
                  </Checkbox.Group>
                )}
              </div>
            )}

            {/* 判断题 */}
            {current.type === "truefalse" && (
              <Radio.Group
                value={answers[current.id]}
                onChange={(e) => handleAnswerChange(current.id, e.target.value)}
              >
                <Space>
                  <Radio value="A" style={{ padding: "8px 24px", border: "1px solid #d9d9d9", borderRadius: 6 }}>正确</Radio>
                  <Radio value="B" style={{ padding: "8px 24px", border: "1px solid #d9d9d9", borderRadius: 6 }}>错误</Radio>
                </Space>
              </Radio.Group>
            )}

            {/* 填空题 */}
            {current.type === "fill" && (
              <Input
                value={answers[current.id] || ""}
                onChange={(e) => handleAnswerChange(current.id, e.target.value)}
                placeholder="请输入答案"
                style={{ maxWidth: 400 }}
              />
            )}

            {/* 导航按钮 */}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 32 }}>
              <Button
                icon={<ArrowLeftOutlined />}
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx(currentIdx - 1)}
              >
                上一题
              </Button>
              <Space>
                {currentIdx < questions.length - 1 ? (
                  <Button type="primary" onClick={() => setCurrentIdx(currentIdx + 1)}>
                    下一题 <ArrowRightOutlined />
                  </Button>
                ) : (
                  <Button type="primary" danger onClick={() => setShowSubmitConfirm(true)}>
                    交卷
                  </Button>
                )}
              </Space>
            </div>
          </Card>
        )}
      </div>

      {/* 右侧答题卡 */}
      <div style={{ width: 280, padding: 24, background: "#fff", borderLeft: "1px solid #f0f0f0" }}>
        <h4>答题卡</h4>
        <div style={{ marginBottom: 16 }}>
          <div style={{ color: "#999", fontSize: 12 }}>
            已答 {Object.keys(answers).filter(k => answers[k]).length}/{questions.length} 题
          </div>
          <Progress
            percent={questions.length > 0 ? Math.round(Object.keys(answers).filter(k => answers[k]).length * 100 / questions.length) : 0}
            size="small"
          />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {questions.map((q: any, idx: number) => {
            const answered = answers[q.id] && answers[q.id] !== "";
            const isCurrent = idx === currentIdx;
            return (
              <div
                key={q.id}
                onClick={() => setCurrentIdx(idx)}
                style={{
                  width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
                  borderRadius: 4, cursor: "pointer", fontSize: 14, fontWeight: "bold",
                  background: isCurrent ? "#1890ff" : answered ? "#52c41a" : "#f0f0f0",
                  color: isCurrent || answered ? "#fff" : "#666",
                  border: isCurrent ? "2px solid #1890ff" : "1px solid transparent",
                }}
              >
                {idx + 1}
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 24 }}>
          <Button type="primary" danger block onClick={() => setShowSubmitConfirm(true)}>
            交卷
          </Button>
        </div>
      </div>

      {/* 交卷确认弹窗 */}
      <Modal
        title="确认交卷"
        open={showSubmitConfirm}
        onOk={handleSubmit}
        onCancel={() => setShowSubmitConfirm(false)}
        okText="确认交卷"
        cancelText="继续答题"
        confirmLoading={submitting}
      >
        <ExclamationCircleOutlined style={{ color: "#faad14", fontSize: 24, marginRight: 8 }} />
        <span>
          确认要交卷吗？{Object.keys(answers).filter(k => answers[k]).length < questions.length &&
            <span style={{ color: "#ff4d4f" }}>还有 {questions.length - Object.keys(answers).filter(k => answers[k]).length} 题未作答</span>
          }
        </span>
      </Modal>
    </div>
  );
};

export default ExamAnswerPage;
