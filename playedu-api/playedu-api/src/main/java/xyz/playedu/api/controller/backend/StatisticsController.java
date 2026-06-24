package xyz.playedu.api.controller.backend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import xyz.playedu.common.annotation.Log;
import xyz.playedu.common.constant.BusinessTypeConstant;
import xyz.playedu.common.domain.Department;
import xyz.playedu.common.domain.User;
import xyz.playedu.common.service.DepartmentService;
import xyz.playedu.common.service.UserService;
import xyz.playedu.common.types.JsonResponse;
import xyz.playedu.course.domain.Course;
import xyz.playedu.course.domain.UserCourseRecord;
import xyz.playedu.course.domain.UserLearnDurationStats;
import xyz.playedu.course.service.CourseService;
import xyz.playedu.course.service.UserCourseRecordService;
import xyz.playedu.course.service.UserLearnDurationStatsService;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/backend/v1/statistics")
public class StatisticsController {

    @Autowired private UserLearnDurationStatsService userLearnDurationStatsService;
    @Autowired private UserService userService;
    @Autowired private CourseService courseService;
    @Autowired private UserCourseRecordService userCourseRecordService;
    @Autowired private DepartmentService departmentService;

    @GetMapping("/trend")
    @Log(title = "统计-学习趋势", businessType = BusinessTypeConstant.GET)
    public JsonResponse trend(
            @RequestParam(name = "days", defaultValue = "7") Integer days) {
        List<Map<String, Object>> trendData = new ArrayList<>();
        LocalDate today = LocalDate.now();

        for (int i = days - 1; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            String dateStr = date.format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
            Long duration = userLearnDurationStatsService.totalDurationByDate(date);
            Long userCount = userLearnDurationStatsService.userCountByDate(date);

            Map<String, Object> item = new HashMap<>();
            item.put("date", dateStr);
            item.put("duration", duration != null ? duration : 0L);
            item.put("user_count", userCount != null ? userCount : 0L);
            trendData.add(item);
        }

        return JsonResponse.data(trendData);
    }

    @GetMapping("/course-completion")
    @Log(title = "统计-课程完成率", businessType = BusinessTypeConstant.GET)
    public JsonResponse courseCompletion() {
        List<Course> courses = courseService.list();
        List<Map<String, Object>> result = new ArrayList<>();

        for (Course course : courses) {
            Long totalUsers = userCourseRecordService.countByCourseId(course.getId());
            Long completedUsers = userCourseRecordService.countCompletedByCourseId(course.getId());
            double rate = 0.0;
            if (totalUsers > 0) {
                rate = BigDecimal.valueOf(completedUsers)
                        .divide(BigDecimal.valueOf(totalUsers), 4, RoundingMode.HALF_UP)
                        .doubleValue();
            }

            Map<String, Object> item = new HashMap<>();
            item.put("course_id", course.getId());
            item.put("course_title", course.getTitle());
            item.put("total_users", totalUsers);
            item.put("completed_users", completedUsers);
            item.put("completion_rate", rate);
            result.add(item);
        }

        result.sort((a, b) -> Long.compare(
                (Long) b.get("total_users"), (Long) a.get("total_users")));

        return JsonResponse.data(result);
    }

    @GetMapping("/department-ranking")
    @Log(title = "统计-部门排行", businessType = BusinessTypeConstant.GET)
    public JsonResponse departmentRanking() {
        List<Department> departments = departmentService.all();
        List<Map<String, Object>> result = new ArrayList<>();

        for (Department dept : departments) {
            List<Integer> userIds = departmentService.getUserIdsByDepId(dept.getId());
            if (userIds.isEmpty()) continue;

            Long totalDuration = userLearnDurationStatsService.totalDurationByUserIds(userIds);
            Long userCount = userLearnDurationStatsService.userCountByUserIds(userIds);

            Map<String, Object> item = new HashMap<>();
            item.put("department_id", dept.getId());
            item.put("department_name", dept.getName());
            item.put("total_users", userIds.size());
            item.put("active_users", userCount != null ? userCount : 0L);
            item.put("total_duration", totalDuration != null ? totalDuration : 0L);
            result.add(item);
        }

        result.sort((a, b) -> Long.compare(
                (Long) b.get("total_duration"), (Long) a.get("total_duration")));

        return JsonResponse.data(result);
    }
}
