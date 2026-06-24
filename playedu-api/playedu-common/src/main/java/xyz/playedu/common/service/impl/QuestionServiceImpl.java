package xyz.playedu.common.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import xyz.playedu.common.domain.Question;
import xyz.playedu.common.exception.NotFoundException;
import xyz.playedu.common.mapper.QuestionMapper;
import xyz.playedu.common.service.QuestionService;

import java.util.List;

@Service
public class QuestionServiceImpl extends com.baomidou.mybatisplus.extension.service.impl.ServiceImpl<QuestionMapper, Question>
        implements QuestionService {

    @Override
    public List<Question> paginate(Integer page, Integer size, Integer categoryId, String type, String title) {
        return lambdaQuery()
                .eq(categoryId != null, Question::getCategoryId, categoryId)
                .eq(type != null && !type.isEmpty(), Question::getType, type)
                .like(title != null && !title.isEmpty(), Question::getTitle, title)
                .orderByDesc(Question::getId)
                .page(new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page, size))
                .getRecords();
    }

    @Override
    public Long total(Integer categoryId, String type, String title) {
        return lambdaQuery()
                .eq(categoryId != null, Question::getCategoryId, categoryId)
                .eq(type != null && !type.isEmpty(), Question::getType, type)
                .like(title != null && !title.isEmpty(), Question::getTitle, title)
                .count();
    }

    @Override
    public Question findOrFail(Integer id) throws NotFoundException {
        Question question = getById(id);
        if (question == null) throw new NotFoundException("题目不存在");
        return question;
    }

    @Override
    public Question create(Integer categoryId, String type, String title, String answer, String analysis, Integer score, Integer sort) {
        Question question = new Question();
        question.setCategoryId(categoryId);
        question.setType(type);
        question.setTitle(title);
        question.setAnswer(answer);
        question.setAnalysis(analysis);
        question.setScore(score != null ? score : 1);
        question.setSort(sort != null ? sort : 0);
        save(question);
        return question;
    }

    @Override
    public void update(Question question, Integer categoryId, String type, String title, String answer, String analysis, Integer score, Integer sort) {
        question.setCategoryId(categoryId);
        question.setType(type);
        question.setTitle(title);
        question.setAnswer(answer);
        question.setAnalysis(analysis);
        question.setScore(score);
        question.setSort(sort);
        updateById(question);
    }
}
