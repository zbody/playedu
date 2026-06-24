package xyz.playedu.api.controller.backend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import xyz.playedu.common.domain.Question;
import xyz.playedu.common.domain.QuestionOption;
import xyz.playedu.common.domain.User;
import xyz.playedu.common.exception.NotFoundException;
import xyz.playedu.common.service.QuestionOptionService;
import xyz.playedu.common.service.QuestionService;
import xyz.playedu.common.service.UserService;
import xyz.playedu.common.types.JsonResponse;
import xyz.playedu.exam.domain.Exam;
import xyz.playedu.exam.domain.ExamQuestion;
import xyz.playedu.exam.domain.ExamRecord;
import xyz.playedu.exam.service.ExamQuestionService;
import xyz.playedu.exam.service.ExamRecordService;
import xyz.playedu.exam.service.ExamService;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/backend/v1/exam-score")
public class ScoreController {

    @Autowired private ExamService examService;
    @Autowired private ExamRecordService examRecordService;
    @Autowired private ExamQuestionService examQuestionService;
    @Autowired private QuestionService questionService;
    @Autowired private QuestionOptionService optionService;
    @Autowired private UserService userService;

    @GetMapping("/list")
    public JsonResponse list(
            @RequestParam(name = "exam_id") Integer examId,
            @RequestParam(name = "page", defaultValue = "1") Integer page,
            @RequestParam(name = "size", defaultValue = "10") Integer size) {
        Long total = examRecordService.totalByExamId(examId);
        List<ExamRecord> records = examRecordService.listByExamId(examId, page, size);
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

    @GetMapping("/analysis/{examId}")
    public JsonResponse analysis(@PathVariable Integer examId) throws NotFoundException {
        Exam exam = examService.findOrFail(examId);
        List<ExamRecord> allRecords = examRecordService.listByExamId(examId, 1, 10000);

        Map<String, Object> result = new HashMap<>();
        result.put("exam_id", examId);
        result.put("title", exam.getTitle());
        result.put("total_records", allRecords.size());

        long passedCount = allRecords.stream().filter(r -> r.getIsPassed() == 1).count();
        result.put("passed_count", passedCount);
        result.put("pass_rate", allRecords.isEmpty() ? 0 : Math.round(passedCount * 100.0 / allRecords.size()));

        List<Integer> scores = allRecords.stream().map(ExamRecord::getScore).collect(Collectors.toList());
        result.put("avg_score", scores.isEmpty() ? 0 : scores.stream().mapToInt(Integer::intValue).average().orElse(0));
        result.put("max_score", scores.isEmpty() ? 0 : scores.stream().mapToInt(Integer::intValue).max().orElse(0));
        result.put("min_score", scores.isEmpty() ? 0 : scores.stream().mapToInt(Integer::intValue).min().orElse(0));

        int[] distribution = new int[5];
        for (int s : scores) {
            if (s < 20) distribution[0]++;
            else if (s < 40) distribution[1]++;
            else if (s < 60) distribution[2]++;
            else if (s < 80) distribution[3]++;
            else distribution[4]++;
        }
        result.put("score_distribution", Map.of(
                "0-19", distribution[0],
                "20-39", distribution[1],
                "40-59", distribution[2],
                "60-79", distribution[3],
                "80-100", distribution[4]
        ));

        List<ExamQuestion> examQuestions = examQuestionService.listByExamId(examId);
        List<Map<String, Object>> questionStats = new ArrayList<>();
        for (ExamQuestion eq : examQuestions) {
            Question q = questionService.getById(eq.getQuestionId());
            if (q == null) continue;
            Map<String, Object> stat = new HashMap<>();
            stat.put("question_id", q.getId());
            stat.put("title", q.getTitle());
            stat.put("type", q.getType());
            stat.put("score", eq.getScore());
            questionStats.add(stat);
        }
        result.put("question_stats", questionStats);

        return JsonResponse.data(result);
    }

    @GetMapping("/record-detail/{recordId}")
    public JsonResponse recordDetail(@PathVariable Integer recordId) throws NotFoundException {
        ExamRecord record = examRecordService.findOrFail(recordId);
        Exam exam = examService.findOrFail(record.getExamId());
        List<ExamQuestion> examQuestions = examQuestionService.listByExamId(exam.getId());
        Map<String, String> answerMap = parseAnswers(record.getAnswers());

        List<Map<String, Object>> details = new ArrayList<>();
        for (ExamQuestion eq : examQuestions) {
            Question q = questionService.getById(eq.getQuestionId());
            if (q == null) continue;

            Map<String, Object> item = new HashMap<>();
            item.put("question_id", q.getId());
            item.put("title", q.getTitle());
            item.put("type", q.getType());
            item.put("score", eq.getScore());
            item.put("correct_answer", q.getAnswer());
            item.put("analysis", q.getAnalysis());

            String userAnswer = answerMap.get(String.valueOf(q.getId()));
            item.put("user_answer", userAnswer != null ? userAnswer : "");

            boolean correct = false;
            if (userAnswer != null && !userAnswer.isEmpty()) {
                switch (q.getType()) {
                    case "single" -> correct = userAnswer.equalsIgnoreCase(q.getAnswer());
                    case "multiple" -> correct = checkMultipleAnswer(userAnswer, q.getAnswer());
                    case "truefalse" -> correct = userAnswer.equalsIgnoreCase(q.getAnswer());
                    case "fill" -> correct = userAnswer.trim().equalsIgnoreCase(q.getAnswer() != null ? q.getAnswer().trim() : "");
                }
            }
            item.put("is_correct", correct ? 1 : 0);

            if ("single".equals(q.getType()) || "multiple".equals(q.getType())) {
                List<QuestionOption> opts = optionService.listByQuestionId(q.getId());
                List<Map<String, Object>> optList = new ArrayList<>();
                for (QuestionOption o : opts) {
                    Map<String, Object> optMap = new HashMap<>();
                    optMap.put("label", o.getLabel());
                    optMap.put("content", o.getContent());
                    optMap.put("is_correct", o.getIsCorrect());
                    optList.add(optMap);
                }
                item.put("options", optList);
            }

            details.add(item);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("record_id", record.getId());
        result.put("exam_title", exam.getTitle());
        result.put("user_id", record.getUserId());
        result.put("score", record.getScore());
        result.put("is_passed", record.getIsPassed());
        result.put("details", details);

        return JsonResponse.data(result);
    }

    private boolean checkMultipleAnswer(String userAnswer, String correctAnswer) {
        if (correctAnswer == null || userAnswer == null) return false;
        Set<String> userSet = new TreeSet<>(Arrays.asList(userAnswer.toUpperCase().split(",")));
        Set<String> correctSet = new TreeSet<>(Arrays.asList(correctAnswer.toUpperCase().split(",")));
        return userSet.equals(correctSet);
    }

    private Map<String, String> parseAnswers(String answersJson) {
        Map<String, String> result = new HashMap<>();
        if (answersJson == null || answersJson.isEmpty() || "{}".equals(answersJson)) return result;
        try {
            String clean = answersJson.trim();
            if (clean.startsWith("{") && clean.endsWith("}")) {
                clean = clean.substring(1, clean.length() - 1);
                if (clean.isEmpty()) return result;
                String[] pairs = clean.split(",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)");
                for (String pair : pairs) {
                    String[] kv = pair.split(":");
                    if (kv.length == 2) {
                        String key = kv[0].trim().replace("\"", "");
                        String value = kv[1].trim().replace("\"", "");
                        result.put(key, value);
                    }
                }
            }
        } catch (Exception ignored) {}
        return result;
    }
}
