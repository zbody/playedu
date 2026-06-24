import React, { useState, useEffect, useRef } from "react";
import {
  Table, Button, Modal, Form, Input, Select, InputNumber, message,
  Space, Popconfirm, Tag, Upload, Card, Radio, Checkbox, Divider
} from "antd";
import { PlusOutlined, DeleteOutlined, EditOutlined, UploadOutlined, DownloadOutlined } from "@ant-design/icons";
import { question } from "../../api";
import { dashboard } from "../../api";
import type { UploadFile } from "antd/es/upload";
import { getHost } from "../../utils/index";

const QUESTION_TYPES = [
  { value: "single", label: "单选题" },
  { value: "multiple", label: "多选题" },
  { value: "truefalse", label: "判断题" },
  { value: "fill", label: "填空题" },
];

const typeColor: Record<string, string> = {
  single: "blue",
  multiple: "green",
  truefalse: "orange",
  fill: "purple",
};

const typeLabel: Record<string, string> = {
  single: "单选",
  multiple: "多选",
  truefalse: "判断",
  fill: "填空",
};

const QuestionPage = () => {
  const [loading, setLoading] = useState(false);
  const [list, setList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [categories, setCategories] = useState<any[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<number | undefined>(undefined);
  const [typeFilter, setTypeFilter] = useState<string | undefined>(undefined);
  const [titleFilter, setTitleFilter] = useState("");

  // 创建/编辑
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form] = Form.useForm();
  const [options, setOptions] = useState<{ label: string; content: string; isCorrect: number }[]>([]);
  const [questionType, setQuestionType] = useState("single");

  // 批量导入
  const [importVisible, setImportVisible] = useState(false);
  const [importCategoryId, setImportCategoryId] = useState(0);
  const [importFile, setImportFile] = useState<File | null>(null);

  useEffect(() => {
    getCategories();
  }, []);

  useEffect(() => {
    getData();
  }, [page, size, categoryFilter, typeFilter]);

  const getCategories = () => {
    question.categoryList().then((res: any) => {
      setCategories(res.data || []);
    });
  };

  const getData = () => {
    setLoading(true);
    question.questionList({
      page,
      size,
      category_id: categoryFilter,
      type: typeFilter,
      title: titleFilter || undefined,
    }).then((res: any) => {
      const d = res.data || {};
      setList(d.data || []);
      setTotal(d.total || 0);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  const handleCreate = () => {
    setEditingId(null);
    form.resetFields();
    setOptions([]);
    setQuestionType("single");
    setModalVisible(true);
  };

  const handleEdit = (record: any) => {
    setEditingId(record.id);
    setQuestionType(record.type);
    form.setFieldsValue({
      category_id: record.category_id,
      type: record.type,
      title: record.title,
      answer: record.answer,
      analysis: record.analysis,
      score: record.score,
      sort: record.sort,
    });
    if (record.options && record.options.length > 0) {
      setOptions(record.options.map((o: any) => ({
        label: o.label,
        content: o.content,
        isCorrect: o.is_correct,
      })));
    } else if (record.type === "truefalse") {
      setOptions([
        { label: "A", content: "正确", isCorrect: record.answer === "A" ? 1 : 0 },
        { label: "B", content: "错误", isCorrect: record.answer === "B" ? 1 : 0 },
      ]);
    } else {
      setOptions([]);
    }
    setModalVisible(true);
  };

  const handleDelete = (id: number) => {
    question.questionDestroy(id).then(() => {
      message.success("删除成功");
      getData();
    });
  };

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      const data: any = { ...values };
      if (values.type === "single" || values.type === "multiple" || values.type === "truefalse") {
        data.options = options;
        const correctLabels = options.filter((o) => o.isCorrect === 1).map((o) => o.label).join(",");
        data.answer = correctLabels || data.answer;
      }
      const fn = editingId
        ? question.questionUpdate(editingId, data)
        : question.questionCreate(data);
      fn.then(() => {
        message.success(editingId ? "更新成功" : "创建成功");
        setModalVisible(false);
        getData();
      });
    });
  };

  const handleTypeChange = (type: string) => {
    setQuestionType(type);
    if (type === "truefalse") {
      setOptions([
        { label: "A", content: "正确", isCorrect: 1 },
        { label: "B", content: "错误", isCorrect: 0 },
      ]);
    } else if (type === "fill") {
      setOptions([]);
    } else {
      if (options.length === 0) {
        setOptions([
          { label: "A", content: "", isCorrect: 0 },
          { label: "B", content: "", isCorrect: 0 },
        ]);
      }
    }
  };

  const addOption = () => {
    const label = String.fromCharCode(65 + options.length);
    setOptions([...options, { label, content: "", isCorrect: 0 }]);
  };

  const removeOption = (index: number) => {
    const newOptions = options.filter((_, i) => i !== index);
    newOptions.forEach((o, i) => { o.label = String.fromCharCode(65 + i); });
    setOptions(newOptions);
  };

  const updateOption = (index: number, field: string, value: any) => {
    const newOptions = [...options];
    (newOptions[index] as any)[field] = value;
    setOptions(newOptions);
  };

  const setCorrectOption = (index: number) => {
    if (questionType === "single" || questionType === "truefalse") {
      const newOptions = options.map((o, i) => ({ ...o, isCorrect: i === index ? 1 : 0 }));
      setOptions(newOptions);
    } else {
      const newOptions = [...options];
      newOptions[index] = { ...newOptions[index], isCorrect: newOptions[index].isCorrect ? 0 : 1 };
      setOptions(newOptions);
    }
  };

  const handleImport = () => {
    if (!importFile) {
      message.warning("请选择文件");
      return;
    }
    question.questionImport(importFile, importCategoryId).then((res: any) => {
      const data = res.data || res;
      message.success("导入成功，共导入 " + (data.imported || 0) + " 题");
      setImportVisible(false);
      setImportFile(null);
      getData();
    }).catch(() => {
      message.error("导入失败");
    });
  };

  const columns = [
    { title: "ID", dataIndex: "id", width: 60 },
    {
      title: "题型", dataIndex: "type", width: 80,
      render: (type: string) => <Tag color={typeColor[type]}>{typeLabel[type]}</Tag>,
    },
    {
      title: "题目", dataIndex: "title", width: 350,
      render: (title: string) => (
        <div style={{ maxWidth: 350, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {title}
        </div>
      ),
    },
    {
      title: "选项", width: 250,
      render: (_: any, record: any) => {
        if (!record.options || record.options.length === 0) return <span>{record.answer || "-"}</span>;
        return (
          <div>
            {record.options.map((o: any, i: number) => (
              <div key={i} style={{ fontSize: 12, lineHeight: "20px" }}>
                <span style={{ color: o.is_correct ? "#52c41a" : undefined }}>
                  {o.label}. {o.content} {o.is_correct ? "✓" : ""}
                </span>
              </div>
            ))}
          </div>
        );
      },
    },
    { title: "分值", dataIndex: "score", width: 60 },
    {
      title: "操作", key: "action", width: 120, fixed: "right" as const,
      render: (_: any, record: any) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除此题目?" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="playedu-main-title float-left mb-24">题库管理</div>
      <div className="float-left j-b-flex mb-24">
        <div className="d-flex">
          <Button type="primary" className="mr-16" icon={<PlusOutlined />} onClick={handleCreate}>添加题目</Button>
          <Button className="mr-16" icon={<UploadOutlined />} onClick={() => { setImportVisible(true); setImportFile(null); }}>批量导入</Button>
        </div>
        <div className="d-flex">
          <Select
            placeholder="全部分类"
            allowClear
            style={{ width: 140, marginRight: 12 }}
            value={categoryFilter}
            onChange={(v) => { setCategoryFilter(v); setPage(1); }}
            options={categories.map((c: any) => ({ value: c.id, label: c.name }))}
          />
          <Select
            placeholder="全部题型"
            allowClear
            style={{ width: 120, marginRight: 12 }}
            value={typeFilter}
            onChange={(v) => { setTypeFilter(v); setPage(1); }}
            options={QUESTION_TYPES}
          />
          <Input
            placeholder="搜索题目"
            style={{ width: 180, marginRight: 12 }}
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
          scroll={{ x: 1000 }}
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
        title={editingId ? "编辑题目" : "添加题目"}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={700}
      >
        <Form form={form} layout="vertical" initialValues={{ type: "single", score: 1, sort: 0 }}>
          <Form.Item name="category_id" label="所属分类">
            <Select
              placeholder="请选择分类"
              allowClear
              options={categories.map((c: any) => ({ value: c.id, label: c.name }))}
            />
          </Form.Item>
          <Form.Item name="type" label="题型" rules={[{ required: true }]}>
            <Select
              options={QUESTION_TYPES}
              onChange={handleTypeChange}
              disabled={!!editingId}
            />
          </Form.Item>
          <Form.Item name="title" label="题目内容" rules={[{ required: true, message: "请输入题目内容" }]}>
            <Input.TextArea rows={3} placeholder="请输入题目内容" />
          </Form.Item>

          {/* 选择题选项 */}
          {(questionType === "single" || questionType === "multiple") && (
            <Card size="small" title="选项" style={{ marginBottom: 16 }}>
              {options.map((opt, index) => (
                <div key={index} style={{ display: "flex", alignItems: "center", marginBottom: 8 }}>
                  <Radio
                    checked={opt.isCorrect === 1}
                    onChange={() => setCorrectOption(index)}
                    style={{ marginRight: 8 }}
                  />
                  <Input
                    value={opt.label}
                    style={{ width: 50, marginRight: 8 }}
                    disabled
                  />
                  <Input
                    value={opt.content}
                    placeholder="选项内容"
                    style={{ flex: 1, marginRight: 8 }}
                    onChange={(e) => updateOption(index, "content", e.target.value)}
                  />
                  {options.length > 2 && (
                    <Button type="link" danger icon={<DeleteOutlined />} onClick={() => removeOption(index)} />
                  )}
                </div>
              ))}
              {options.length < 10 && (
                <Button type="dashed" block icon={<PlusOutlined />} onClick={addOption}>添加选项</Button>
              )}
              <div style={{ color: "#999", fontSize: 12, marginTop: 4 }}>
                {questionType === "single" ? "单选：点击圆圈选择正确答案" : "多选：点击圆圈切换正确答案"}
              </div>
            </Card>
          )}

          {/* 判断题 */}
          {questionType === "truefalse" && (
            <Form.Item label="正确答案">
              <Radio.Group
                value={options.find(o => o.isCorrect === 1)?.label}
                onChange={(e) => {
                  setOptions(options.map(o => ({
                    ...o,
                    isCorrect: o.label === e.target.value ? 1 : 0,
                  })));
                }}
              >
                <Radio value="A">正确</Radio>
                <Radio value="B">错误</Radio>
              </Radio.Group>
            </Form.Item>
          )}

          {/* 填空题 */}
          {questionType === "fill" && (
            <Form.Item name="answer" label="正确答案">
              <Input placeholder="请输入正确答案" />
            </Form.Item>
          )}

          <Form.Item name="analysis" label="解析">
            <Input.TextArea rows={2} placeholder="请输入解析（可选）" />
          </Form.Item>
          <div className="d-flex">
            <Form.Item name="score" label="分值" style={{ marginRight: 16 }}>
              <InputNumber min={1} />
            </Form.Item>
            <Form.Item name="sort" label="排序">
              <InputNumber min={0} />
            </Form.Item>
          </div>
        </Form>
      </Modal>

      {/* 批量导入弹窗 */}
      <Modal
        title="批量导入题目"
        open={importVisible}
        onOk={handleImport}
        onCancel={() => setImportVisible(false)}
      >
        <Form layout="vertical">
          <Form.Item label="导入分类">
            <Select
              placeholder="选择导入到的分类（可选）"
              allowClear
              style={{ width: "100%" }}
              value={importCategoryId || undefined}
              onChange={(v) => setImportCategoryId(v || 0)}
              options={categories.map((c: any) => ({ value: c.id, label: c.name }))}
            />
          </Form.Item>
          <Form.Item>
            <Button icon={<DownloadOutlined />} onClick={() => window.open(getHost() + "template/题目批量导入模板.xlsx")}>
              下载导入模板
            </Button>
            <span style={{ color: "#999", fontSize: 12, marginLeft: 12 }}>下载模板后按格式填写再上传</span>
          </Form.Item>
          <Form.Item label="上传文件">
            <Upload
              beforeUpload={(file) => {
                setImportFile(file);
                return false;
              }}
              maxCount={1}
              accept=".xlsx,.xls"
            >
              <Button icon={<UploadOutlined />}>选择Excel文件</Button>
            </Upload>
            <div style={{ color: "#999", fontSize: 12, marginTop: 8 }}>
              Excel表头：type(题型), title(题目), answer(答案), analysis(解析), score(分值), option1~option10(选项), correct1~correct10(是否正确:1/0)
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default QuestionPage;
