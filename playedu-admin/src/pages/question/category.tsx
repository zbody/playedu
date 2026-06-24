import React, { useState, useEffect } from "react";
import { Table, Button, Modal, Form, Input, InputNumber, Select, message, Space, Popconfirm } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { question } from "../../api";

const QuestionCategoryPage = () => {
  const [loading, setLoading] = useState(false);
  const [list, setList] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    getData();
  }, []);

  const getData = () => {
    setLoading(true);
    question.categoryList().then((res: any) => {
      setList(res.data || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  const handleCreate = () => {
    setEditingId(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: any) => {
    setEditingId(record.id);
    form.setFieldsValue({ name: record.name, sort: record.sort, parent_id: record.parent_id });
    setModalVisible(true);
  };

  const handleDelete = (id: number) => {
    question.categoryDestroy(id).then(() => {
      message.success("删除成功");
      getData();
    });
  };

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      const fn = editingId
        ? question.categoryUpdate(editingId, values.name, values.sort, values.parent_id || 0)
        : question.categoryCreate(values.name, values.sort, values.parent_id || 0);
      fn.then(() => {
        message.success(editingId ? "更新成功" : "创建成功");
        setModalVisible(false);
        getData();
      });
    });
  };

  const columns = [
    { title: "ID", dataIndex: "id", width: 80 },
    { title: "分类名称", dataIndex: "name" },
    { title: "排序", dataIndex: "sort", width: 80 },
    {
      title: "父级分类", dataIndex: "parent_id", width: 120,
      render: (parentId: number) => {
        if (!parentId || parentId === 0) return "-";
        const parent = list.find((c: any) => c.id === parentId);
        return parent ? parent.name : parentId;
      },
    },
    {
      title: "操作",
      key: "action",
      width: 160,
      render: (_: any, record: any) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除此分类?" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="playedu-main-title float-left mb-24">题库分类</div>
      <div className="float-left mb-24">
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>添加分类</Button>
      </div>
      <div className="float-left">
        <Table columns={columns} dataSource={list} loading={loading} rowKey="id" pagination={false} />
      </div>
      <Modal
        title={editingId ? "编辑分类" : "添加分类"}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="分类名称" rules={[{ required: true, message: "请输入分类名称" }]}>
            <Input placeholder="请输入分类名称" />
          </Form.Item>
          <Form.Item name="sort" label="排序" initialValue={0}>
            <InputNumber min={0} />
          </Form.Item>
          <Form.Item name="parent_id" label="父级分类" initialValue={0}>
            <Select
              placeholder="无（顶级分类）"
              allowClear
              options={[
                { value: 0, label: "无（顶级分类）" },
                ...list
                  .filter((c: any) => c.id !== editingId)
                  .map((c: any) => ({ value: c.id, label: c.name })),
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default QuestionCategoryPage;
