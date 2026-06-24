# 项目名称（待定）

> 基于 PlayEdu 开源版二开的企业内部培训解决方案。

## 🚀 快速上手

构建镜像：

```
cd playedu && docker compose up -d
```

命令执行完成以后，打开浏览器即可访问：

- 管理后台：`http://localhost:9900`（默认账号：`admin@playedu.xyz` / 密码：`playedu`）
- PC 学员端：`http://localhost:9800`
- H5 手机端：`http://localhost:9801`
- API：`http://localhost:9700`

## 新增功能

- **题库管理** — 支持六大题型，批量导入导出试题
- **试卷管理** — 手动组卷、随机组卷
- **成绩管理** — 考试记录查询与导出
- **补考管理** — 补考配置与记录跟踪
- **导入导出** — 试题、学员等数据的批量导入导出

## 技术栈

- **后端**：Java 17 + Spring Boot 3.3 + MyBatis-Plus + MySQL + Sa-Token + MinIO
- **前端**：React 18 + TypeScript + Vite 4 + Ant Design 5
- **部署**：Docker Compose（Nginx 反向代理）

## 版权说明

本项目基于 PlayEdu 开源版（[Apache-2.0 协议](LICENSE)）进行二次开发，原始版权归杭州白书科技有限公司所有。

- 保留完整的 Apache-2.0 开源协议文件及原始版权声明
- 保留页面中 "Designed By PlayEdu" 版权标识及官网链接
- 对代码的修改已在对应文件中标明
