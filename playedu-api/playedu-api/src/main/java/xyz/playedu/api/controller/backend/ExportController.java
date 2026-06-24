package xyz.playedu.api.controller.backend;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import xyz.playedu.common.annotation.BackendPermission;
import xyz.playedu.common.constant.BPermissionConstant;
import xyz.playedu.common.domain.AdminLog;
import xyz.playedu.common.domain.Department;
import xyz.playedu.common.domain.User;
import xyz.playedu.common.service.AdminLogService;
import xyz.playedu.common.service.DepartmentService;
import xyz.playedu.common.service.UserService;
import xyz.playedu.common.util.ExcelUtil;
import xyz.playedu.course.domain.Course;
import xyz.playedu.course.domain.UserCourseRecord;
import xyz.playedu.course.service.CourseService;
import xyz.playedu.course.service.UserCourseRecordService;
import xyz.playedu.resource.domain.Resource;
import xyz.playedu.resource.domain.ResourceCategory;
import xyz.playedu.resource.service.ResourceService;
import xyz.playedu.resource.service.ResourceCategoryService;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/backend/v1/export")
public class ExportController {

    @Autowired private UserService userService;
    @Autowired private CourseService courseService;
    @Autowired private UserCourseRecordService userCourseRecordService;
    @Autowired private AdminLogService adminLogService;
    @Autowired private ResourceService resourceService;
    @Autowired private ResourceCategoryService resourceCategoryService;
    @Autowired private DepartmentService departmentService;

    @BackendPermission(slug = BPermissionConstant.USER_INDEX)
    @GetMapping("/users")
    public void exportUsers(
            @RequestParam(name = "mode", defaultValue = "all") String mode,
            @RequestParam(name = "ids", required = false) String ids,
            HttpServletResponse response) throws Exception {
        List<User> users;
        if ("selected".equals(mode) && ids != null && !ids.isEmpty()) {
            List<Integer> idList = Arrays.stream(ids.split(","))
                    .map(Integer::parseInt)
                    .toList();
            users = userService.listByIds(idList);
        } else if ("page".equals(mode)) {
            users = userService.list();
        } else {
            users = userService.list();
        }
        String[] headers = {"ID", "姓名", "邮箱", "创建时间"};
        List<String[]> rows = new ArrayList<>();
        for (User user : users) {
            rows.add(new String[]{
                    String.valueOf(user.getId()),
                    user.getName() != null ? user.getName() : "",
                    user.getEmail() != null ? user.getEmail() : "",
                    user.getCreatedAt() != null ? user.getCreatedAt().toString() : ""
            });
        }
        ExcelUtil.export(response, "学员列表", headers, rows);
    }

    @BackendPermission(slug = BPermissionConstant.COURSE)
    @GetMapping("/course-progress")
    public void exportCourseProgress(
            @RequestParam(name = "course_id", defaultValue = "0") Integer courseId,
            HttpServletResponse response) throws Exception {
        List<Course> courses;
        if (courseId > 0) {
            try {
                courses = List.of(courseService.findOrFail(courseId));
            } catch (Exception e) {
                courses = List.of();
            }
        } else {
            courses = courseService.list();
        }

        String[] headers = {"课程ID", "课程标题", "学员ID", "学员姓名", "学习进度", "是否完成", "完成时间"};
        List<String[]> rows = new ArrayList<>();
        for (Course course : courses) {
            List<UserCourseRecord> records = userCourseRecordService
                    .lambdaQuery()
                    .eq(UserCourseRecord::getCourseId, course.getId())
                    .list();
            for (UserCourseRecord record : records) {
                User user = userService.getById(record.getUserId());
                rows.add(new String[]{
                        String.valueOf(course.getId()),
                        course.getTitle(),
                        String.valueOf(record.getUserId()),
                        user != null ? user.getName() : "",
                        String.valueOf(record.getProgress() / 100) + "%",
                        record.getIsFinished() == 1 ? "是" : "否",
                        record.getFinishedAt() != null ? record.getFinishedAt().toString() : ""
                });
            }
        }
        ExcelUtil.export(response, "课程进度", headers, rows);
    }

    @BackendPermission(slug = BPermissionConstant.ADMIN_LOG)
    @GetMapping("/admin-logs")
    public void exportAdminLogs(HttpServletResponse response) throws Exception {
        List<AdminLog> logs = adminLogService
                .lambdaQuery()
                .orderByDesc(AdminLog::getId)
                .last("LIMIT 5000")
                .list();
        String[] headers = {"ID", "管理员", "标题", "URL", "IP", "创建时间"};
        List<String[]> rows = new ArrayList<>();
        for (AdminLog log : logs) {
            rows.add(new String[]{
                    String.valueOf(log.getId()),
                    log.getAdminName() != null ? log.getAdminName() : "",
                    log.getTitle() != null ? log.getTitle() : "",
                    log.getUrl() != null ? log.getUrl() : "",
                    log.getIp() != null ? log.getIp() : "",
                    log.getCreatedAt() != null ? log.getCreatedAt().toString() : ""
            });
        }
        ExcelUtil.export(response, "操作日志", headers, rows);
    }

    @BackendPermission(slug = BPermissionConstant.RESOURCE_MENU)
    @GetMapping("/resources")
    public void exportResources(
            @RequestParam(name = "type", defaultValue = "") String type,
            @RequestParam(name = "category_id", defaultValue = "0") Integer categoryId,
            HttpServletResponse response) throws Exception {
        var query = resourceService.lambdaQuery()
                .eq(Resource::getIsHidden, 0)
                .orderByDesc(Resource::getId);
        if (!type.isEmpty()) {
            query.eq(Resource::getType, type);
        }
        if (categoryId > 0) {
            query.eq(Resource::getParentId, categoryId);
        }
        List<Resource> resources = query.last("LIMIT 5000").list();
        String[] headers = {"ID", "类型", "资源名", "文件类型", "大小(字节)", "存储磁盘", "创建时间"};
        List<String[]> rows = new ArrayList<>();
        for (Resource resource : resources) {
            rows.add(new String[]{
                    String.valueOf(resource.getId()),
                    resource.getType(),
                    resource.getName() != null ? resource.getName() : "",
                    resource.getExtension() != null ? resource.getExtension() : "",
                    String.valueOf(resource.getSize()),
                    resource.getDisk() != null ? resource.getDisk() : "",
                    resource.getCreatedAt() != null ? resource.getCreatedAt().toString() : ""
            });
        }
        String fileName = type.isEmpty() ? "资源列表" : (type + "资源列表");
        ExcelUtil.export(response, fileName, headers, rows);
    }

    @BackendPermission(slug = BPermissionConstant.DEPARTMENT_CUD)
    @GetMapping("/departments")
    public void exportDepartments(HttpServletResponse response) throws Exception {
        List<Department> departments = departmentService.list();
        String[] headers = {"ID", "部门名称", "父级ID", "排序", "创建时间"};
        List<String[]> rows = new ArrayList<>();
        for (Department dept : departments) {
            rows.add(new String[]{
                    String.valueOf(dept.getId()),
                    dept.getName() != null ? dept.getName() : "",
                    String.valueOf(dept.getParentId()),
                    String.valueOf(dept.getSort()),
                    dept.getCreatedAt() != null ? dept.getCreatedAt().toString() : ""
            });
        }
        ExcelUtil.export(response, "部门列表", headers, rows);
    }

    @BackendPermission(slug = BPermissionConstant.RESOURCE_CATEGORY)
    @GetMapping("/resource-categories")
    public void exportResourceCategories(HttpServletResponse response) throws Exception {
        List<ResourceCategory> categories = resourceCategoryService.list();
        String[] headers = {"ID", "关联资源ID"};
        List<String[]> rows = new ArrayList<>();
        for (ResourceCategory category : categories) {
            rows.add(new String[]{
                    String.valueOf(category.getCid()),
                    String.valueOf(category.getRid())
            });
        }
        ExcelUtil.export(response, "素材分类列表", headers, rows);
    }
}
