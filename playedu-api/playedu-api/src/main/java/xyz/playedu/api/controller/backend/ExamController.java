package xyz.playedu.api.controller.backend;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import xyz.playedu.api.request.backend.ExamRequest;
import xyz.playedu.common.domain.Question;
import xyz.playedu.common.domain.QuestionOption;
import xyz.playedu.common.domain.User;
import xyz.playedu.common.exception.NotFoundException;
import xyz.playedu.common.service.QuestionOptionService;
import xyz.playedu.common.service.QuestionService;
import xyz.playedu.common.service.UserService;
import xyz.playedu.common.types.JsonResponse;
import xyz.playedu.common.util.ExcelUtil;
import xyz.playedu.exam.domain.Exam;
import xyz.playedu.exam.domain.ExamQuestion;
import xyz.playedu.exam.domain.ExamRecord;
import xyz.playedu.exam.service.ExamQuestionService;
import xyz.playedu.exam.service.ExamRecordService;
import xyz.playedu.exam.service.ExamService;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/backend/v1/exam")
public class ExamController {

    @Autowired private ExamService examService;
    @Autowired private ExamQuestionService examQuestionService;
    @Autowired private ExamRecordService examRecordService;
    @Autowired private QuestionService questionService;
    @Autowired private QuestionOptionService optionService;
    @Autowired private UserService userService;

    @GetMapping("/index")
    public JsonResponse index(
            @RequestParam(name = "page", defaultValue = "1") Integer page,
            @RequestParam(name = "size", defaultValue = "10") Integer size,
            @RequestParam(name = "title", required = false) String title,
            @RequestParam(name = "category_id", required = false) Integer categoryId,
            @RequestParam(name = "type", required = false) String type) {
        List<Exam> exams = examService.paginate(page, size, title, categoryId, type);
        Long total = examService.total(title, categoryId, type);
        List<Map<String, Object>> list = new ArrayList<>();
        for (Exam exam : exams) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", exam.getId());
            item.put("title", exam.getTitle());
            item.put("category_id", exam.getCategoryId());
            item.put("type", exam.getType());
            item.put("question_count", exam.getQuestionCount());
            item.put("random_count", exam.getRandomCount());
            item.put("pass_score", exam.getPassScore());
            item.put("duration", exam.getDuration());
            item.put("max_attempts", exam.getMaxAttempts());
            item.put("score_mode", exam.getScoreMode());
            item.put("retake_enabled", exam.getRetakeEnabled());
            item.put("retake_count", exam.getRetakeCount());
            item.put("auto_retake", exam.getAutoRetake());
            item.put("status", exam.getStatus());
            item.put("created_at", exam.getCreatedAt());
            item.put("question_ids", examQuestionService.getQuestionIds(exam.getId()));
            list.add(item);
        }
        return JsonResponse.data(Map.of("data", list, "total", total));
    }

    @PostMapping("/create")
    public JsonResponse store(@Valid @RequestBody ExamRequest req) {
        Exam exam = examService.create(
                req.getTitle(), req.getCategoryId(), req.getType(),
                req.getQuestionCount(), req.getRandomCount(),
                req.getPassScore(), req.getDuration(), req.getMaxAttempts(),
                req.getScoreMode(), req.getRetakeEnabled(), req.getRetakeCount(), req.getAutoRetake(),
                req.getDepIds(), req.getUserIds(), 0);
        if ("manual".equals(req.getType()) && req.getQuestions() != null && !req.getQuestions().isEmpty()) {
            List<Integer> qIds = req.getQuestions().stream().map(ExamRequest.ExamQuestionItem::getQuestionId).collect(Collectors.toList());
            List<Integer> scores = req.getQuestions().stream().map(ExamRequest.ExamQuestionItem::getScore).collect(Collectors.toList());
            examQuestionService.saveQuestions(exam.getId(), qIds, scores);
        }
        return JsonResponse.data(exam);
    }

    @GetMapping("/{id}")
    public JsonResponse show(@PathVariable Integer id) throws NotFoundException {
        Exam exam = examService.findOrFail(id);
        Map<String, Object> data = new HashMap<>();
        data.put("exam", exam);
        data.put("dep_ids", examService.getDepIdsByExamId(id));
        data.put("user_ids", examService.getUserIdsByExamId(id));
        List<ExamQuestion> eqs = examQuestionService.listByExamId(id);
        List<Map<String, Object>> questions = new ArrayList<>();
        int totalScore = 0;
        for (ExamQuestion eq : eqs) {
            Question q = questionService.getById(eq.getQuestionId());
            if (q == null) continue;
            Map<String, Object> qMap = new HashMap<>();
            qMap.put("id", q.getId());
            qMap.put("type", q.getType());
            qMap.put("title", q.getTitle());
            qMap.put("answer", q.getAnswer());
            qMap.put("score", eq.getScore());
            totalScore += eq.getScore();
            if ("single".equals(q.getType()) || "multiple".equals(q.getType())) {
                qMap.put("options", optionService.listByQuestionId(q.getId()));
            }
            questions.add(qMap);
        }
        // 随机组卷：exam_question 表为空，根据分类题目估算总分
        if ("random".equals(exam.getType()) && questions.isEmpty()) {
            Integer randomCount = exam.getRandomCount();
            if (randomCount != null && randomCount > 0) {
                List<Question> pool = questionService.paginate(1, 10000, exam.getCategoryId(), null, null);
                if (!pool.isEmpty()) {
                    int avgScore = pool.stream().mapToInt(q -> q.getScore() != null ? q.getScore() : 1).sum() / pool.size();
                    totalScore = avgScore * randomCount;
                }
            }
        }
        data.put("questions", questions);
        data.put("total_score", totalScore);
        data.put("question_count", questions.isEmpty()
                ? (exam.getQuestionCount() != null ? exam.getQuestionCount() : 0)
                : questions.size());
        return JsonResponse.data(data);
    }

    @PutMapping("/{id}")
    public JsonResponse update(@PathVariable Integer id, @Valid @RequestBody ExamRequest req) throws NotFoundException {
        Exam exam = examService.findOrFail(id);
        examService.update(exam, req.getTitle(), req.getCategoryId(), req.getType(),
                req.getQuestionCount(), req.getRandomCount(), req.getPassScore(),
                req.getDuration(), req.getMaxAttempts(), req.getScoreMode(),
                req.getRetakeEnabled(), req.getRetakeCount(), req.getAutoRetake(),
                req.getDepIds(), req.getUserIds());
        if ("manual".equals(req.getType()) && req.getQuestions() != null) {
            examQuestionService.deleteByExamId(id);
            List<Integer> qIds = req.getQuestions().stream().map(ExamRequest.ExamQuestionItem::getQuestionId).collect(Collectors.toList());
            List<Integer> scores = req.getQuestions().stream().map(ExamRequest.ExamQuestionItem::getScore).collect(Collectors.toList());
            examQuestionService.saveQuestions(id, qIds, scores);
        }
        return JsonResponse.success();
    }

    @DeleteMapping("/{id}")
    public JsonResponse destroy(@PathVariable Integer id) throws NotFoundException {
        Exam exam = examService.findOrFail(id);
        examQuestionService.deleteByExamId(id);
        examService.removeById(id);
        return JsonResponse.success();
    }

    @PutMapping("/{id}/status")
    public JsonResponse updateStatus(@PathVariable Integer id, @RequestParam(name = "status") Integer status) throws NotFoundException {
        Exam exam = examService.findOrFail(id);
        exam.setStatus(status);
        examService.updateById(exam);
        return JsonResponse.success();
    }

    @GetMapping("/{id}/random-paper")
    public JsonResponse randomPaper(@PathVariable Integer id) throws NotFoundException {
        Exam exam = examService.findOrFail(id);
        if (exam.getRandomCount() == null || exam.getRandomCount() <= 0) {
            return JsonResponse.error("未设置随机抽题数量");
        }
        Integer categoryId = exam.getCategoryId();
        String type = exam.getType();
        List<Question> allQuestions = questionService.paginate(1, 10000, categoryId, null, null);
        if (allQuestions.size() < exam.getRandomCount()) {
            return JsonResponse.error("题目数量不足，无法随机组卷");
        }
        Collections.shuffle(allQuestions);
        List<Question> selected = allQuestions.subList(0, exam.getRandomCount());
        List<Map<String, Object>> result = new ArrayList<>();
        for (int i = 0; i < selected.size(); i++) {
            Question q = selected.get(i);
            Map<String, Object> item = new HashMap<>();
            item.put("id", q.getId());
            item.put("type", q.getType());
            item.put("title", q.getTitle());
            item.put("answer", q.getAnswer());
            item.put("sort", i + 1);
            if ("single".equals(q.getType()) || "multiple".equals(q.getType())) {
                item.put("options", optionService.listByQuestionId(q.getId()));
            }
            result.add(item);
        }
        return JsonResponse.data(result);
    }

    @GetMapping("/{id}/records")
    public JsonResponse records(
            @PathVariable Integer id,
            @RequestParam(name = "page", defaultValue = "1") Integer page,
            @RequestParam(name = "size", defaultValue = "10") Integer size) {
        Long total = examRecordService.totalByExamId(id);
        var records = examRecordService.listByExamId(id, page, size);
        List<Map<String, Object>> list = new ArrayList<>();
        for (ExamRecord record : records) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", record.getId());
            item.put("user_id", record.getUserId());
            User user = userService.find(record.getUserId());
            item.put("user_name", user != null ? user.getName() : null);
            item.put("exam_id", record.getExamId());
            item.put("score", record.getScore());
            item.put("is_passed", record.getIsPassed());
            item.put("attempt", record.getAttempt());
            item.put("screen_switch_count", record.getScreenSwitchCount());
            item.put("started_at", record.getStartedAt());
            item.put("finished_at", record.getFinishedAt());
            item.put("created_at", record.getCreatedAt());
            list.add(item);
        }
        return JsonResponse.data(Map.of("data", list, "total", total));
    }

    @GetMapping("/export")
    public void export(HttpServletResponse response) throws Exception {
        List<Exam> exams = examService.paginate(1, 5000, null, null, null);
        String[] headers = {"ID", "标题", "题型", "题目数", "及格分", "时长(分钟)", "考试次数", "状态"};
        List<String[]> rows = new ArrayList<>();
        for (Exam e : exams) {
            rows.add(new String[]{
                    String.valueOf(e.getId()),
                    e.getTitle() != null ? e.getTitle() : "",
                    e.getType() != null ? e.getType() : "",
                    String.valueOf(e.getQuestionCount()),
                    String.valueOf(e.getPassScore()),
                    String.valueOf(e.getDuration()),
                    String.valueOf(e.getMaxAttempts()),
                    e.getStatus() == 1 ? "已发布" : "草稿"
            });
        }
        ExcelUtil.export(response, "试卷列表", headers, rows);
    }
}
