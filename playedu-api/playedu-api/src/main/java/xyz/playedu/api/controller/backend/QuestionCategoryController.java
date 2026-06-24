package xyz.playedu.api.controller.backend;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import xyz.playedu.api.request.backend.QuestionCategoryRequest;
import xyz.playedu.common.domain.QuestionCategory;
import xyz.playedu.common.exception.NotFoundException;
import xyz.playedu.common.service.QuestionCategoryService;
import xyz.playedu.common.types.JsonResponse;

import java.util.List;

@RestController
@RequestMapping("/backend/v1/question-category")
public class QuestionCategoryController {

    @Autowired
    private QuestionCategoryService categoryService;

    @GetMapping("/index")
    public JsonResponse index() {
        List<QuestionCategory> categories = categoryService.list();
        return JsonResponse.data(categories);
    }

    @PostMapping("/create")
    public JsonResponse store(@Valid @RequestBody QuestionCategoryRequest req) {
        QuestionCategory category = categoryService.create(req.getName(), req.getSort(), req.getParentId());
        return JsonResponse.data(category);
    }

    @GetMapping("/{id}")
    public JsonResponse show(@PathVariable Integer id) throws NotFoundException {
        QuestionCategory category = categoryService.findOrFail(id);
        return JsonResponse.data(category);
    }

    @PutMapping("/{id}")
    public JsonResponse update(@PathVariable Integer id, @Valid @RequestBody QuestionCategoryRequest req) throws NotFoundException {
        QuestionCategory category = categoryService.findOrFail(id);
        categoryService.update(category, req.getName(), req.getSort(), req.getParentId());
        return JsonResponse.success();
    }

    @DeleteMapping("/{id}")
    public JsonResponse destroy(@PathVariable Integer id) throws NotFoundException {
        QuestionCategory category = categoryService.findOrFail(id);
        categoryService.removeById(category.getId());
        return JsonResponse.success();
    }
}
