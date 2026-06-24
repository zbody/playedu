package xyz.playedu.api.controller.backend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import xyz.playedu.common.domain.Question;
import xyz.playedu.common.domain.QuestionOption;
import xyz.playedu.common.exception.NotFoundException;
import xyz.playedu.common.service.QuestionOptionService;
import xyz.playedu.common.service.QuestionService;
import xyz.playedu.common.types.JsonResponse;
import xyz.playedu.exam.domain.Exam;
import xyz.playedu.exam.domain.ExamQuestion;
import xyz.playedu.exam.domain.ExamRecord;
import xyz.playedu.exam.service.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/backend/v1/exam-answer")
public class AnswerController {

    @Autowired private ExamService examService;
    @Autowired private ExamQuestionService examQuestionService;
    @Autowired private ExamRecordService examRecordService;
    @Autowired private ExamRetakeRecordService retakeRecordService;
    @Autowired private QuestionService questionService;
    @Autowired private QuestionOptionService optionService;

    @PostMapping("/start")
    public JsonResponse startExam(@RequestBody Map<String, Object> body) {
        Integer examId = (Integer) body.get("exam_id");
        Integer userId = (Integer) body.get("user_id");
        if (examId == null || userId == null) return JsonResponse.error("参数错误");

        Exam exam;
        try {
            exam = examService.findOrFail(examId);
        } catch (NotFoundException e) {
            return JsonResponse.error("试卷不存在");
        }

        Integer usedAttempts = examRecordService.countByUserAndExam(userId, examId);
        if (usedAttempts >= exam.getMaxAttempts()) {
            return JsonResponse.error("已达到最大考试次数");
        }

        ExamRecord existingRecord = findUnfinishedRecord(userId, examId);
        if (existingRecord != null) {
            return JsonResponse.data(buildExamData(exam, existingRecord, usedAttempts));
        }

        ExamRecord record = examRecordService.create(userId, examId, 0, 0, usedAttempts + 1, "{}");
        return JsonResponse.data(buildExamData(exam, record, usedAttempts));
    }

    @PostMapping("/save")
    public JsonResponse saveAnswers(@RequestBody Map<String, Object> body) {
        Integer recordId = (Integer) body.get("record_id");
        String answers = (String) body.get("answers");
        if (recordId == null) return JsonResponse.error("参数错误");

        ExamRecord record;
        try {
            record = examRecordService.findOrFail(recordId);
        } catch (NotFoundException e) {
            return JsonResponse.error("考试记录不存在");
        }
        record.setAnswers(answers);
        examRecordService.updateById(record);
        return JsonResponse.success();
    }

    @PostMapping("/submit")
    public JsonResponse submitExam(@RequestBody Map<String, Object> body) {
        Integer recordId = (Integer) body.get("record_id");
        String answers = (String) body.get("answers");
        if (recordId == null) return JsonResponse.error("参数错误");

        ExamRecord record;
        try {
            record = examRecordService.findOrFail(recordId);
        } catch (NotFoundException e) {
            return JsonResponse.error("考试记录不存在");
        }

        if (record.getFinishedAt() != null) {
            return JsonResponse.error("已经交卷，不能重复提交");
        }

        if (answers != null) record.setAnswers(answers);

        Exam exam;
        try {
            exam = examService.findOrFail(record.getExamId());
        } catch (NotFoundException e) {
            return JsonResponse.error("试卷不存在");
        }

        int totalScore = gradeExam(record, exam);
        record.setScore(totalScore);
        record.setIsPassed(totalScore >= exam.getPassScore() ? 1 : 0);
        record.setFinishedAt(new Date());
        examRecordService.updateById(record);

        retakeRecordService.markCompletedByUserAndExam(record.getUserId(), exam.getId());

        if (record.getIsPassed() == 0 && exam.getAutoRetake() == 1 && exam.getRetakeEnabled() == 1) {
            Integer retakeCount = retakeRecordService.listByExamId(exam.getId(), 1, 1000).stream()
                    .filter(r -> r.getUserId().equals(record.getUserId()))
                    .collect(Collectors.toList()).size();
            if (retakeCount < exam.getRetakeCount()) {
                retakeRecordService.create(record.getUserId(), exam.getId(), record.getId(), "未通过自动安排补考");
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("score", totalScore);
        result.put("pass_score", exam.getPassScore());
        result.put("is_passed", record.getIsPassed());
        return JsonResponse.data(result);
    }

    @PostMapping("/screen-switch")
    public JsonResponse screenSwitch(@RequestBody Map<String, Object> body) {
        Integer recordId = (Integer) body.get("record_id");
        if (recordId == null) return JsonResponse.error("参数错误");
        ExamRecord record;
        try {
            record = examRecordService.findOrFail(recordId);
        } catch (NotFoundException e) {
            return JsonResponse.error("考试记录不存在");
        }
        record.setScreenSwitchCount(record.getScreenSwitchCount() + 1);
        examRecordService.updateById(record);
        return JsonResponse.data(Map.of("count", record.getScreenSwitchCount()));
    }

    private ExamRecord findUnfinishedRecord(Integer userId, Integer examId) {
        return examRecordService.lambdaQuery()
                .eq(ExamRecord::getUserId, userId)
                .eq(ExamRecord::getExamId, examId)
                .isNull(ExamRecord::getFinishedAt)
                .last("LIMIT 1")
                .one();
    }

    private int gradeExam(ExamRecord record, Exam exam) {
        List<ExamQuestion> examQuestions = examQuestionService.listByExamId(exam.getId());
        Map<Integer, ExamQuestion> eqMap = examQuestions.stream()
                .collect(Collectors.toMap(ExamQuestion::getQuestionId, e -> e));

        Map<String, String> answerMap = parseAnswers(record.getAnswers());
        int totalScore = 0;

        for (ExamQuestion eq : examQuestions) {
            Question q = questionService.getById(eq.getQuestionId());
            if (q == null) continue;

            String userAnswer = answerMap.get(String.valueOf(q.getId()));
            if (userAnswer == null || userAnswer.isEmpty()) continue;

            boolean correct = false;
            switch (q.getType()) {
                case "single":
                    correct = userAnswer.equalsIgnoreCase(q.getAnswer());
                    break;
                case "multiple":
                    correct = checkMultipleAnswer(userAnswer, q.getAnswer());
                    break;
                case "truefalse":
                    correct = userAnswer.equalsIgnoreCase(q.getAnswer());
                    break;
                case "fill":
                    correct = userAnswer.trim().equalsIgnoreCase(q.getAnswer() != null ? q.getAnswer().trim() : "");
                    break;
            }
            if (correct) totalScore += eq.getScore();
        }
        return totalScore;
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

    private Map<String, Object> buildExamData(Exam exam, ExamRecord record, Integer usedAttempts) {
        Map<String, Object> data = new HashMap<>();
        data.put("record_id", record.getId());
        data.put("exam_id", exam.getId());
        data.put("title", exam.getTitle());
        data.put("duration", exam.getDuration());
        data.put("pass_score", exam.getPassScore());
        data.put("attempt", record.getAttempt());
        data.put("max_attempts", exam.getMaxAttempts());
        data.put("answers", record.getAnswers());
        data.put("started_at", record.getStartedAt());

        List<ExamQuestion> eqs = examQuestionService.listByExamId(exam.getId());
        List<Map<String, Object>> questions = new ArrayList<>();
        int totalScore = 0;
        for (ExamQuestion eq : eqs) {
            Question q = questionService.getById(eq.getQuestionId());
            if (q == null) continue;
            Map<String, Object> qMap = new HashMap<>();
            qMap.put("id", q.getId());
            qMap.put("type", q.getType());
            qMap.put("title", q.getTitle());
            qMap.put("score", eq.getScore());
            qMap.put("sort", eq.getSort());
            totalScore += eq.getScore();
            if ("single".equals(q.getType()) || "multiple".equals(q.getType())) {
                List<QuestionOption> opts = optionService.listByQuestionId(q.getId());
                List<Map<String, Object>> optList = new ArrayList<>();
                for (QuestionOption o : opts) {
                    Map<String, Object> optMap = new HashMap<>();
                    optMap.put("label", o.getLabel());
                    optMap.put("content", o.getContent());
                    optList.add(optMap);
                }
                qMap.put("options", optList);
            }
            questions.add(qMap);
        }
        data.put("questions", questions);
        data.put("total_score", totalScore);
        return data;
    }
}
