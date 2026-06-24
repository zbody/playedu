package xyz.playedu.exam.service.impl;

import org.springframework.stereotype.Service;
import xyz.playedu.exam.domain.ExamQuestion;
import xyz.playedu.exam.mapper.ExamQuestionMapper;
import xyz.playedu.exam.service.ExamQuestionService;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ExamQuestionServiceImpl extends com.baomidou.mybatisplus.extension.service.impl.ServiceImpl<ExamQuestionMapper, ExamQuestion>
        implements ExamQuestionService {

    @Override
    public List<ExamQuestion> listByExamId(Integer examId) {
        return lambdaQuery()
                .eq(ExamQuestion::getExamId, examId)
                .orderByAsc(ExamQuestion::getSort)
                .list();
    }

    @Override
    public void saveQuestions(Integer examId, List<Integer> questionIds, List<Integer> scores) {
        List<ExamQuestion> list = new ArrayList<>();
        for (int i = 0; i < questionIds.size(); i++) {
            ExamQuestion eq = new ExamQuestion();
            eq.setExamId(examId);
            eq.setQuestionId(questionIds.get(i));
            eq.setSort(i + 1);
            eq.setScore(scores != null && i < scores.size() ? scores.get(i) : 1);
            list.add(eq);
        }
        saveBatch(list);
    }

    @Override
    public void deleteByExamId(Integer examId) {
        lambdaUpdate().eq(ExamQuestion::getExamId, examId).remove();
    }

    @Override
    public List<Integer> getQuestionIds(Integer examId) {
        return listByExamId(examId).stream()
                .map(ExamQuestion::getQuestionId)
                .collect(Collectors.toList());
    }
}
