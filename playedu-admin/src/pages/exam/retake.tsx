import React, { useState, useEffect } from "react";
import { Table, Button, Select, Modal, Form, Input, Tag, message, Space, Popconfirm } from "antd";
import { PlusOutlined, CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import { exam, user } from "../../api";

const RetakePage = () => {
  const [exams, setExams] = useState<any[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<number | null>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [allUsers, setAllUsers] = useState<any[]>([]);

  useEffect(() => {
    exam.examList({ page: 1, size: 100 }).then((res: any) => {
      setExams(res.data?.data || []);
    });
  }, []);

  useEffect(() => {
    if (selectedExamId) loadRecords();
  }, [selectedExamId, page]);

  const loadRecords = () => {
    setLoading(true);
    exam.retakeList(selectedExamId!, { page, size: 10 }).then((res: any) => {
      const d = res.data || {};
      setRecords(d.data || []);
      setTotal(d.total || 0);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  const loadAllUsers = () => {
    user.userList(1, 500, {}).then((res: any) => {
      setAllUsers((res.data?.data || []).map((u: any) => ({
        value: u.id,
        label: `${u.name} (${u.email || u.id})`,
      })));
    }).catch(() => setAllUsers([]));
  };

  const handleCreate = () => {
    form.resetFields();
    loadAllUsers();
    setModalVisible(true);
  };

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      exam.retakeCreate({
        user_id: values.user_id,
        exam_id: selectedExamId,
        reason: values.reason,
      }).then(() => {
        message.success("创建成功");
        setModalVisible(false);
        loadRecords();
      });
    });
  };

  const handleStatusChange = (id: number, status: number) => {
    exam.retakeUpdateStatus(id, status).then(() => {
      message.success("操作成功");
      loadRecords();
    });
  };

  const handleDelete = (id: number) => {
    exam.retakeDestroy(id).then(() => {
      message.success("删除成功");
      loadRecords();
    });
  };

  const statusMap: Record<number, { label: string; color: string }> = {
    0: { label: "待补考", color: "orange" },
    1: { label: "已补考", color: "green" },
    2: { label: "已取消", color: "default" },
  };

  const columns = [
    { title: "ID", dataIndex: "id", width: 60 },
    { title: "学员", dataIndex: "user_name", width: 100, render: (v: string, r: any) => v || `ID:${r.user_id}` },
    {
      title: "状态", dataIndex: "status", width: 100,
      render: (v: number) => {
        const s = statusMap[v] || { label: "未知", color: "default" };
        return <Tag color={s.color}>{s.label}</Tag>;
      },
    },
    { title: "补考原因", dataIndex: "reason", width: 200, render: (v: string) => v || "-" },
    {
      title: "来源记录", dataIndex: "source_record", width: 160,
      render: (v: any, r: any) => {
        if (!v) return r.source_record_id ? `ID:${r.source_record_id}` : "-";
        return `ID:${v.id} 得分:${v.score} ${v.is_passed ? "通过" : "未通过"}`;
      },
    },
    {
      title: "创建时间", dataIndex: "created_at", width: 180,
      render: (v: string) => v ? new Date(v).toLocaleString() : "-"
    },
    {
      title: "操作", key: "action", width: 200,
      render: (_: any, record: any) => (
        <Space size="small">
          {record.status === 0 && (
            <>
              <Button type="link" size="small" onClick={() => handleStatusChange(record.id, 1)}>
                <CheckCircleOutlined /> 标记已补考
              </Button>
              <Button type="link" size="small" onClick={() => handleStatusChange(record.id, 2)}>
                <CloseCircleOutlined /> 取消
              </Button>
            </>
          )}
          <Popconfirm title="确认删除?" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="playedu-main-title float-left mb-24">补考管理</div>
      <div className="float-left j-b-flex mb-24">
        <div className="d-flex">
          <Select
            placeholder="选择试卷"
            style={{ width: 300, marginRight: 12 }}
            value={selectedExamId}
            onChange={(v) => { setSelectedExamId(v); setPage(1); }}
            options={exams.map((e: any) => ({ value: e.id, label: e.title }))}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate} disabled={!selectedExamId}>
            手动安排补考
          </Button>
        </div>
      </div>

      <div className="float-left">
        <Table
          columns={columns}
          dataSource={records}
          loading={loading}
          rowKey="id"
          pagination={{
            current: page,
            pageSize: 10,
            total,
            onChange: (p) => setPage(p),
          }}
        />
      </div>

      <Modal
        title="手动安排补考"
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="user_id" label="选择学员" rules={[{ required: true, message: "请选择学员" }]}>
            <Select
              showSearch
              placeholder="请选择学员"
              filterOption={(input, option) =>
                (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
              }
              options={allUsers}
              style={{ width: "100%" }}
            />
          </Form.Item>
          <Form.Item name="reason" label="补考原因">
            <Input.TextArea rows={3} placeholder="请输入补考原因（可选）" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default RetakePage;
