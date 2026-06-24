import React, { useEffect, useState } from "react";
import { Button, SpinLoading, Empty } from "antd-mobile";
import { useNavigate } from "react-router-dom";
import { exam } from "../../api";
import styles from "./list.module.scss";

const ExamListH5Page = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [exams, setExams] = useState<any[]>([]);

  useEffect(() => {
    document.title = "在线考试";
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
    <div className={styles["page"]}>
      <div className={styles["title"]}>在线考试</div>
      {loading ? (
        <div className={styles["loadingBox"]}>
          <SpinLoading />
        </div>
      ) : exams.length === 0 ? (
        <Empty description="暂无可用考试" />
      ) : (
        exams.map((item: any) => (
          <div key={item.id} className={styles["examItem"]}>
            <div className={styles["examTitle"]}>{item.title}</div>
            <div className={styles["examInfo"]}>
              时长: {item.duration}分钟 | 及格: {item.pass_score}分 | 共{item.question_count}题
            </div>
            <div className={styles["examAttempts"]}>
              已考: {item.attempted}/{item.max_attempts}次
            </div>
            <Button
              color="primary"
              size="mini"
              block
              onClick={() => handleStart(item.id)}
              disabled={item.attempted >= item.max_attempts && !item.can_retake}
            >
              {item.attempted >= item.max_attempts
                ? item.can_retake ? "补考" : "已用完次数"
                : item.attempted > 0 ? "继续考试" : "开始考试"}
            </Button>
          </div>
        ))
      )}
    </div>
  );
};

export default ExamListH5Page;
