import { useState, useEffect } from "react";
import { Table, Button, Modal, Space, message, Popconfirm } from "antd";
import { useNavigate } from "react-router-dom";
import { announcement } from "../../api/index";
import { ExclamationCircleOutlined, PlusOutlined } from "@ant-design/icons";

const AnnouncementPage = () => {
  const navigate = useNavigate();
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const getData = () => {
    setLoading(true);
    announcement
      .list({ page: page, size: 10 })
      .then((res: any) => {
        setList(res.data.data);
        setTotal(res.data.total);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getData();
  }, [page]);

  const handleDelete = (id: number) => {
    announcement.destroy(id).then(() => {
      message.success("删除成功");
      getData();
    });
  };

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 60,
    },
    {
      title: "标题",
      dataIndex: "title",
      key: "title",
    },
    {
      title: "显示状态",
      dataIndex: "isShow",
      key: "isShow",
      render: (val: number) => (val === 1 ? "显示" : "隐藏"),
      width: 100,
    },
    {
      title: "创建时间",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 180,
    },
    {
      title: "操作",
      key: "action",
      width: 150,
      render: (_: any, record: any) => (
        <Space>
          <Button
            type="link"
            onClick={() => navigate("/announcement/edit/" + record.id)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该公告吗？"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="link" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="playedu-main-top">
      <div className="d-flex j-b-flex" style={{ marginBottom: 24 }}>
        <h3>公告管理</h3>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate("/announcement/create")}
        >
          新建公告
        </Button>
      </div>
      <Table
        dataSource={list}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          pageSize: 10,
          total: total,
          onChange: (p) => setPage(p),
        }}
      />
    </div>
  );
};

export default AnnouncementPage;
