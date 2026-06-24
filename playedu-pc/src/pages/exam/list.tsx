import { useEffect, useState } from "react";
import { Row, Col, Card, Button, Tag, Spin, Empty } from "antd";
import { CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { exam } from "../../api/index";
import styles from "./index.module.scss";

const ExamListPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [exams, setExams] = useState<any[]>([]);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = () => {
    setLoading(true);
    exam.list().then((res: any) => {
      setExams(res.data.data);
      setLoading(false);
    });
  };

  const handleStart = (examId: number) => {
    navigate("/exam/answer?exam_id=" + examId);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>在线考试</h2>
      </div>
      <Spin spinning={loading}>
        {exams.length === 0 ? (
          <Empty description="暂无可用考试" />
        ) : (
          <Row gutter={[16, 16]}>
            {exams.map((exam: any) => (
              <Col key={exam.id} xs={24} sm={12} lg={8}>
                <Card
                  title={exam.title}
                  extra={
                    <Tag color="blue">
                      {exam.type === "manual" ? "手动组卷" : "随机组卷"}
                    </Tag>
                  }
                >
                  <p>考试时长: {exam.duration} 分钟</p>
                  <p>及格分数: {exam.pass_score} 分</p>
                  <p>题目数量: {exam.question_count} 题</p>
                  <p>考试次数: {exam.max_attempts} 次</p>
                  <p style={{ marginBottom: 16 }}>
                    已答题: {exam.attempted} / {exam.max_attempts} 次
                  </p>
                  {exam.last_score != null && (
                    <div style={{ marginBottom: 16, padding: "8px 12px", background: exam.last_is_passed ? "#f6ffed" : "#fff2f0", borderRadius: 6, border: `1px solid ${exam.last_is_passed ? "#b7eb8f" : "#ffccc7"}` }}>
                      <span style={{ fontWeight: "bold", fontSize: 16, color: exam.last_is_passed ? "#52c41a" : "#ff4d4f" }}>
                        {exam.last_is_passed ? <CheckCircleOutlined /> : <CloseCircleOutlined />} {exam.last_score} 分
                      </span>
                      <span style={{ marginLeft: 8, color: "#999", fontSize: 13 }}>
                        {exam.last_is_passed ? "已通过" : "未通过"} (及格 {exam.pass_score} 分)
                      </span>
                    </div>
                  )}
                  <Button
                    type="primary"
                    block
                    onClick={() => handleStart(exam.id)}
                    disabled={exam.attempted >= exam.max_attempts && !exam.can_retake}
                  >
                    {exam.attempted >= exam.max_attempts
                      ? exam.can_retake
                        ? "补考"
                        : "已用完次数"
                      : exam.attempted > 0
                      ? "继续考试"
                      : "开始考试"}
                  </Button>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Spin>
    </div>
  );
};

export default ExamListPage;
