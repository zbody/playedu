package xyz.playedu.api.controller.backend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import xyz.playedu.common.domain.User;
import xyz.playedu.common.exception.NotFoundException;
import xyz.playedu.common.service.UserService;
import xyz.playedu.common.types.JsonResponse;
import xyz.playedu.exam.domain.ExamRecord;
import xyz.playedu.exam.domain.ExamRetakeRecord;
import xyz.playedu.exam.service.ExamRecordService;
import xyz.playedu.exam.service.ExamRetakeRecordService;

import java.util.*;

@RestController
@RequestMapping("/backend/v1/exam-retake")
public class RetakeController {

    @Autowired private ExamRetakeRecordService retakeRecordService;
    @Autowired private UserService userService;
    @Autowired private ExamRecordService examRecordService;

    @GetMapping("/list")
    public JsonResponse list(
            @RequestParam(name = "exam_id") Integer examId,
            @RequestParam(name = "page", defaultValue = "1") Integer page,
            @RequestParam(name = "size", defaultValue = "10") Integer size) {
        Long total = retakeRecordService.totalByExamId(examId);
        var records = retakeRecordService.listByExamId(examId, page, size);
        List<Map<String, Object>> list = new ArrayList<>();
        for (ExamRetakeRecord record : records) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", record.getId());
            item.put("user_id", record.getUserId());
            User user = userService.find(record.getUserId());
            item.put("user_name", user != null ? user.getName() : null);
            item.put("exam_id", record.getExamId());
            item.put("source_record_id", record.getSourceRecordId());
            if (record.getSourceRecordId() != null) {
                ExamRecord sourceRecord = examRecordService.getById(record.getSourceRecordId());
                if (sourceRecord != null) {
                    Map<String, Object> sourceInfo = new HashMap<>();
                    sourceInfo.put("id", sourceRecord.getId());
                    sourceInfo.put("score", sourceRecord.getScore());
                    sourceInfo.put("is_passed", sourceRecord.getIsPassed());
                    sourceInfo.put("attempt", sourceRecord.getAttempt());
                    sourceInfo.put("started_at", sourceRecord.getStartedAt());
                    item.put("source_record", sourceInfo);
                }
            }
            item.put("reason", record.getReason());
            item.put("status", record.getStatus());
            item.put("created_at", record.getCreatedAt());
            item.put("updated_at", record.getUpdatedAt());
            list.add(item);
        }
        return JsonResponse.data(Map.of("data", list, "total", total));
    }

    @PostMapping("/create")
    public JsonResponse create(@RequestBody Map<String, Object> body) {
        Integer userId = (Integer) body.get("user_id");
        Integer examId = (Integer) body.get("exam_id");
        String reason = (String) body.get("reason");
        if (userId == null || examId == null) return JsonResponse.error("参数错误");
        ExamRetakeRecord record = retakeRecordService.create(userId, examId, null, reason);
        return JsonResponse.data(record);
    }

    @PutMapping("/{id}/status")
    public JsonResponse updateStatus(@PathVariable Integer id, @RequestParam(name = "status") Integer status) throws NotFoundException {
        retakeRecordService.updateStatus(id, status);
        return JsonResponse.success();
    }

    @DeleteMapping("/{id}")
    public JsonResponse destroy(@PathVariable Integer id) throws NotFoundException {
        ExamRetakeRecord record = retakeRecordService.findOrFail(id);
        retakeRecordService.removeById(id);
        return JsonResponse.success();
    }
}
