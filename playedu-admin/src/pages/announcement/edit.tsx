import { useState, useEffect } from "react";
import { Form, Input, Switch, Button, Spin, message, Space } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { announcement } from "../../api/index";

const AnnouncementEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!id) return;
    announcement.detail(Number(id)).then((res: any) => {
      form.setFieldsValue({
        title: res.data.title,
        content: res.data.content,
        isShow: res.data.isShow === 1,
      });
      setFetching(false);
    });
  }, [id]);

  const onFinish = (values: any) => {
    setLoading(true);
    announcement
      .update(Number(id), values.title, values.content, values.isShow ? 1 : 0)
      .then(() => {
        message.success("更新成功");
        navigate("/announcement");
      })
      .finally(() => setLoading(false));
  };

  if (fetching) return <Spin style={{ display: "block", marginTop: 100 }} />;

  return (
    <div className="playedu-main-top">
      <h3 style={{ marginBottom: 24 }}>编辑公告</h3>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        style={{ maxWidth: 600 }}
      >
        <Form.Item
          name="title"
          label="标题"
          rules={[{ required: true, message: "请输入标题" }]}
        >
          <Input placeholder="请输入公告标题" />
        </Form.Item>
        <Form.Item
          name="content"
          label="内容"
          rules={[{ required: true, message: "请输入内容" }]}
        >
          <Input.TextArea rows={8} placeholder="请输入公告内容" />
        </Form.Item>
        <Form.Item name="isShow" label="显示" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>
              保存
            </Button>
            <Button onClick={() => navigate("/announcement")}>取消</Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  );
};

export default AnnouncementEdit;
