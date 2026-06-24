import React, { useState, useEffect } from "react";
import { Table, Button, Select, Card, Row, Col, Statistic, Tag, Space, Modal, message, Descriptions, List } from "antd";
import { BarChartOutlined, PieChartOutlined, CheckCircleFilled, CloseCircleFilled } from "@ant-design/icons";
import { exam } from "../../api";

const ScorePage = () => {
  const [exams, setExams] = useState<any[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<number | null>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [recordsTotal, setRecordsTotal] = useState(0);
  const [recordsPage, setRecordsPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [analysisVisible, setAnalysisVisible] = useState(false);

  const [detailVisible, setDetailVisible] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailData, setDetailData] = useState<any>(null);

  useEffect(() => {
    exam.examList({ page: 1, size: 100 }).then((res: any) => {
      setExams(res.data?.data || []);
    });
  }, []);

  useEffect(() => {
    if (selectedExamId) loadRecords();
  }, [selectedExamId, recordsPage]);

  const loadRecords = () => {
    setLoading(true);
    exam.examScoreList(selectedExamId!, { page: recordsPage, size: 10 }).then((res: any) => {
      const d = res.data || {};
      setRecords(d.data || []);
      setRecordsTotal(d.total || 0);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  const loadDetail = (recordId: number) => {
    setDetailLoading(true);
    setDetailVisible(true);
    exam.examRecordDetail(recordId).then((res: any) => {
      setDetailData(res.data);
      setDetailLoading(false);
    }).catch(() => {
      setDetailLoading(false);
      message.error("加载答题详情失败");
    });
  };

  const typeLabel: Record<string, string> = {
    single: "单选题",
    multiple: "多选题",
    truefalse: "判断题",
    fill: "填空题",
  };

  const loadAnalysis = () => {
    if (!selectedExamId) return;
    exam.examAnalysis(selectedExamId).then((res: any) => {
      setAnalysis(res.data);
      setAnalysisVisible(true);
    });
  };

  const recordColumns = [
    { title: "ID", dataIndex: "id", width: 60 },
    { title: "学员", dataIndex: "user_name", width: 100, render: (v: string, r: any) => v || `ID:${r.user_id}` },
    { title: "得分", dataIndex: "score", width: 80, render: (v: number) => <strong>{v}</strong> },
    {
      title: "是否通过", dataIndex: "is_passed", width: 100,
      render: (v: number) => v === 1 ? <Tag color="success">通过</Tag> : <Tag color="error">未通过</Tag>
    },
    { title: "第几次", dataIndex: "attempt", width: 80 },
    { title: "切屏次数", dataIndex: "screen_switch_count", width: 80 },
    {
      title: "考试时间", dataIndex: "started_at", width: 180,
      render: (v: string) => v ? new Date(v).toLocaleString() : "-"
    },
    {
      title: "操作",
      render: (_: any, r: any) => <Button onClick={() => loadDetail(r.id)}>答题详情</Button>
    },
  ];

  return (
    <div>
      <div className="playedu-main-title float-left mb-24">成绩管理（答题详情功能已加载）</div>
      <div className="float-left j-b-flex mb-24">
        <div className="d-flex">
          <Select
            placeholder="选择试卷"
            style={{ width: 300, marginRight: 12 }}
            value={selectedExamId}
            onChange={(v) => { setSelectedExamId(v); setRecordsPage(1); }}
            options={exams.map((e: any) => ({ value: e.id, label: e.title }))}
          />
          <Button onClick={loadAnalysis} disabled={!selectedExamId}>试卷分析</Button>
        </div>
      </div>

      <div className="float-left">
        <Table
          columns={recordColumns}
          dataSource={records}
          loading={loading}
          rowKey="id"
          scroll={{ x: 900 }}
          pagination={{
            current: recordsPage,
            pageSize: 10,
            total: recordsTotal,
            onChange: (p) => setRecordsPage(p),
          }}
        />
      </div>

      {/* 答题详情弹窗 */}
      <Modal
        title="答题详情"
        open={detailVisible}
        onCancel={() => { setDetailVisible(false); setDetailData(null); }}
        footer={null}
        width={800}
        loading={detailLoading}
      >
        {detailData && (
          <div>
            <Descriptions size="small" column={3} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="试卷">{detailData.exam_title}</Descriptions.Item>
              <Descriptions.Item label="得分"><strong style={{ color: detailData.is_passed ? "#52c41a" : "#ff4d4f" }}>{detailData.score}</strong></Descriptions.Item>
              <Descriptions.Item label="结果">
                {detailData.is_passed ? <Tag color="success">通过</Tag> : <Tag color="error">未通过</Tag>}
              </Descriptions.Item>
            </Descriptions>
            <List
              dataSource={detailData.details}
              renderItem={(item: any, index: number) => (
                <List.Item style={{ padding: "16px 0", borderBottom: item.is_correct ? "1px solid #e8e8e8" : "2px solid #ffccc7" }}>
                  <div style={{ width: "100%" }}>
                    <div style={{ marginBottom: 8 }}>
                      <Space>
                        <strong>第{index + 1}题</strong>
                        <Tag color="blue">{typeLabel[item.type] || item.type}</Tag>
                        <Tag color={item.is_correct ? "success" : "error"}>
                          {item.is_correct ? "正确" : "错误"}（{item.score}分）
                        </Tag>
                        {!item.is_correct && <CloseCircleFilled style={{ color: "#ff4d4f" }} />}
                        {item.is_correct && <CheckCircleFilled style={{ color: "#52c41a" }} />}
                      </Space>
                    </div>
                    <div style={{ marginBottom: 8, fontSize: 14 }} dangerouslySetInnerHTML={{ __html: item.title }} />
                    {item.options && (
                      <div style={{ marginBottom: 8, paddingLeft: 16 }}>
                        {item.options.map((o: any) => {
                          const isUserSelected = item.user_answer && item.user_answer.toUpperCase().split(",").includes(o.label);
                          const isCorrectOpt = o.is_correct === 1;
                          let bg = "transparent";
                          if (isCorrectOpt) bg = "#f6ffed";
                          if (isUserSelected && !isCorrectOpt) bg = "#fff2f0";
                          return (
                            <div key={o.label} style={{
                              padding: "4px 8px", marginBottom: 4, borderRadius: 4, background: bg,
                              border: isCorrectOpt ? "1px solid #b7eb8f" : isUserSelected ? "1px solid #ffa39e" : "1px solid #f0f0f0",
                            }}>
                              <Space>
                                <span style={{ fontWeight: 600 }}>{o.label}.</span>
                                <span>{o.content}</span>
                                {isCorrectOpt && <Tag color="success" style={{ fontSize: 10 }}>正确答案</Tag>}
                                {isUserSelected && !isCorrectOpt && <Tag color="error" style={{ fontSize: 10 }}>你的选择</Tag>}
                              </Space>
                            </div>
                          );
                        })}
                      </div>
                    )}
                    <div style={{ marginBottom: 4, paddingLeft: 16 }}>
                      <Space>
                        <span style={{ color: "#999" }}>你的答案：</span>
                        <span style={{ color: item.is_correct ? "#52c41a" : "#ff4d4f", fontWeight: 600 }}>
                          {item.user_answer || "（未作答）"}
                        </span>
                      </Space>
                    </div>
                    {!item.is_correct && (
                      <div style={{ marginBottom: 4, paddingLeft: 16 }}>
                        <Space>
                          <span style={{ color: "#999" }}>正确答案：</span>
                          <span style={{ color: "#52c41a", fontWeight: 600 }}>{item.correct_answer}</span>
                        </Space>
                      </div>
                    )}
                    {item.analysis && (
                      <div style={{ paddingLeft: 16, marginTop: 4, background: "#fafafa", padding: "8px 16", borderRadius: 4 }}>
                        <span style={{ color: "#999" }}>解析：</span>
                        <span>{item.analysis}</span>
                      </div>
                    )}
                  </div>
                </List.Item>
              )}
            />
          </div>
        )}
      </Modal>

      {/* 分析弹窗 */}
      <Modal
        title="试卷分析"
        open={analysisVisible}
        onCancel={() => setAnalysisVisible(false)}
        footer={null}
        width={700}
      >
        {analysis && (
          <div>
            <Row gutter={16} style={{ marginBottom: 24 }}>
              <Col span={6}>
                <Card size="small">
                  <Statistic title="总考试次数" value={analysis.total_records} />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small">
                  <Statistic title="通过次数" value={analysis.passed_count} valueStyle={{ color: "#52c41a" }} />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small">
                  <Statistic title="通过率" value={analysis.pass_rate} suffix="%" valueStyle={{ color: analysis.pass_rate >= 60 ? "#52c41a" : "#ff4d4f" }} />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small">
                  <Statistic title="平均分" value={analysis.avg_score} precision={1} />
                </Card>
              </Col>
            </Row>

            <Card title="得分分布" size="small" style={{ marginBottom: 16 }}>
              {analysis.score_distribution && Object.entries(analysis.score_distribution).map(([range, count]: [string, any]) => (
                <div key={range} style={{ display: "flex", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ width: 60, textAlign: "right", marginRight: 8 }}>{range}:</span>
                  <div style={{
                    height: 20, borderRadius: 4, background: "#1890ff",
                    width: `${Math.min(100, (count / Math.max(analysis.total_records, 1)) * 100)}%`,
                    minWidth: count > 0 ? 20 : 0,
                    display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 12
                  }}>
                    {count}
                  </div>
                </div>
              ))}
            </Card>

            <Card title="最高/最低分" size="small">
              <Row gutter={16}>
                <Col span={8}><Statistic title="最高分" value={analysis.max_score} valueStyle={{ color: "#52c41a" }} /></Col>
                <Col span={8}><Statistic title="最低分" value={analysis.min_score} valueStyle={{ color: "#ff4d4f" }} /></Col>
                <Col span={8}><Statistic title="平均分" value={analysis.avg_score} precision={1} /></Col>
              </Row>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ScorePage;
