package xyz.playedu.common.service;

import xyz.playedu.common.domain.Question;
import xyz.playedu.common.exception.NotFoundException;

import java.util.List;

public interface QuestionService extends com.baomidou.mybatisplus.extension.service.IService<Question> {
    List<Question> paginate(Integer page, Integer size, Integer categoryId, String type, String title);
    Long total(Integer categoryId, String type, String title);
    Question findOrFail(Integer id) throws NotFoundException;
    Question create(Integer categoryId, String type, String title, String answer, String analysis, Integer score, Integer sort);
    void update(Question question, Integer categoryId, String type, String title, String answer, String analysis, Integer score, Integer sort);
}
