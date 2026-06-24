package xyz.playedu.exam.service;

import xyz.playedu.exam.domain.ExamQuestion;

import java.util.List;

public interface ExamQuestionService extends com.baomidou.mybatisplus.extension.service.IService<ExamQuestion> {
    List<ExamQuestion> listByExamId(Integer examId);
    void saveQuestions(Integer examId, List<Integer> questionIds, List<Integer> scores);
    void deleteByExamId(Integer examId);
    List<Integer> getQuestionIds(Integer examId);
}
