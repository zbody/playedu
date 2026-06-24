package xyz.playedu.api.controller.backend;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import xyz.playedu.api.request.backend.QuestionRequest;
import xyz.playedu.common.domain.Question;
import xyz.playedu.common.domain.QuestionOption;
import xyz.playedu.common.exception.NotFoundException;
import xyz.playedu.common.service.QuestionOptionService;
import xyz.playedu.common.service.QuestionService;
import xyz.playedu.common.types.JsonResponse;
import xyz.playedu.common.util.ExcelUtil;

import java.util.*;

@RestController
@RequestMapping("/backend/v1/question")
public class QuestionController {

    @Autowired
    private QuestionService questionService;

    @Autowired
    private QuestionOptionService optionService;

    @GetMapping("/index")
    public JsonResponse index(
            @RequestParam(name = "page", defaultValue = "1") Integer page,
            @RequestParam(name = "size", defaultValue = "10") Integer size,
            @RequestParam(name = "category_id", required = false) Integer categoryId,
            @RequestParam(name = "type", required = false) String type,
            @RequestParam(name = "title", required = false) String title) {
        List<Question> questions = questionService.paginate(page, size, categoryId, type, title);
        Long total = questionService.total(categoryId, type, title);
        List<Map<String, Object>> list = new ArrayList<>();
        for (Question q : questions) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", q.getId());
            item.put("category_id", q.getCategoryId());
            item.put("type", q.getType());
            item.put("title", q.getTitle());
            item.put("answer", q.getAnswer());
            item.put("analysis", q.getAnalysis());
            item.put("score", q.getScore());
            item.put("sort", q.getSort());
            item.put("created_at", q.getCreatedAt());
            if ("single".equals(q.getType()) || "multiple".equals(q.getType()) || "truefalse".equals(q.getType())) {
                item.put("options", optionService.listByQuestionId(q.getId()));
            }
            list.add(item);
        }
        return JsonResponse.data(Map.of("data", list, "total", total));
    }

    @PostMapping("/create")
    public JsonResponse store(@Valid @RequestBody QuestionRequest req) {
        String answer = req.getAnswer();
        if ((answer == null || answer.isBlank())
                && ("single".equals(req.getType()) || "multiple".equals(req.getType()) || "truefalse".equals(req.getType()))
                && req.getOptions() != null) {
            answer = deriveAnswerFromOptions(req.getOptions());
        }
        Question question = questionService.create(
                req.getCategoryId(), req.getType(), req.getTitle(),
                answer, req.getAnalysis(), req.getScore(), req.getSort());
        if (("single".equals(req.getType()) || "multiple".equals(req.getType()) || "truefalse".equals(req.getType())) && req.getOptions() != null) {
            saveOptionsFromRequest(question.getId(), req.getOptions());
        }
        return JsonResponse.data(question);
    }

    @GetMapping("/{id}")
    public JsonResponse show(@PathVariable Integer id) throws NotFoundException {
        Question question = questionService.findOrFail(id);
        Map<String, Object> data = new HashMap<>();
        data.put("question", question);
        if ("single".equals(question.getType()) || "multiple".equals(question.getType()) || "truefalse".equals(question.getType())) {
            data.put("options", optionService.listByQuestionId(id));
        }
        return JsonResponse.data(data);
    }

    @PutMapping("/{id}")
    public JsonResponse update(@PathVariable Integer id, @Valid @RequestBody QuestionRequest req) throws NotFoundException {
        String answer = req.getAnswer();
        if ((answer == null || answer.isBlank())
                && ("single".equals(req.getType()) || "multiple".equals(req.getType()) || "truefalse".equals(req.getType()))
                && req.getOptions() != null) {
            answer = deriveAnswerFromOptions(req.getOptions());
        }
        Question question = questionService.findOrFail(id);
        questionService.update(question, req.getCategoryId(), req.getType(), req.getTitle(),
                answer, req.getAnalysis(), req.getScore(), req.getSort());
        if ("single".equals(req.getType()) || "multiple".equals(req.getType()) || "truefalse".equals(req.getType())) {
            optionService.deleteByQuestionId(id);
            if (req.getOptions() != null) {
                saveOptionsFromRequest(id, req.getOptions());
            }
        }
        return JsonResponse.success();
    }

    @DeleteMapping("/{id}")
    public JsonResponse destroy(@PathVariable Integer id) throws NotFoundException {
        Question question = questionService.findOrFail(id);
        optionService.deleteByQuestionId(id);
        questionService.removeById(id);
        return JsonResponse.success();
    }

    @PostMapping("/import")
    public JsonResponse importExcel(@RequestParam("file") MultipartFile file,
                                     @RequestParam(name = "category_id", defaultValue = "0") Integer categoryId) {
        try {
            List<Map<String, String>> rows = ExcelUtil.readExcel(file);
            int imported = 0;
            for (Map<String, String> row : rows) {
                String type = row.getOrDefault("type", "").trim();
                String title = row.getOrDefault("title", "").trim();
                if (type.isEmpty() || title.isEmpty()) continue;

                String answer = row.getOrDefault("answer", "").trim();
                String analysis = row.getOrDefault("analysis", "").trim();
                String scoreStr = row.getOrDefault("score", "1").trim();
                int score = 1;
                try { score = Integer.parseInt(scoreStr); } catch (NumberFormatException ignored) {}

                Integer catId = categoryId > 0 ? categoryId : null;
                Question q = questionService.create(catId, type, title, answer, analysis, score, 0);

                if ("single".equals(type) || "multiple".equals(type) || "truefalse".equals(type)) {
                    List<String> labels = new ArrayList<>();
                    List<String> contents = new ArrayList<>();
                    List<Integer> correctFlags = new ArrayList<>();
                    for (int i = 1; i <= 10; i++) {
                        String optContent = row.getOrDefault("option" + i, "").trim();
                        if (optContent.isEmpty()) break;
                        char labelChar = (char) ('A' + i - 1);
                        labels.add(String.valueOf(labelChar));
                        contents.add(optContent);
                        String correctKey = "correct" + i;
                        String correctVal = row.getOrDefault(correctKey, "").trim();
                        correctFlags.add("1".equals(correctVal) || "true".equalsIgnoreCase(correctVal) || "✓".equals(correctVal) ? 1 : 0);
                    }
                    if (!labels.isEmpty()) {
                        optionService.saveOptions(q.getId(), labels, contents, correctFlags);
                    }
                }
                imported++;
            }
            return JsonResponse.data(Map.of("imported", imported));
        } catch (Exception e) {
            return JsonResponse.error("导入失败: " + e.getMessage());
        }
    }

    @GetMapping("/export")
    public void export(
            @RequestParam(name = "category_id", required = false) Integer categoryId,
            @RequestParam(name = "type", required = false) String type,
            HttpServletResponse response) throws Exception {
        List<Question> questions = questionService.paginate(1, 5000, categoryId, type, null);
        String[] headers = {"ID", "题型", "题目", "答案", "分值", "分类ID", "解析"};
        List<String[]> rows = new ArrayList<>();
        for (Question q : questions) {
            rows.add(new String[]{
                    String.valueOf(q.getId()),
                    typeLabel(q.getType()),
                    q.getTitle() != null ? q.getTitle() : "",
                    q.getAnswer() != null ? q.getAnswer() : "",
                    String.valueOf(q.getScore()),
                    q.getCategoryId() != null ? String.valueOf(q.getCategoryId()) : "",
                    q.getAnalysis() != null ? q.getAnalysis() : ""
            });
        }
        ExcelUtil.export(response, "题库列表", headers, rows);
    }

    private void saveOptionsFromRequest(Integer questionId, List<QuestionRequest.OptionItem> options) {
        List<String> labels = new ArrayList<>();
        List<String> contents = new ArrayList<>();
        List<Integer> correctFlags = new ArrayList<>();
        for (QuestionRequest.OptionItem opt : options) {
            labels.add(opt.getLabel());
            contents.add(opt.getContent());
            correctFlags.add(opt.getIsCorrect());
        }
        optionService.saveOptions(questionId, labels, contents, correctFlags);
    }

    private String deriveAnswerFromOptions(List<QuestionRequest.OptionItem> options) {
        return options.stream()
                .filter(o -> o.getIsCorrect() == 1)
                .map(QuestionRequest.OptionItem::getLabel)
                .collect(java.util.stream.Collectors.joining(","));
    }

    private String typeLabel(String type) {
        if (type == null) return "";
        return switch (type) {
            case "single" -> "单选";
            case "multiple" -> "多选";
            case "truefalse" -> "判断";
            case "fill" -> "填空";
            default -> type;
        };
    }
}
