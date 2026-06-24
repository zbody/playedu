import React, { useState, useEffect } from "react";
import {
  Table, Button, Modal, Form, Input, Select, InputNumber, Tag, message,
  Space, Popconfirm, Switch, Card, Divider, Transfer, Tooltip, Badge, TreeSelect
} from "antd";
import {
  PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined,
  CheckCircleOutlined, CloseCircleOutlined, FileSearchOutlined
} from "@ant-design/icons";
import { exam, question, department, user } from "../../api";

const EXAM_TYPES = [
  { value: "manual", label: "手动选题" },
  { value: "random", label: "随机组卷" },
];

const ExamPage = () => {
  const [loading, setLoading] = useState(false);
  const [list, setList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [titleFilter, setTitleFilter] = useState("");
  const [categories, setCategories] = useState<any[]>([]);
  const [allQuestions, setAllQuestions] = useState<any[]>([]);
  const [questionScoreMap, setQuestionScoreMap] = useState<Record<number, number>>({});

  // 创建/编辑
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form] = Form.useForm();
  const [examType, setExamType] = useState("manual");
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<number[]>([]);
  const [selectedQuestionScores, setSelectedQuestionScores] = useState<Record<number, number>>({});

  // 查看详情
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailData, setDetailData] = useState<any>(null);

  // 考试记录
  const [recordsVisible, setRecordsVisible] = useState(false);
  const [records, setRecords] = useState<any[]>([]);
  const [recordsTotal, setRecordsTotal] = useState(0);
  const [recordsExamId, setRecordsExamId] = useState<number>(0);
  const [departmentsTree, setDepartmentsTree] = useState<any[]>([]);
  const [depIds, setDepIds] = useState<number[]>([]);
  const [userIds, setUserIds] = useState<number[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);

  useEffect(() => {
    getCategories();
    getData();
  }, [page, size]);

  useEffect(() => {
    if (modalVisible) {
      loadQuestions();
      loadAllUsers();
    }
  }, [modalVisible]);

  const getCategories = () => {
    question.categoryList().then((res: any) => setCategories(res.data || []));
    department.departmentList({}).then((res: any) => {
      const deps = res.data.departments;
      if (deps && JSON.stringify(deps) !== "{}") {
        const tree = buildDepTree(deps, 0);
        setDepartmentsTree(tree);
      }
    });
  };

  const buildDepTree = (deps: any, parentId: number): any[] => {
    const arr: any[] = [];
    if (!deps[parentId]) return arr;
    for (const dep of deps[parentId]) {
      const children = buildDepTree(deps, dep.id);
      const node: any = { title: dep.name, value: dep.id };
      if (children.length > 0) node.children = children;
      arr.push(node);
    }
    return arr;
  };

  const getData = () => {
    setLoading(true);
    exam.examList({ page, size, title: titleFilter || undefined }).then((res: any) => {
      const d = res.data || {};
      setList(d.data || []);
      setTotal(d.total || 0);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  const loadAllUsers = () => {
    user.userList(1, 500, {}).then((res: any) => {
      const d = res.data || {};
      setAllUsers((d.data || []).map((u: any) => ({
        value: u.id,
        label: `${u.name} (${u.email || u.id})`,
      })));
    }).catch(() => setAllUsers([]));
  };

  const loadQuestions = () => {
    question.questionList({ page: 1, size: 1000 }).then((res: any) => {
      const d = res.data || {};
      const qs = d.data || [];
      setAllQuestions(qs);
      const scoreMap: Record<number, number> = {};
      qs.forEach((q: any) => { scoreMap[q.id] = q.score || 1; });
      setQuestionScoreMap(scoreMap);
    });
  };

  const handleCreate = () => {
    setEditingId(null);
    form.resetFields();
    setExamType("manual");
    setSelectedQuestionIds([]);
    setSelectedQuestionScores({});
    setDepIds([]);
    setUserIds([]);
    setModalVisible(true);
  };

  const handleEdit = (record: any) => {
    setEditingId(record.id);
    setExamType(record.type);
    form.setFieldsValue({
      title: record.title,
      category_id: record.category_id,
      type: record.type,
      question_count: record.question_count,
      random_count: record.random_count,
      pass_score: record.pass_score,
      duration: record.duration,
      max_attempts: record.max_attempts,
      score_mode: record.score_mode,
      retake_enabled: record.retake_enabled ?? 1,
      retake_count: record.retake_count ?? 3,
      auto_retake: record.auto_retake ?? 0,
    });
    setSelectedQuestionIds(record.question_ids || []);
    exam.examDetail(record.id).then((res: any) => {
      const d = res.data || {};
      setDepIds(d.dep_ids || []);
      setUserIds(d.user_ids || []);
      const scores: Record<number, number> = {};
      (d.questions || []).forEach((q: any) => { scores[q.id] = q.score || 1; });
      setSelectedQuestionScores(scores);
    });
    setModalVisible(true);
  };

  const handleViewDetail = (record: any) => {
    exam.examDetail(record.id).then((res: any) => {
      setDetailData(res.data);
      setDetailVisible(true);
    });
  };

  const handleViewRecords = (record: any) => {
    setRecordsExamId(record.id);
    exam.examRecords(record.id, { page: 1, size: 10 }).then((res: any) => {
      const d = res.data || {};
      setRecords(d.data || []);
      setRecordsTotal(d.total || 0);
      setRecordsVisible(true);
    });
  };

  const handleDelete = (id: number) => {
    exam.examDestroy(id).then(() => {
      message.success("删除成功");
      getData();
    });
  };

  const handleStatusChange = (id: number, checked: boolean) => {
    exam.examUpdateStatus(id, checked ? 1 : 0).then(() => {
      message.success("操作成功");
      getData();
    });
  };

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      if (values.type === "manual" && selectedQuestionIds.length === 0) {
        message.warning("请至少选择一道题目");
        return;
      }
      const data = {
        ...values,
        dep_ids: depIds,
        user_ids: userIds,
        question_count: values.type === "manual" ? selectedQuestionIds.length : values.question_count,
        questions: values.type === "manual" ? selectedQuestionIds.map((id: number) => ({
          question_id: id,
          score: selectedQuestionScores[id] || questionScoreMap[id] || 1,
        })) : undefined,
      };
      const fn = editingId ? exam.examUpdate(editingId, data) : exam.examCreate(data);
      fn.then(() => {
        message.success(editingId ? "更新成功" : "创建成功");
        setModalVisible(false);
        getData();
      });
    });
  };

  const handleRandomPaper = () => {
    if (!editingId) return;
    exam.examRandomPaper(editingId).then((res: any) => {
      const questions = res.data || [];
      const ids = questions.map((q: any) => q.id);
      setSelectedQuestionIds(ids);
      message.success("已随机抽取 " + ids.length + " 道题目");
    }).catch(() => {
      message.error("随机组卷失败");
    });
  };

  const columns = [
    { title: "ID", dataIndex: "id", width: 60 },
    {
      title: "试卷标题", dataIndex: "title", width: 200,
      render: (title: string) => (
        <div style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {title}
        </div>
      ),
    },
    {
      title: "组卷方式", dataIndex: "type", width: 100,
      render: (type: string) => (
        <Tag color={type === "manual" ? "blue" : "green"}>{type === "manual" ? "手动选题" : "随机组卷"}</Tag>
      ),
    },
    { title: "题目数", dataIndex: "question_count", width: 80 },
    { title: "及格分", dataIndex: "pass_score", width: 80 },
    {
      title: "时长", dataIndex: "duration", width: 80,
      render: (v: number) => v + "分钟"
    },
    { title: "次数", dataIndex: "max_attempts", width: 60 },
    {
      title: "状态", dataIndex: "status", width: 100,
      render: (status: number, record: any) => (
        <Switch
          checked={status === 1}
          checkedChildren="已发布"
          unCheckedChildren="草稿"
          onChange={(checked) => handleStatusChange(record.id, checked)}
        />
      ),
    },
    {
      title: "操作", key: "action", width: 280, fixed: "right" as const,
      render: (_: any, record: any) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>详情</Button>
          <Button type="link" size="small" icon={<FileSearchOutlined />} onClick={() => handleViewRecords(record)}>记录</Button>
          <Button type="link" size="small" onClick={() => window.location.href = `/exam/score?exam_id=${record.id}`}>成绩</Button>
          <Button type="link" size="small" onClick={() => window.location.href = `/exam/retake?exam_id=${record.id}`}>补考</Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除此试卷?" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="playedu-main-title float-left mb-24">试卷管理</div>
      <div className="float-left j-b-flex mb-24">
        <div className="d-flex">
          <Button type="primary" className="mr-16" icon={<PlusOutlined />} onClick={handleCreate}>添加试卷</Button>
        </div>
        <div className="d-flex">
          <Input
            placeholder="搜索试卷标题"
            style={{ width: 200, marginRight: 12 }}
            value={titleFilter}
            onChange={(e) => setTitleFilter(e.target.value)}
            onPressEnter={() => { setPage(1); getData(); }}
            allowClear
          />
          <Button onClick={() => { setPage(1); getData(); }}>查询</Button>
        </div>
      </div>
      <div className="float-left">
        <Table
          columns={columns}
          dataSource={list}
          loading={loading}
          rowKey="id"
          scroll={{ x: 1100 }}
          pagination={{
            current: page,
            pageSize: size,
            total,
            showSizeChanger: true,
            onChange: (p, s) => { setPage(p); setSize(s); },
          }}
        />
      </div>

      {/* 创建/编辑弹窗 */}
      <Modal
        title={editingId ? "编辑试卷" : "添加试卷"}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={800}
      >
        <Form form={form} layout="vertical" initialValues={{ type: "manual", pass_score: 60, duration: 120, max_attempts: 1, score_mode: 0, random_count: 10, question_count: 10, retake_enabled: 1, retake_count: 3, auto_retake: 0 }}>
          <Form.Item name="title" label="试卷标题" rules={[{ required: true, message: "请输入试卷标题" }]}>
            <Input placeholder="请输入试卷标题" />
          </Form.Item>
          <Form.Item name="category_id" label="所属分类">
            <Select
              placeholder="请选择分类"
              allowClear
              options={categories.map((c: any) => ({ value: c.id, label: c.name }))}
            />
          </Form.Item>
          <Form.Item label="指派部门">
            <TreeSelect
              treeData={departmentsTree}
              value={depIds}
              onChange={(vals) => setDepIds(vals)}
              treeCheckable
              placeholder="选择可查看此试卷的部门（不选则全部可见）"
              style={{ width: "100%" }}
              allowClear
              multiple
            />
          </Form.Item>
          <Form.Item label="指派学员">
            <Select
              mode="multiple"
              value={userIds}
              onChange={(vals) => setUserIds(vals)}
              placeholder="请选择可查看此试卷的学员（不选则不限制）"
              style={{ width: "100%" }}
              allowClear
              showSearch
              filterOption={(input, option) =>
                (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
              }
              options={allUsers}
            />
          </Form.Item>
          <Form.Item name="type" label="组卷方式" rules={[{ required: true }]}>
            <Select options={EXAM_TYPES} onChange={(v) => setExamType(v)} />
          </Form.Item>

          <div className="d-flex">
            <Form.Item name="pass_score" label="及格分" style={{ marginRight: 16 }}>
              <InputNumber min={0} />
            </Form.Item>
            <Form.Item name="duration" label="时长(分钟)" style={{ marginRight: 16 }}>
              <InputNumber min={1} />
            </Form.Item>
            <Form.Item name="max_attempts" label="考试次数" style={{ marginRight: 16 }}>
              <InputNumber min={1} />
            </Form.Item>
            <Form.Item name="score_mode" label="计分方式">
              <Select
                style={{ width: 140 }}
                options={[
                  { value: 0, label: "取最高分" },
                  { value: 1, label: "取最新分" },
                ]}
              />
            </Form.Item>
            <Form.Item name="retake_enabled" label="允许补考">
              <Select style={{ width: 100 }} options={[{ value: 1, label: "是" }, { value: 0, label: "否" }]} />
            </Form.Item>
            <Form.Item name="retake_count" label="补考次数" style={{ marginRight: 16 }}>
              <InputNumber min={1} />
            </Form.Item>
            <Form.Item name="auto_retake" label="自动安排补考">
              <Select style={{ width: 100 }} options={[{ value: 1, label: "是" }, { value: 0, label: "否" }]} />
            </Form.Item>
          </div>

          {/* 手动选题 */}
          {examType === "manual" && (
            <Card size="small" title="选择题目" style={{ marginBottom: 16 }}
              extra={
                editingId ? (
                  <Button size="small" onClick={handleRandomPaper}>随机抽题</Button>
                ) : null
              }
            >
              <div style={{ marginBottom: 8 }}>
                <span style={{ color: "#999" }}>
                  已选择 <strong>{selectedQuestionIds.length}</strong> 道题目，总分 <strong>{selectedQuestionIds.reduce((sum, id) => sum + (selectedQuestionScores[id] || questionScoreMap[id] || 1), 0)}</strong> 分
                  {editingId && (
                    <Button type="link" size="small" onClick={() => { setSelectedQuestionIds([]); setSelectedQuestionScores({}); }}>清空</Button>
                  )}
                </span>
              </div>
              <Transfer
                dataSource={allQuestions.map((q: any) => ({
                  key: String(q.id),
                  title: `[${q.type === "single" ? "单选" : q.type === "multiple" ? "多选" : q.type === "truefalse" ? "判断" : "填空"}] ${q.title}`,
                }))}
                targetKeys={selectedQuestionIds.map(String)}
                onChange={(targetKeys: any) => {
                  const ids = targetKeys.map((k: string) => Number(k));
                  setSelectedQuestionIds(ids);
                }}
                render={(item: any) => item.title}
                listStyle={{ width: 320, height: 300 }}
                showSearch
                filterOption={(input, option) => (option as any).title.indexOf(input) > -1}
                titles={["待选题目", "已选题目"]}
              />
              {selectedQuestionIds.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ marginBottom: 8, fontWeight: 500 }}>题目分值设置</div>
                  <div style={{ maxHeight: 200, overflowY: "auto" }}>
                    {selectedQuestionIds.map((id: number) => {
                      const q = allQuestions.find((q: any) => q.id === id);
                      if (!q) return null;
                      const typeLabel = q.type === "single" ? "单选" : q.type === "multiple" ? "多选" : q.type === "truefalse" ? "判断" : "填空";
                      return (
                        <div key={id} style={{ display: "flex", alignItems: "center", marginBottom: 4, gap: 8 }}>
                          <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 13 }}>
                            <Tag color="blue" style={{ fontSize: 10 }}>{typeLabel}</Tag> {q.title}
                          </span>
                          <span style={{ color: "#999", fontSize: 12 }}>分值:</span>
                          <InputNumber
                            size="small"
                            min={1}
                            max={100}
                            value={selectedQuestionScores[id] || questionScoreMap[id] || 1}
                            onChange={(val) => {
                              setSelectedQuestionScores(prev => ({ ...prev, [id]: val || 1 }));
                            }}
                            style={{ width: 70 }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>
          )}

          {/* 随机组卷 */}
          {examType === "random" && (
            <Card size="small" title="随机组卷设置" style={{ marginBottom: 16 }}>
              <div className="d-flex">
                <Form.Item name="random_count" label="抽题数量" style={{ marginRight: 16 }}>
                  <InputNumber min={1} />
                </Form.Item>
                <Form.Item name="question_count" label="总题数">
                  <InputNumber min={1} />
                </Form.Item>
              </div>
              <div style={{ color: "#999", fontSize: 12 }}>
                随机组卷将在学员开始考试时从分类题库中随机抽取题目
              </div>
            </Card>
          )}
        </Form>
      </Modal>

      {/* 详情弹窗 */}
      <Modal
        title="试卷详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={700}
      >
        {detailData && (
          <div>
            <p><strong>标题：</strong>{detailData.exam?.title}</p>
            <p><strong>组卷方式：</strong>{detailData.exam?.type === "manual" ? "手动选题" : "随机组卷"}</p>
            <p><strong>指派部门：</strong>{detailData.dep_ids && detailData.dep_ids.length > 0
              ? detailData.dep_ids.join(", ")
              : "全部部门"}</p>
            <p><strong>及格分：</strong>{detailData.exam?.pass_score} 分</p>
            <p><strong>试卷总分：</strong>{detailData.total_score || 0} 分</p>
            <p><strong>时长：</strong>{detailData.exam?.duration} 分钟</p>
            <p><strong>考试次数：</strong>{detailData.exam?.max_attempts} 次</p>
            <p><strong>允许补考：</strong>{detailData.exam?.retake_enabled ? "是" : "否"}</p>
            <p><strong>补考次数：</strong>{detailData.exam?.retake_count} 次</p>
            <p><strong>自动安排补考：</strong>{detailData.exam?.auto_retake ? "是" : "否"}</p>
            <p><strong>题目总数：</strong>{detailData.question_count || 0} 题</p>
            <Divider />
            <h4>题目列表（共 {detailData.question_count || detailData.questions?.length || 0} 题）</h4>
            {detailData.exam?.type === "random" && (!detailData.questions || detailData.questions.length === 0) ? (
              <div style={{ color: "#999", padding: "16px 0" }}>
                随机组卷：学员开始考试时将从分类题库中随机抽取 {detailData.exam?.random_count || "—"} 道题目
                （预估总分 {detailData.total_score || "—"} 分）
              </div>
            ) : (
              detailData.questions?.map((q: any, i: number) => (
                <div key={q.id} style={{ padding: "8px 0", borderBottom: "1px solid #f0f0f0" }}>
                  <span>
                    <Tag color={
                      q.type === "single" ? "blue" : q.type === "multiple" ? "green" :
                      q.type === "truefalse" ? "orange" : "purple"
                    }>
                      {q.type === "single" ? "单选" : q.type === "multiple" ? "多选" :
                       q.type === "truefalse" ? "判断" : "填空"}
                    </Tag>
                    {i + 1}. {q.title}
                    <span style={{ color: "#999", marginLeft: 8 }}>({q.score}分)</span>
                  </span>
                  {q.options && q.options.length > 0 && (
                    <div style={{ marginLeft: 36, marginTop: 4 }}>
                      {q.options.map((o: any) => (
                        <div key={o.id} style={{ fontSize: 12, color: o.is_correct ? "#52c41a" : "#666" }}>
                          {o.label}. {o.content} {o.is_correct ? "✓" : ""}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </Modal>

      {/* 考试记录弹窗 */}
      <Modal
        title="考试记录"
        open={recordsVisible}
        onCancel={() => setRecordsVisible(false)}
        footer={null}
        width={700}
      >
        <Table
          dataSource={records}
          rowKey="id"
          pagination={{
            total: recordsTotal,
            onChange: (p) => {
              exam.examRecords(recordsExamId, { page: p, size: 10 }).then((res: any) => {
                const d = res.data || {};
                setRecords(d.data || []);
                setRecordsTotal(d.total || 0);
              });
            },
          }}
          columns={[
            { title: "学员", dataIndex: "user_name", width: 100, render: (v: string, r: any) => v || `ID:${r.user_id}` },
            { title: "得分", dataIndex: "score", width: 80 },
            {
              title: "是否通过", dataIndex: "is_passed", width: 100,
              render: (v: number) => v === 1
                ? <Tag color="success"><CheckCircleOutlined /> 通过</Tag>
                : <Tag color="error"><CloseCircleOutlined /> 未通过</Tag>
            },
            { title: "第几次", dataIndex: "attempt", width: 80 },
            {
              title: "考试时间", dataIndex: "started_at", width: 180,
              render: (v: string) => v ? new Date(v).toLocaleString() : "-"
            },
          ]}
        />
      </Modal>
    </div>
  );
};

export default ExamPage;
